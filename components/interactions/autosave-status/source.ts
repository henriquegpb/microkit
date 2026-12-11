export const componentCode = `"use client";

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
      if (active) labels.style.width = \`\${active.getBoundingClientRect().width}px\`;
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

/* styles.css */
.autosave,
.autosave * {
  box-sizing: border-box;
}

.autosave {
  display: grid;
  gap: 10px;
  width: 280px;
  max-width: 100%;
  font-family: inherit;
}

.autosave__bar {
  display: flex;
  height: 28px;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.autosave__name {
  color: light-dark(#5b6472, #9aa3ae);
  font-size: 13px;
  font-weight: 500;
  line-height: 1;
}

.autosave__pill {
  position: relative;
  display: inline-flex;
  height: 28px;
  align-items: center;
  gap: 7px;
  border-radius: 999px;
  background: light-dark(#f0f2f5, #1b1e23);
  box-shadow: inset 0 0 0 1px light-dark(#dfe3ea, #2b2f36);
  padding: 0 11px 0 10px;
  color: light-dark(#5b6472, #9aa3ae);
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  transition:
    background-color .4s ease,
    box-shadow .4s ease,
    color .3s ease;
}

.autosave__pill[data-state="saved"] {
  background: light-dark(#fff3ea, #2a1b10);
  box-shadow: inset 0 0 0 1px light-dark(#fed7b5, #5a3316);
  color: light-dark(#14181e, #f2f4f6);
}

.autosave__glyph {
  display: grid;
  width: 14px;
  height: 14px;
  flex: none;
  place-items: center;
  transition: color .4s ease;
}

.autosave__pill[data-state="editing"] .autosave__glyph {
  color: #f97316;
  animation: autosave-pulse 1.2s ease-in-out infinite;
}

.autosave__pill[data-state="saving"] .autosave__glyph {
  animation: autosave-spin .8s linear infinite;
}

.autosave__pill[data-state="saved"] .autosave__glyph {
  color: #f97316;
}

.autosave__labels {
  display: grid;
  overflow: hidden;
  transition: width .38s cubic-bezier(.16, 1, .3, 1);
}

.autosave__label {
  grid-area: 1 / 1;
  justify-self: start;
  transition:
    opacity .24s ease,
    transform .32s cubic-bezier(.16, 1, .3, 1),
    filter .24s ease,
    visibility .24s;
}

.autosave__label[data-active="false"] {
  visibility: hidden;
  opacity: 0;
  transform: translateY(5px);
  filter: blur(2px);
}

.autosave__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

.autosave__field {
  appearance: none;
  display: block;
  width: 100%;
  height: 46px;
  margin: 0;
  border: 0;
  border-radius: 12px;
  background: light-dark(#ffffff, #121418);
  box-shadow:
    inset 0 0 0 1px light-dark(#dfe3ea, #2b2f36),
    0 10px 24px light-dark(rgba(246, 247, 249, .35), rgba(0, 0, 0, .35));
  padding: 0 14px;
  color: light-dark(#14181e, #f2f4f6);
  font-family: inherit;
  font-size: 15px;
  font-weight: 500;
  letter-spacing: -.01em;
  outline: none;
  transition: background-color .2s ease, box-shadow .2s ease;
}

.autosave__field:focus,
.autosave__field:focus-visible {
  outline: none;
  background: light-dark(#fafbfc, #171a1f);
  box-shadow:
    inset 0 0 0 1px light-dark(#c4cbd5, #3d434c),
    0 10px 24px light-dark(rgba(246, 247, 249, .35), rgba(0, 0, 0, .35));
}

@keyframes autosave-spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

@keyframes autosave-pulse {
  50% {
    opacity: .35;
  }
}

@media (prefers-reduced-motion: reduce) {
  .autosave__pill,
  .autosave__glyph,
  .autosave__labels,
  .autosave__label,
  .autosave__field {
    transition: none;
  }

  .autosave__pill[data-state="editing"] .autosave__glyph,
  .autosave__pill[data-state="saving"] .autosave__glyph {
    animation: none;
  }

  .autosave__label[data-active="false"] {
    transform: none;
    filter: none;
  }
}`;

export const tailwindCode = `"use client";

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

const keyframes = \`
@keyframes autosave-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
@keyframes autosave-pulse { 50% { opacity: .35; } }\`;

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
      if (active) labels.style.width = \`\${active.getBoundingClientRect().width}px\`;
    };
    measure();
    const observer = new ResizeObserver(measure);
    for (const label of labels.children) observer.observe(label);
    return () => observer.disconnect();
  }, [state]);

  const announcement = state === "saving" ? "Saving…" : state === "saved" || state === "settled" ? "Saved" : "";

  return (
    <div className="grid w-[280px] max-w-full gap-[10px] [font-family:inherit]">
      <style>{keyframes}</style>
      <div className="flex h-[28px] items-center justify-between gap-[12px]">
        <label className="text-[13px] font-medium leading-none text-[light-dark(#5b6472,#9aa3ae)]" htmlFor={id}>
          Title
        </label>
        <span
          className="group relative inline-flex h-[28px] items-center gap-[7px] whitespace-nowrap rounded-full bg-[light-dark(#f0f2f5,#1b1e23)] py-0 pl-[10px] pr-[11px] text-[12.5px] font-medium leading-none text-[light-dark(#5b6472,#9aa3ae)] [box-shadow:inset_0_0_0_1px_light-dark(#dfe3ea,#2b2f36)] [transition:background-color_.4s_ease,box-shadow_.4s_ease,color_.3s_ease] data-[state=saved]:bg-[light-dark(#fff3ea,#2a1b10)] data-[state=saved]:text-[light-dark(#14181e,#f2f4f6)] data-[state=saved]:[box-shadow:inset_0_0_0_1px_light-dark(#fed7b5,#5a3316)] motion-reduce:[transition:none]"
          data-state={state}
        >
          <span className="grid size-[14px] shrink-0 place-items-center [transition:color_.4s_ease] group-data-[state=editing]:text-[#f97316] group-data-[state=saved]:text-[#f97316] motion-safe:group-data-[state=editing]:[animation:autosave-pulse_1.2s_ease-in-out_infinite] motion-safe:group-data-[state=saving]:[animation:autosave-spin_.8s_linear_infinite] motion-reduce:[transition:none]">
            <MorphIcon icon={GLYPHS[state]} size={14} strokeWidth={2.4} spring="snappy" reducedMotion="user" />
          </span>
          <span
            className="grid overflow-hidden [transition:width_.38s_cubic-bezier(.16,1,.3,1)] motion-reduce:[transition:none]"
            ref={labelsRef}
            aria-hidden="true"
          >
            {LABELS.map(([key, label]) => (
              <span
                key={key}
                className="justify-self-start [grid-area:1/1] [transition:opacity_.24s_ease,transform_.32s_cubic-bezier(.16,1,.3,1),filter_.24s_ease,visibility_.24s] data-[active=false]:invisible data-[active=false]:opacity-0 data-[active=false]:[filter:blur(2px)] data-[active=false]:[transform:translateY(5px)] motion-reduce:[transition:none] motion-reduce:data-[active=false]:[filter:none] motion-reduce:data-[active=false]:[transform:none]"
                data-active={state === key}
              >
                {label}
              </span>
            ))}
          </span>
          <span className="absolute size-px overflow-hidden whitespace-nowrap [clip-path:inset(50%)]" role="status" aria-live="polite">
            {announcement}
          </span>
        </span>
      </div>
      <input
        id={id}
        className="m-0 block h-[46px] w-full appearance-none rounded-[12px] border-0 bg-[light-dark(#ffffff,#121418)] px-[14px] py-0 [font-family:inherit] text-[15px] font-medium tracking-[-.01em] text-[light-dark(#14181e,#f2f4f6)] outline-none focus:outline-none focus-visible:outline-none [box-shadow:inset_0_0_0_1px_light-dark(#dfe3ea,#2b2f36),0_10px_24px_light-dark(rgba(246,247,249,.35),rgba(0,0,0,.35))] [transition:background-color_.2s_ease,box-shadow_.2s_ease] motion-reduce:[transition:none] focus:bg-[light-dark(#fafbfc,#171a1f)] focus:[box-shadow:inset_0_0_0_1px_light-dark(#c4cbd5,#3d434c),0_10px_24px_light-dark(rgba(246,247,249,.35),rgba(0,0,0,.35))]"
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
}`;
