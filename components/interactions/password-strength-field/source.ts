export const componentCode = `"use client";

import "./styles.css";

import { Check, Eye, EyeOff } from "lucide";
import { MorphIcon } from "morphicons/react";
import { useId, useState } from "react";

const RULES = [
  { label: "8+ characters", pattern: /.{8,}/ },
  { label: "A number", pattern: /\\d/ },
  { label: "An uppercase letter", pattern: /[A-Z]/ },
  { label: "A symbol", pattern: /[^A-Za-z0-9\\s]/ },
];

const LEVELS = ["", "Weak", "Fair", "Good", "Strong"];

export function PasswordStrengthField() {
  const [value, setValue] = useState("");
  const [visible, setVisible] = useState(false);
  const inputId = useId();
  const rulesId = useId();

  const met = RULES.map((rule) => rule.pattern.test(value));
  const score = met.filter(Boolean).length;
  const level = value ? Math.max(score, 1) : 0;

  return (
    <div className="pw-field" data-level={level}>
      <div className="pw-field__header">
        <label className="pw-field__label" htmlFor={inputId}>
          Password
        </label>
        <span className="pw-field__strength" aria-live="polite">
          {LEVELS[level]}
        </span>
      </div>
      <div className="pw-field__control">
        <input
          id={inputId}
          className="pw-field__input"
          type={visible ? "text" : "password"}
          autoComplete="new-password"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="Create a password"
          value={value}
          aria-describedby={rulesId}
          onChange={(event) => setValue(event.target.value)}
        />
        <button
          type="button"
          className="pw-field__toggle"
          aria-label="Show password"
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
        >
          <MorphIcon icon={visible ? EyeOff : Eye} size={18} strokeWidth={2} spring="snappy" reducedMotion="user" />
        </button>
      </div>
      <div className="pw-field__meter" aria-hidden="true">
        {RULES.map((rule, index) => (
          <span key={rule.label} className="pw-field__segment">
            <span className="pw-field__segment-fill" data-filled={index < level} />
          </span>
        ))}
      </div>
      <ul id={rulesId} className="pw-field__rules" aria-label="Password requirements">
        {RULES.map((rule, index) => (
          <li key={rule.label} className="pw-field__rule" data-met={met[index]}>
            <span className="pw-field__tick" aria-hidden="true">
              <MorphIcon icon={Check} className="pw-field__tick-icon" size={10} strokeWidth={3.4} />
            </span>
            <span className="pw-field__sr">{met[index] ? "Met: " : "Not met: "}</span>
            {rule.label}
          </li>
        ))}
      </ul>
    </div>
  );
}

/* styles.css */
.pw-field,
.pw-field * {
  box-sizing: border-box;
}

.pw-field {
  --pw-color: light-dark(#dfe3ea, #2b2f36);
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  width: min(300px, 100%);
  gap: 10px;
  font-family: inherit;
}

.pw-field[data-level="1"] {
  --pw-color: light-dark(#dc2626, #f87171);
}

.pw-field[data-level="2"] {
  --pw-color: light-dark(#d97706, #fbbf24);
}

.pw-field[data-level="3"] {
  --pw-color: #f97316;
}

.pw-field[data-level="4"] {
  --pw-color: light-dark(#16a34a, #4ade80);
}

.pw-field__header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  padding: 0 4px;
  font-size: 13px;
  font-weight: 500;
  line-height: 16px;
}

.pw-field__label {
  color: light-dark(#5b6472, #9aa3ae);
}

.pw-field__strength {
  color: var(--pw-color);
  font-weight: 600;
  transition: color .3s ease;
}

.pw-field__control {
  display: flex;
  height: 48px;
  align-items: center;
  gap: 6px;
  border-radius: 14px;
  background: light-dark(#ffffff, #121418);
  box-shadow:
    inset 0 0 0 1px light-dark(#dfe3ea, #2b2f36),
    0 0 0 0 rgba(249, 115, 22, 0);
  padding: 0 6px 0 16px;
  transition:
    background-color .2s ease,
    box-shadow .25s cubic-bezier(.16, 1, .3, 1);
}

.pw-field__control:focus-within {
  background: light-dark(#fafbfc, #171a1f);
  box-shadow:
    inset 0 0 0 1px light-dark(#c4cbd5, #3d434c),
    0 0 0 0 rgba(249, 115, 22, 0);
}

.pw-field__input {
  appearance: none;
  min-width: 0;
  height: 100%;
  flex: 1;
  border: 0;
  outline: 0;
  background: transparent;
  padding: 0;
  color: light-dark(#14181e, #f2f4f6);
  font-family: inherit;
  font-size: 15px;
  letter-spacing: -.01em;
}

.pw-field__input:focus-visible {
  outline: 0;
}

.pw-field__input::placeholder {
  color: light-dark(#5b6472, #9aa3ae);
  opacity: .75;
}

.pw-field__toggle {
  appearance: none;
  display: grid;
  width: 36px;
  height: 36px;
  flex: none;
  place-items: center;
  border: 0;
  border-radius: 10px;
  background: transparent;
  padding: 0;
  color: light-dark(#5b6472, #9aa3ae);
  cursor: pointer;
  touch-action: manipulation;
  transition: background-color .2s ease, color .2s ease;
}

.pw-field__toggle:active,
.pw-field__toggle[aria-pressed="true"] {
  background: light-dark(#f0f2f5, #1b1e23);
  color: light-dark(#14181e, #f2f4f6);
}

.pw-field__toggle:focus-visible {
  outline: 2px solid #f97316;
  outline-offset: 0;
}

.pw-field__meter {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
  padding: 0 2px;
}

.pw-field__segment {
  position: relative;
  height: 4px;
  overflow: hidden;
  border-radius: 999px;
  background: light-dark(#e8ebf0, #23272e);
}

.pw-field__segment-fill {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--pw-color);
  transform: scaleX(0);
  transform-origin: left;
  transition:
    transform .45s cubic-bezier(.16, 1, .3, 1),
    background-color .3s ease;
}

.pw-field__segment-fill[data-filled="true"] {
  opacity: 1;
  transform: scaleX(1);
}

.pw-field__rules {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px 12px;
  margin: 0;
  padding: 0 4px;
  list-style: none;
}

.pw-field__rule {
  display: flex;
  align-items: center;
  gap: 7px;
  color: light-dark(#5b6472, #9aa3ae);
  font-size: 12.5px;
  line-height: 16px;
  transition: color .25s ease;
}

.pw-field__rule[data-met="true"] {
  color: light-dark(#14181e, #f2f4f6);
}

.pw-field__tick {
  display: grid;
  width: 14px;
  height: 14px;
  flex: none;
  place-items: center;
  border-radius: 999px;
  background: transparent;
  box-shadow: inset 0 0 0 1.5px light-dark(#c9ced6, #3a3f47);
  color: #ffffff;
  transition: background-color .25s ease, box-shadow .25s ease;
}

.pw-field__rule[data-met="true"] .pw-field__tick {
  background: light-dark(#16a34a, #22a352);
  box-shadow: inset 0 0 0 1.5px transparent;
}

.pw-field__tick-icon {
  opacity: 0;
  transform: scale(.3);
  transition: opacity .15s ease, transform .35s cubic-bezier(.34, 1.56, .64, 1);
}

.pw-field__rule[data-met="true"] .pw-field__tick-icon {
  opacity: 1;
  transform: scale(1);
}

.pw-field__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  margin: -1px;
  padding: 0;
  border: 0;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
}

@media (prefers-reduced-motion: reduce) {
  .pw-field__tick-icon,
  .pw-field__rule[data-met="true"] .pw-field__tick-icon {
    transform: none;
    transition: opacity .2s ease;
  }

  .pw-field__segment-fill {
    opacity: 0;
    transform: none;
    transition: opacity .2s ease, background-color .3s ease;
  }
}`;

export const tailwindCode = `"use client";

import { Check, Eye, EyeOff } from "lucide";
import { MorphIcon } from "morphicons/react";
import { useId, useState } from "react";

const RULES = [
  { label: "8+ characters", pattern: /.{8,}/ },
  { label: "A number", pattern: /\\d/ },
  { label: "An uppercase letter", pattern: /[A-Z]/ },
  { label: "A symbol", pattern: /[^A-Za-z0-9\\s]/ },
];

const LEVELS = ["", "Weak", "Fair", "Good", "Strong"];

export function PasswordStrengthField() {
  const [value, setValue] = useState("");
  const [visible, setVisible] = useState(false);
  const inputId = useId();
  const rulesId = useId();

  const met = RULES.map((rule) => rule.pattern.test(value));
  const score = met.filter(Boolean).length;
  const level = value ? Math.max(score, 1) : 0;

  return (
    <div
      className="grid grid-cols-[minmax(0,1fr)] w-[min(300px,100%)] gap-[10px] [font-family:inherit] [--pw-color:light-dark(#dfe3ea,#2b2f36)] data-[level=1]:[--pw-color:light-dark(#dc2626,#f87171)] data-[level=2]:[--pw-color:light-dark(#d97706,#fbbf24)] data-[level=3]:[--pw-color:#f97316] data-[level=4]:[--pw-color:light-dark(#16a34a,#4ade80)]"
      data-level={level}
    >
      <div className="flex items-baseline justify-between px-[4px] text-[13px] font-medium leading-[16px]">
        <label className="text-[light-dark(#5b6472,#9aa3ae)]" htmlFor={inputId}>
          Password
        </label>
        <span className="font-semibold [color:var(--pw-color)] [transition:color_.3s_ease]" aria-live="polite">
          {LEVELS[level]}
        </span>
      </div>
      <div className="flex h-[48px] items-center gap-[6px] rounded-[14px] bg-[light-dark(#ffffff,#121418)] py-0 pr-[6px] pl-[16px] [box-shadow:inset_0_0_0_1px_light-dark(#dfe3ea,#2b2f36),0_0_0_0_rgba(249,115,22,0)] [transition:background-color_.2s_ease,box-shadow_.25s_cubic-bezier(.16,1,.3,1)] focus-within:bg-[light-dark(#fafbfc,#171a1f)] focus-within:[box-shadow:inset_0_0_0_1px_light-dark(#c4cbd5,#3d434c),0_0_0_0_rgba(249,115,22,0)]">
        <input
          id={inputId}
          className="h-full min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 [outline:0] [font-family:inherit] text-[15px] tracking-[-.01em] text-[light-dark(#14181e,#f2f4f6)] placeholder:text-[light-dark(#5b6472,#9aa3ae)] placeholder:opacity-75"
          type={visible ? "text" : "password"}
          autoComplete="new-password"
          autoCapitalize="off"
          spellCheck={false}
          placeholder="Create a password"
          value={value}
          aria-describedby={rulesId}
          onChange={(event) => setValue(event.target.value)}
        />
        <button
          type="button"
          className="grid size-[36px] flex-none cursor-pointer appearance-none place-items-center rounded-[10px] border-0 bg-transparent p-0 text-[light-dark(#5b6472,#9aa3ae)] touch-manipulation [transition:background-color_.2s_ease,color_.2s_ease] active:bg-[light-dark(#f0f2f5,#1b1e23)] active:text-[light-dark(#14181e,#f2f4f6)] aria-pressed:bg-[light-dark(#f0f2f5,#1b1e23)] aria-pressed:text-[light-dark(#14181e,#f2f4f6)] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#f97316]"
          aria-label="Show password"
          aria-pressed={visible}
          onClick={() => setVisible((current) => !current)}
        >
          <MorphIcon icon={visible ? EyeOff : Eye} size={18} strokeWidth={2} spring="snappy" reducedMotion="user" />
        </button>
      </div>
      <div className="grid grid-cols-4 gap-[6px] px-[2px]" aria-hidden="true">
        {RULES.map((rule, index) => (
          <span key={rule.label} className="relative h-[4px] overflow-hidden rounded-full bg-[light-dark(#e8ebf0,#23272e)]">
            <span
              className="absolute inset-0 origin-left rounded-[inherit] [background:var(--pw-color)] [transform:scaleX(0)] [transition:transform_.45s_cubic-bezier(.16,1,.3,1),background-color_.3s_ease] motion-reduce:opacity-0 motion-reduce:[transform:none] motion-reduce:[transition:opacity_.2s_ease,background-color_.3s_ease] data-[filled=true]:opacity-100 data-[filled=true]:[transform:scaleX(1)]"
              data-filled={index < level}
            />
          </span>
        ))}
      </div>
      <ul
        id={rulesId}
        className="m-0 grid list-none grid-cols-[repeat(2,minmax(0,1fr))] gap-x-[12px] gap-y-[6px] px-[4px] py-0"
        aria-label="Password requirements"
      >
        {RULES.map((rule, index) => (
          <li
            key={rule.label}
            className="group flex items-center gap-[7px] text-[12.5px] leading-[16px] text-[light-dark(#5b6472,#9aa3ae)] [transition:color_.25s_ease] data-[met=true]:text-[light-dark(#14181e,#f2f4f6)]"
            data-met={met[index]}
          >
            <span
              className="grid size-[14px] flex-none place-items-center rounded-full bg-transparent text-white [box-shadow:inset_0_0_0_1.5px_light-dark(#c9ced6,#3a3f47)] [transition:background-color_.25s_ease,box-shadow_.25s_ease] group-data-[met=true]:bg-[light-dark(#16a34a,#22a352)] group-data-[met=true]:[box-shadow:inset_0_0_0_1.5px_transparent]"
              aria-hidden="true"
            >
              <MorphIcon
                icon={Check}
                className="opacity-0 [transform:scale(.3)] [transition:opacity_.15s_ease,transform_.35s_cubic-bezier(.34,1.56,.64,1)] group-data-[met=true]:opacity-100 group-data-[met=true]:[transform:scale(1)] motion-reduce:[transform:none] motion-reduce:[transition:opacity_.2s_ease]"
                size={10}
                strokeWidth={3.4}
              />
            </span>
            <span className="sr-only">{met[index] ? "Met: " : "Not met: "}</span>
            {rule.label}
          </li>
        ))}
      </ul>
    </div>
  );
}`;
