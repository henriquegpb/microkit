"use client";

import "./styles.css";

import { Check, LoaderCircle } from "lucide";
import { MorphIcon } from "morphicons/react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

const IDLE_MS = 700;
const SAVE_MS = 900;
const SETTLE_MS = 1600;

// A small dot drawn as a path, so it can morph into the spinner and then the check.
const DOT = "M12 9.5a2.5 2.5 0 1 1 0 5a2.5 2.5 0 1 1 0-5";
const GLYPHS = { idle: DOT, editing: DOT, saving: LoaderCircle, saved: Check, settled: Check };

const LABELS = [
  ["idle", "Up to date"],
  ["editing", "Editing…"],
  ["saving", "Saving…"],
  ["saved", "Saved"],
  ["settled", "Saved just now"],
];

export function AutosaveStatus() {
  const id = useId();
  const [value, setValue] = useState("Q3 launch checklist");
  const [state, setState] = useState<"idle" | "editing" | "saving" | "saved" | "settled">("idle");
  const [edits, setEdits] = useState(0);
  const labelsRef = useRef<HTMLSpanElement>(null);

  // Saving waits for a pause in typing: every keystroke restarts the countdown.
  useEffect(() => {
    if (edits === 0) return;
    const timer = window.setTimeout(() => setState("saving"), IDLE_MS);
    return () => window.clearTimeout(timer);
  }, [edits]);

  useEffect(() => {
    if (state !== "saving" && state !== "saved") return;
    const timer = window.setTimeout(
      () => setState(state === "saving" ? "saved" : "settled"),
      state === "saving" ? SAVE_MS : SETTLE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [state]);

  // The pill follows the width of the label on show, so it glides instead of jumping.
  useLayoutEffect(() => {
    const labels = labelsRef.current;
    if (!labels) return;
    const measure = () => {
      const active = labels.querySelector('[data-active="true"]');
      if (active) labels.style.width = `${active.getBoundingClientRect().width}px`;
    };
    measure();
    const observer = new ResizeObserver(measure);
    for (const label of labels.children) observer.observe(label);
    return () => observer.disconnect();
  }, [state]);

  const announcement = state === "saving" ? "Saving…" : state === "saved" || state === "settled" ? "Saved" : "";

  return (
    <div className="autosave">
      <div className="autosave__bar">
        <label className="autosave__name" htmlFor={id}>
          Title
        </label>
        <span className="autosave__pill" data-state={state}>
          <span className="autosave__glyph">
            <MorphIcon icon={GLYPHS[state]} size={14} strokeWidth={2.4} spring="snappy" reducedMotion="user" />
          </span>
          <span className="autosave__labels" ref={labelsRef} aria-hidden="true">
            {LABELS.map(([key, label]) => (
              <span key={key} className="autosave__label" data-active={state === key}>
                {label}
              </span>
            ))}
          </span>
          <span className="autosave__sr" role="status" aria-live="polite">
            {announcement}
          </span>
        </span>
      </div>
      <input
        id={id}
        className="autosave__field"
        value={value}
        spellCheck={false}
        autoComplete="off"
        onChange={(event) => {
          setValue(event.target.value);
          setState("editing");
          setEdits((count) => count + 1);
        }}
      />
    </div>
  );
}
