"use client";

import "./styles.css";

import { Check, Eye, EyeOff } from "lucide";
import { MorphIcon } from "morphicons/react";
import { useId, useState } from "react";

const RULES = [
  { label: "8+ characters", pattern: /.{8,}/ },
  { label: "A number", pattern: /\d/ },
  { label: "An uppercase letter", pattern: /[A-Z]/ },
  { label: "A symbol", pattern: /[^A-Za-z0-9\s]/ },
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
