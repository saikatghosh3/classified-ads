"use client";

import { useEffect, useId, useRef, useState } from "react";
import { FiCheck, FiChevronDown } from "react-icons/fi";

export default function AdminSelect({
  name,
  defaultValue = "",
  options = [],
  placeholder = "Select an option",
  required = false,
  disabled = false,
  className = "",
  ariaLabel
}) {
  const [value, setValue] = useState(String(defaultValue ?? ""));
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [error, setError] = useState("");
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const listRef = useRef(null);
  const listId = useId();

  const selected =
    options.find((option) => String(option.value) === value) || null;

  const grouped = [];
  const groupMap = new Map();
  const ungrouped = [];

  options.forEach((option, index) => {
    const item = { ...option, index };

    if (option.group) {
      let group = groupMap.get(option.group);

      if (!group) {
        group = { name: option.group, options: [] };
        groupMap.set(option.group, group);
        grouped.push(group);
      }

      group.options.push(item);
    } else {
      ungrouped.push(item);
    }
  });

  useEffect(() => {
    if (!open) return undefined;

    function handlePointer(event) {
      if (!rootRef.current?.contains(event.target)) {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointer);
    return () => document.removeEventListener("mousedown", handlePointer);
  }, [open]);

  useEffect(() => {
    if (!open || activeIndex < 0) return;

    const node = listRef.current?.querySelector(
      `[data-index="${activeIndex}"]`
    );
    node?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  useEffect(() => {
    if (!required) return undefined;

    const form = rootRef.current?.closest("form");
    if (!form) return undefined;

    function handleSubmit(event) {
      if (value) return;
      event.preventDefault();
      setError("Please select an option.");
      setOpen(true);
      buttonRef.current?.focus();
    }

    form.addEventListener("submit", handleSubmit);
    return () => form.removeEventListener("submit", handleSubmit);
  }, [required, value]);

  function firstEnabledIndex() {
    return options.findIndex((option) => !option.disabled);
  }

  function lastEnabledIndex() {
    for (let index = options.length - 1; index >= 0; index -= 1) {
      if (!options[index].disabled) return index;
    }

    return -1;
  }

  function moveActive(step) {
    if (!options.length) return;

    const start =
      activeIndex < 0 ? (step > 0 ? -1 : options.length) : activeIndex;
    let next = start;

    for (let count = 0; count < options.length; count += 1) {
      next = (next + step + options.length) % options.length;

      if (!options[next].disabled) {
        setActiveIndex(next);
        return;
      }
    }
  }

  function openMenu() {
    if (disabled) return;

    const selectedIndex = options.findIndex(
      (option) => String(option.value) === value && !option.disabled
    );
    setActiveIndex(selectedIndex >= 0 ? selectedIndex : firstEnabledIndex());
    setOpen(true);
  }

  function closeMenu(focus = false) {
    setOpen(false);
    if (focus) buttonRef.current?.focus();
  }

  function choose(option) {
    if (!option || option.disabled) return;

    setValue(String(option.value));
    setError("");
    setOpen(false);
    buttonRef.current?.focus();
  }

  function handleButtonKeyDown(event) {
    if (disabled) return;

    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();

      if (!open) {
        openMenu();
        return;
      }

      moveActive(event.key === "ArrowDown" ? 1 : -1);
      return;
    }

    if (event.key === "Home" || event.key === "End") {
      if (!open) return;
      event.preventDefault();
      setActiveIndex(
        event.key === "Home" ? firstEnabledIndex() : lastEnabledIndex()
      );
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();

      if (!open) {
        openMenu();
        return;
      }

      const option = options[activeIndex];
      if (option && !option.disabled) choose(option);
      return;
    }

    if (event.key === "Escape") {
      if (!open) return;
      event.preventDefault();
      closeMenu(true);
      return;
    }

    if (event.key === "Tab" && open) {
      setOpen(false);
    }
  }

  function renderOption(option) {
    const isSelected = String(option.value) === value;
    const isActive = option.index === activeIndex;

    return (
      <button
        key={`${option.value}-${option.index}`}
        id={`${listId}-opt-${option.index}`}
        type="button"
        role="option"
        aria-selected={isSelected}
        disabled={option.disabled}
        data-index={option.index}
        data-active={isActive ? "true" : "false"}
        data-selected={isSelected ? "true" : "false"}
        className="a-select-option"
        onMouseEnter={() => setActiveIndex(option.index)}
        onClick={() => choose(option)}
      >
        {option.swatch ? (
          <span
            className="a-select-swatch"
            style={{ backgroundColor: option.swatch }}
            aria-hidden="true"
          />
        ) : null}
        <span className="a-select-option-label">{option.label}</span>
        <FiCheck className="a-select-check" size={14} aria-hidden="true" />
      </button>
    );
  }

  return (
    <div ref={rootRef} className={`a-select ${className}`.trim()}>
      {name ? <input type="hidden" name={name} value={value} /> : null}

      <button
        ref={buttonRef}
        type="button"
        disabled={disabled}
        className="a-select-trigger"
        data-open={open ? "true" : "false"}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={
          open && activeIndex >= 0
            ? `${listId}-opt-${activeIndex}`
            : undefined
        }
        aria-label={ariaLabel}
        aria-required={required || undefined}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${listId}-error` : undefined}
        onClick={() => (open ? closeMenu() : openMenu())}
        onKeyDown={handleButtonKeyDown}
      >
        <span
          className="a-select-value"
          data-placeholder={selected ? "false" : "true"}
        >
          {selected ? selected.label : placeholder}
        </span>
        <FiChevronDown className="a-select-chevron" size={16} aria-hidden="true" />
      </button>

      {open && (
        <div
          ref={listRef}
          id={listId}
          role="listbox"
          className="a-select-menu"
          aria-label={ariaLabel}
        >
          {ungrouped.map(renderOption)}
          {grouped.map((group) => (
            <div key={group.name} role="group" aria-label={group.name}>
              <div className="a-select-group-label">{group.name}</div>
              {group.options.map(renderOption)}
            </div>
          ))}
        </div>
      )}

      {error ? (
        <div id={`${listId}-error`} className="a-select-error">
          {error}
        </div>
      ) : null}
    </div>
  );
}
