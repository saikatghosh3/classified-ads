"use client";

import { useEffect, useId, useRef, useState } from "react";
import { FiCheck, FiChevronDown } from "react-icons/fi";

export default function AdminMultiSelect({
  name,
  defaultValue = [],
  options = [],
  placeholder = "Select options",
  searchable = false,
  searchPlaceholder = "Search...",
  selectedSuffix = "selected",
  disabled = false,
  className = "",
  ariaLabel
}) {
  const [values, setValues] = useState(() =>
    (Array.isArray(defaultValue) ? defaultValue : []).map(String)
  );
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const rootRef = useRef(null);
  const buttonRef = useRef(null);
  const listRef = useRef(null);
  const listId = useId();

  const selectedSet = new Set(values);
  const selectedOptions = options.filter((option) =>
    selectedSet.has(String(option.value))
  );

  const query = search.trim().toLowerCase();
  const visibleOptions = query
    ? options.filter((option) =>
        String(option.label).toLowerCase().includes(query)
      )
    : options;

  const grouped = [];
  const groupMap = new Map();
  const ungrouped = [];

  visibleOptions.forEach((option, index) => {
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

  let summary = placeholder;

  if (selectedOptions.length === 1) {
    summary = selectedOptions[0].label;
  } else if (selectedOptions.length > 1) {
    summary = `${selectedOptions.length} ${selectedSuffix}`;
  }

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
    if (!open) return;

    const node = listRef.current?.querySelector(
      `[data-index="${activeIndex}"]`
    );
    node?.scrollIntoView({ block: "nearest" });
  }, [open, activeIndex]);

  function firstEnabledIndex() {
    return visibleOptions.findIndex((option) => !option.disabled);
  }

  function lastEnabledIndex() {
    for (let index = visibleOptions.length - 1; index >= 0; index -= 1) {
      if (!visibleOptions[index].disabled) return index;
    }

    return -1;
  }

  function moveActive(step) {
    if (!visibleOptions.length) return;

    const start =
      activeIndex < 0 ? (step > 0 ? -1 : visibleOptions.length) : activeIndex;
    let next = start;

    for (let count = 0; count < visibleOptions.length; count += 1) {
      next = (next + step + visibleOptions.length) % visibleOptions.length;

      if (!visibleOptions[next].disabled) {
        setActiveIndex(next);
        return;
      }
    }
  }

  function openMenu() {
    if (disabled) return;

    const firstSelected = visibleOptions.findIndex((option) =>
      selectedSet.has(String(option.value))
    );
    setActiveIndex(firstSelected >= 0 ? firstSelected : firstEnabledIndex());
    setOpen(true);
  }

  function closeMenu(focus = false) {
    setOpen(false);
    setSearch("");
    if (focus) buttonRef.current?.focus();
  }

  function toggle(option) {
    if (!option || option.disabled) return;

    const value = String(option.value);
    setValues((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value]
    );
  }

  function handleKeyDown(event, fromSearch = false) {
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
      if (fromSearch && event.key === " ") return;
      event.preventDefault();

      if (!open) {
        openMenu();
        return;
      }

      const option = visibleOptions[activeIndex];
      if (option && !option.disabled) toggle(option);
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
      setSearch("");
    }
  }

  function renderOption(option) {
    const isSelected = selectedSet.has(String(option.value));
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
        onClick={() => toggle(option)}
      >
        <span className="a-select-box" aria-hidden="true">
          {isSelected ? <FiCheck size={11} /> : null}
        </span>
        <span className="a-select-option-label">{option.label}</span>
      </button>
    );
  }

  return (
    <div ref={rootRef} className={`a-select a-select-multi ${className}`.trim()}>
      {values.map((value) => (
        <input key={value} type="hidden" name={name} value={value} />
      ))}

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
        onClick={() => (open ? closeMenu() : openMenu())}
        onKeyDown={handleKeyDown}
      >
        <span
          className="a-select-value"
          data-placeholder={selectedOptions.length ? "false" : "true"}
        >
          {summary}
        </span>
        <FiChevronDown className="a-select-chevron" size={16} aria-hidden="true" />
      </button>

      {open && (
        <div
          ref={listRef}
          id={listId}
          role="listbox"
          aria-multiselectable="true"
          className="a-select-menu"
          aria-label={ariaLabel}
        >
          {searchable ? (
            <div className="a-select-search-wrap">
              <input
                type="text"
                value={search}
                className="a-select-search"
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setActiveIndex(0);
                }}
                onKeyDown={(event) => handleKeyDown(event, true)}
              />
            </div>
          ) : null}

          {!visibleOptions.length ? (
            <div className="a-select-empty">No matches found.</div>
          ) : null}

          {ungrouped.map(renderOption)}
          {grouped.map((group) => (
            <div key={group.name} role="group" aria-label={group.name}>
              <div className="a-select-group-label">{group.name}</div>
              {group.options.map(renderOption)}
            </div>
          ))}

          {values.length ? (
            <div className="a-select-footer">
              <button
                type="button"
                className="a-select-clear"
                onClick={() => setValues([])}
              >
                Clear selection
              </button>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
