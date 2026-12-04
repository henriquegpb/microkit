"use client";

import "./styles.css";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

type CompleteState = "idle" | "loading" | "done";

const LOADING_MS = 1600;
const DONE_MS = 1800;

export function CompleteSpinnerButton() {
  const [state, setState] = useState<CompleteState>("idle");
  const buttonRef = useRef<HTMLButtonElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const button = buttonRef.current;
    const label = labelRef.current;
    if (!button || !label) return;
    // Width only animates between two lengths, so the label's own width is written down and followed when fonts load.
    const measure = () => button.style.setProperty("--complete-width", `${label.offsetWidth}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(label);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (state === "idle") return;
    const timer = window.setTimeout(
      () => setState(state === "loading" ? "done" : "idle"),
      state === "loading" ? LOADING_MS : DONE_MS,
    );
    return () => window.clearTimeout(timer);
  }, [state]);

  return (
    <button
      ref={buttonRef}
      type="button"
      className="complete-button"
      data-state={state}
      aria-busy={state === "loading"}
      aria-label={state === "loading" ? "Completing" : state === "done" ? "Completed" : undefined}
      onClick={() => {
        if (state === "idle") setState("loading");
      }}
    >
      <span className="complete-button__label" ref={labelRef}>
        Complete
      </span>
      <span className="complete-button__spinner" aria-hidden="true">
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4">
          <circle cx="10" cy="10" r="8.8" strokeOpacity="0.2" />
          <circle cx="10" cy="10" r="8.8" strokeLinecap="round" strokeDasharray="15.48 55.29" />
        </svg>
      </span>
      <svg
        className="complete-button__check"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} />
      </svg>
    </button>
  );
}
