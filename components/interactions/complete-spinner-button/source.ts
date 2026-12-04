export const componentCode = `"use client";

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
    const measure = () => button.style.setProperty("--complete-width", \`\${label.offsetWidth}px\`);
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

/* styles.css */
.complete-button,
.complete-button * {
  box-sizing: border-box;
}

.complete-button {
  appearance: none;
  display: grid;
  align-items: center;
  justify-content: center;
  width: var(--complete-width, auto);
  height: 52px;
  margin: 0;
  overflow: hidden;
  border: 0;
  border-radius: 999px;
  background: light-dark(#ffffff, #121418);
  box-shadow:
    inset 0 0 0 1px light-dark(#dfe3ea, #2b2f36),
    0 10px 24px light-dark(rgba(246, 247, 249, .35), rgba(0, 0, 0, .35));
  padding: 0;
  color: light-dark(#14181e, #f2f4f6);
  font-family: inherit;
  font-size: 17px;
  font-weight: 500;
  letter-spacing: -.01em;
  line-height: 1;
  cursor: pointer;
}

.complete-button[data-state="idle"]:hover {
  background: light-dark(#f0f2f5, #1b1e23);
}

.complete-button[data-state="idle"]:active {
  transform: scale(.97);
}

.complete-button[data-state="loading"],
.complete-button[data-state="done"] {
  width: 52px;
  cursor: default;
}

.complete-button[data-state="done"] {
  background: #22c55e;
  box-shadow:
    inset 0 0 0 1px #22c55e,
    0 8px 22px -6px rgba(34, 197, 94, .55);
  color: #ffffff;
}

.complete-button:focus-visible {
  outline: 2px solid #f97316;
  outline-offset: 4px;
}

.complete-button__label,
.complete-button__spinner,
.complete-button__check {
  grid-area: 1 / 1;
  justify-self: center;
}

.complete-button__label {
  padding: 0 28px;
  white-space: nowrap;
}

.complete-button:not([data-state="idle"]) .complete-button__label {
  opacity: 0;
  filter: blur(2px);
  transform: scale(.9);
}

.complete-button__spinner {
  display: block;
  width: 20px;
  height: 20px;
  opacity: 0;
  transform: scale(.5);
}

.complete-button[data-state="loading"] .complete-button__spinner {
  opacity: 1;
  transform: scale(1);
}

.complete-button__spinner svg {
  display: block;
  width: 100%;
  height: 100%;
  animation: complete-button-spin .9s linear infinite;
}

.complete-button__check {
  display: block;
  width: 22px;
  height: 22px;
  opacity: 0;
  stroke-dasharray: 1;
  stroke-dashoffset: 1;
}

.complete-button[data-state="done"] .complete-button__check {
  opacity: 1;
  stroke-dashoffset: 0;
}

@keyframes complete-button-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: no-preference) {
  .complete-button {
    transition:
      width .55s cubic-bezier(.65, 0, .35, 1),
      background-color .35s ease,
      box-shadow .45s ease,
      transform .2s cubic-bezier(.16, 1, .3, 1);
  }

  .complete-button__label {
    transition:
      opacity .25s ease .2s,
      filter .25s ease .2s,
      transform .45s cubic-bezier(.16, 1, .3, 1) .15s;
  }

  .complete-button:not([data-state="idle"]) .complete-button__label {
    transition-duration: .18s;
    transition-delay: 0s;
  }

  .complete-button__spinner {
    transition:
      opacity .2s ease,
      transform .3s cubic-bezier(.16, 1, .3, 1);
  }

  .complete-button[data-state="loading"] .complete-button__spinner {
    transition-delay: .3s;
  }

  .complete-button__check {
    transition:
      opacity .2s ease,
      stroke-dashoffset .4s cubic-bezier(.65, 0, .35, 1);
  }

  .complete-button[data-state="done"] .complete-button__check {
    transition-delay: .12s;
  }
}`;

export const tailwindCode = `"use client";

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
    const measure = () => button.style.setProperty("--complete-width", \`\${label.offsetWidth}px\`);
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
      className="group grid h-[52px] w-[var(--complete-width,auto)] cursor-pointer appearance-none items-center justify-center overflow-hidden rounded-full border-0 bg-[light-dark(#ffffff,#121418)] p-0 [font-family:inherit] text-[17px] font-medium leading-none tracking-[-.01em] text-[light-dark(#14181e,#f2f4f6)] [box-shadow:inset_0_0_0_1px_light-dark(#dfe3ea,#2b2f36),0_10px_24px_light-dark(rgba(246,247,249,.35),rgba(0,0,0,.35))] data-[state=idle]:hover:bg-[light-dark(#f0f2f5,#1b1e23)] data-[state=idle]:active:[transform:scale(.97)] data-[state=loading]:w-[52px] data-[state=loading]:cursor-default data-[state=done]:w-[52px] data-[state=done]:cursor-default data-[state=done]:bg-[#22c55e] data-[state=done]:text-white data-[state=done]:[box-shadow:inset_0_0_0_1px_#22c55e,0_8px_22px_-6px_rgba(34,197,94,.55)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f97316] motion-safe:[transition:width_.55s_cubic-bezier(.65,0,.35,1),background-color_.35s_ease,box-shadow_.45s_ease,transform_.2s_cubic-bezier(.16,1,.3,1)]"
      data-state={state}
      aria-busy={state === "loading"}
      aria-label={state === "loading" ? "Completing" : state === "done" ? "Completed" : undefined}
      onClick={() => {
        if (state === "idle") setState("loading");
      }}
    >
      <span className="[grid-area:1/1] justify-self-center whitespace-nowrap px-[28px] group-data-[state=loading]:opacity-0 group-data-[state=loading]:[filter:blur(2px)] group-data-[state=loading]:[transform:scale(.9)] group-data-[state=done]:opacity-0 group-data-[state=done]:[filter:blur(2px)] group-data-[state=done]:[transform:scale(.9)] motion-safe:[transition:opacity_.25s_ease_.2s,filter_.25s_ease_.2s,transform_.45s_cubic-bezier(.16,1,.3,1)_.15s] motion-safe:group-data-[state=loading]:[transition-duration:.18s] motion-safe:group-data-[state=loading]:[transition-delay:0s] motion-safe:group-data-[state=done]:[transition-duration:.18s] motion-safe:group-data-[state=done]:[transition-delay:0s]" ref={labelRef}>
        Complete
      </span>
      <span className="[grid-area:1/1] block size-[20px] justify-self-center opacity-0 [transform:scale(.5)] group-data-[state=loading]:opacity-100 group-data-[state=loading]:[transform:scale(1)] motion-safe:[transition:opacity_.2s_ease,transform_.3s_cubic-bezier(.16,1,.3,1)] motion-safe:group-data-[state=loading]:[transition-delay:.3s]" aria-hidden="true">
        <svg className="block size-full animate-spin [animation-duration:.9s]" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.4">
          <circle cx="10" cy="10" r="8.8" strokeOpacity="0.2" />
          <circle cx="10" cy="10" r="8.8" strokeLinecap="round" strokeDasharray="15.48 55.29" />
        </svg>
      </span>
      <svg
        className="[grid-area:1/1] block size-[22px] justify-self-center opacity-0 [stroke-dasharray:1] [stroke-dashoffset:1] group-data-[state=done]:opacity-100 group-data-[state=done]:[stroke-dashoffset:0] motion-safe:[transition:opacity_.2s_ease,stroke-dashoffset_.4s_cubic-bezier(.65,0,.35,1)] motion-safe:group-data-[state=done]:[transition-delay:.12s]"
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
}`;
