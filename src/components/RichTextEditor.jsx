"use client";

import React, { useEffect, useRef, useState } from "react";

const FONT_OPTIONS = [
  { label: "Arial", value: "Arial" },
  { label: "Verdana", value: "Verdana" },
  { label: "Tahoma", value: "Tahoma" },
  { label: "Georgia", value: "Georgia" },
  { label: "Times New Roman", value: "Times New Roman" },
  { label: "Courier New", value: "Courier New" }
];

const SIZE_OPTIONS = [
  { label: "Small", value: "2" },
  { label: "Normal", value: "3" },
  { label: "Large", value: "4" },
  { label: "X-Large", value: "5" },
  { label: "XX-Large", value: "6" }
];

export default function RichTextEditor({ name = "description", defaultValue = "" }) {
  const editorRef = useRef(null);
  const htmlAreaRef = useRef(null);
  const hiddenRef = useRef(null);
  const textColorRef = useRef(null);
  const bgColorRef = useRef(null);
  const savedRange = useRef(null);
  const pickerOpen = useRef(false);
  const rawHtml = useRef(defaultValue || "");

  // Only this state changes (on the HTML toggle), never on typing.
  const [mode, setMode] = useState("visual");

  const syncFromEditor = () => {
    if (!editorRef.current || !hiddenRef.current) return;
    rawHtml.current = editorRef.current.innerHTML;
    hiddenRef.current.value = rawHtml.current;
  };

  const saveSelection = () => {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount || !editorRef.current) return;
    const range = sel.getRangeAt(0);
    if (editorRef.current.contains(range.commonAncestorContainer)) {
      savedRange.current = range.cloneRange();
    }
  };

  const restoreSelection = () => {
    if (!savedRange.current) return;
    const sel = window.getSelection();
    if (!sel) return;
    sel.removeAllRanges();
    sel.addRange(savedRange.current);
  };

  useEffect(() => {
    if (editorRef.current) editorRef.current.innerHTML = rawHtml.current;
    if (hiddenRef.current) hiddenRef.current.value = rawHtml.current;

    // Keep the last real selection inside the editor. While the native colour
    // picker is open we must not overwrite it, otherwise choosing a colour
    // collapses the selection and the command is applied to nothing.
    const handler = () => {
      if (pickerOpen.current) return;
      if (document.activeElement !== editorRef.current) return;
      saveSelection();
    };
    document.addEventListener("selectionchange", handler);
    return () => document.removeEventListener("selectionchange", handler);
  }, []);

  useEffect(() => {
    if (mode === "html" && htmlAreaRef.current) {
      htmlAreaRef.current.value = rawHtml.current;
    }
  }, [mode]);

  const run = (command, arg) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    restoreSelection();
    try {
      document.execCommand(command, false, arg ?? undefined);
    } catch {
      // unsupported command in this browser
    }
    saveSelection();
    syncFromEditor();
  };

  const prevent = (e) => e.preventDefault();

  const handleFont = (e) => {
    const val = e.target.value;
    e.target.value = "";
    if (val) run("fontName", val);
  };

  const handleSize = (e) => {
    const val = e.target.value;
    e.target.value = "";
    if (val) run("fontSize", val);
  };

  const createLink = () => {
    saveSelection();
    const url = window.prompt("Enter link URL:", "https://");
    if (!url) return;
    restoreSelection();
    editorRef.current?.focus();
    try {
      document.execCommand("createLink", false, url);
    } catch {
      // ignore
    }
    syncFromEditor();
  };

  const openColorPicker = (ref) => {
    saveSelection();
    pickerOpen.current = true;
    ref.current?.click();
  };

  const openTextColor = () => openColorPicker(textColorRef);
  const openBgColor = () => openColorPicker(bgColorRef);

  const enableStyleWithCss = () => {
    try {
      document.execCommand("styleWithCSS", false, true);
    } catch {
      // ignore
    }
  };

  const applyTextColor = (e) => {
    const color = e.target.value;
    if (editorRef.current) editorRef.current.focus();
    restoreSelection();
    enableStyleWithCss();
    run("foreColor", color);
    pickerOpen.current = false;
  };

  const applyBgColor = (e) => {
    const color = e.target.value;
    if (editorRef.current) editorRef.current.focus();
    restoreSelection();
    enableStyleWithCss();
    let ok = false;
    try {
      ok = document.execCommand("hiliteColor", false, color);
    } catch {
      ok = false;
    }
    if (!ok) {
      run("backColor", color);
    } else {
      saveSelection();
      syncFromEditor();
    }
    pickerOpen.current = false;
  };

  const resetPicker = () => {
    pickerOpen.current = false;
  };

  const toggleMode = () => {
    if (mode === "visual") {
      syncFromEditor();
      setMode("html");
    } else {
      const html = htmlAreaRef.current ? htmlAreaRef.current.value : rawHtml.current;
      rawHtml.current = html;
      if (editorRef.current) editorRef.current.innerHTML = html;
      if (hiddenRef.current) hiddenRef.current.value = html;
      setMode("visual");
    }
  };

  const sep = <span className="px-[2px]" style={{ color: "var(--border-light)" }}>|</span>;

  return (
    <>
      <div className="w-full rounded-sm" style={{ border: "1px solid var(--border-primary)" }}>
        <div
          className="border-b flex flex-wrap items-center gap-[4px] px-2 py-1 text-[13px] select-none"
          style={{
            backgroundColor: "var(--bg-page-subtle)",
            borderBottomColor: "var(--border-primary)",
            color: "var(--text-page-muted)"
          }}
        >
          <span role="button" tabIndex={0} title="Bold" onMouseDown={prevent} onClick={() => run("bold")} className="font-bold px-1 cursor-pointer font-serif">B</span>
          <span role="button" tabIndex={0} title="Italic" onMouseDown={prevent} onClick={() => run("italic")} className="italic px-1 cursor-pointer font-serif">I</span>
          <span role="button" tabIndex={0} title="Underline" onMouseDown={prevent} onClick={() => run("underline")} className="underline px-1 cursor-pointer font-serif">U</span>
          {sep}
          <span role="button" tabIndex={0} title="Undo" onMouseDown={prevent} onClick={() => run("undo")} className="px-1 cursor-pointer text-[14px]">↶</span>
          <span role="button" tabIndex={0} title="Redo" onMouseDown={prevent} onClick={() => run("redo")} className="px-1 cursor-pointer text-[14px]">↷</span>
          {sep}
          <span role="button" tabIndex={0} title="Align left" onMouseDown={prevent} onClick={() => run("justifyLeft")} className="px-1 cursor-pointer">≡</span>
          <span role="button" tabIndex={0} title="Align center" onMouseDown={prevent} onClick={() => run("justifyCenter")} className="px-1 cursor-pointer">≡</span>
          <span role="button" tabIndex={0} title="Align right" onMouseDown={prevent} onClick={() => run("justifyRight")} className="px-1 cursor-pointer">≡</span>
          {sep}
          <span role="button" tabIndex={0} title="Bullet list" onMouseDown={prevent} onClick={() => run("insertUnorderedList")} className="px-1 cursor-pointer">⋮≡</span>
          <span role="button" tabIndex={0} title="Numbered list" onMouseDown={prevent} onClick={() => run("insertOrderedList")} className="px-1 cursor-pointer">½</span>
          {sep}
          <span role="button" tabIndex={0} title="Insert link" onMouseDown={prevent} onClick={createLink} className="px-1 cursor-pointer">🔗</span>
          <span role="button" tabIndex={0} title="Remove link" onMouseDown={prevent} onClick={() => run("unlink")} className="px-1 cursor-pointer">✕</span>
          {sep}
          <span role="button" tabIndex={0} title="Text color" onMouseDown={(event) => { saveSelection(); prevent(event); }} onClick={openTextColor} className="px-1 cursor-pointer text-[11px] font-bold flex items-center" style={{ color: "var(--text-page)" }}>A<span className="text-[8px] ml-[1px]">▼</span></span>
          <span role="button" tabIndex={0} title="Highlight color" onMouseDown={(event) => { saveSelection(); prevent(event); }} onClick={openBgColor} className="px-1 cursor-pointer text-[11px] font-bold flex items-center" style={{ color: "var(--text-header)", backgroundColor: "var(--text-page)" }}>A<span className="text-[8px] ml-[1px]">▼</span></span>
          {sep}
          <select aria-label="Font" defaultValue="" onChange={handleFont} className="h-5 text-[11px] outline-none" style={{ border: "1px solid var(--border-primary)" }}>
            <option value="">Font</option>
            {FONT_OPTIONS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
          <select aria-label="Size" defaultValue="" onChange={handleSize} className="h-5 text-[11px] outline-none" style={{ border: "1px solid var(--border-primary)" }}>
            <option value="">Size</option>
            {SIZE_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
          {sep}
          <span role="button" tabIndex={0} title={mode === "visual" ? "Edit HTML" : "Back to editor"} onMouseDown={prevent} onClick={toggleMode} className="px-1 cursor-pointer text-[11px] flex items-center gap-1">
            <span className="px-[2px] text-[8px]" style={{ border: "1px solid var(--text-page-dim)" }}>&lt;&gt;</span> HTML
          </span>

          <input ref={textColorRef} type="color" defaultValue="#000000" onChange={applyTextColor} onBlur={resetPicker} className="sr-only" tabIndex={-1} aria-hidden="true" />
          <input ref={bgColorRef} type="color" defaultValue="#ffff00" onChange={applyBgColor} onBlur={resetPicker} className="sr-only" tabIndex={-1} aria-hidden="true" />
        </div>

        <div
          ref={editorRef}
          contentEditable={mode === "visual"}
          suppressContentEditableWarning
          role="textbox"
          aria-multiline="true"
          aria-label="Description"
          onInput={syncFromEditor}
          onBlur={syncFromEditor}
          className="w-full h-[300px] p-2 outline-none text-[13px] overflow-y-auto"
          style={{
            display: mode === "visual" ? "block" : "none",
            backgroundColor: "var(--bg-input)",
            color: "var(--text-input)",
            whiteSpace: "pre-wrap",
            overflowWrap: "break-word",
            cursor: "text"
          }}
        />

        <textarea
          ref={htmlAreaRef}
          onInput={(e) => {
            rawHtml.current = e.target.value;
            if (hiddenRef.current) hiddenRef.current.value = e.target.value;
          }}
          className="w-full h-[300px] p-2 outline-none resize-none text-[13px]"
          style={{
            display: mode === "html" ? "block" : "none",
            backgroundColor: "var(--bg-input)",
            color: "var(--text-input)"
          }}
          aria-label="Description HTML"
        />

        <div className="h-[10px] w-full flex justify-end" style={{ backgroundColor: "var(--bg-header)" }}>
          <div
            className="w-2.5 h-2.5"
            style={{
              backgroundColor: "var(--bg-header)",
              backgroundImage: "linear-gradient(135deg, transparent 50%, rgba(255,255,255,0.5) 50%, rgba(255,255,255,0.5) 60%, transparent 60%, transparent 75%, rgba(255,255,255,0.5) 75%, rgba(255,255,255,0.5) 85%, transparent 85%)"
            }}
          />
        </div>
      </div>

      <input type="hidden" name={name} ref={hiddenRef} />
    </>
  );
}
