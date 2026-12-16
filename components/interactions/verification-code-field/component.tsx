"use client";

import "./styles.css";

import { useEffect, useId, useState } from "react";

const LENGTH = 6;
const DEMO_CODE = "246810";
const CHECK_MS = 700;
const RESET_MS = 2400;

const MESSAGES = {
  idle: `Hint: the code is ${DEMO_CODE}`,
  checking: "Checking…",
  correct: "Verified. You’re in.",
  wrong: "That code isn’t right. Try again.",
};

export function VerificationCodeField() {
  const [code, setCode] = useState("");
  const [shown, setShown] = useState<string[]>(() => Array(LENGTH).fill(""));
  const [status, setStatus] = useState<"idle" | "checking" | "correct" | "wrong">("idle");
  const [focused, setFocused] = useState(false);
  const inputId = useId();
  const messageId = useId();

  useEffect(() => {
    if (status === "checking") {
      const timeout = window.setTimeout(() => {
        if (code === DEMO_CODE) {
          setStatus("correct");
        } else {
          setStatus("wrong");
          setCode("");
        }
      }, CHECK_MS);
      return () => window.clearTimeout(timeout);
    }
    if (status === "correct") {
      const timeout = window.setTimeout(() => {
        setStatus("idle");
        setCode("");
      }, RESET_MS);
      return () => window.clearTimeout(timeout);
    }
  }, [status, code]);

  const locked = status === "checking" || status === "correct";

  return (
    <div className="code-field">
      <label className="code-field__label" htmlFor={inputId}>
        Verification code
      </label>
      <div className="code-field__row" data-status={status}>
        {shown.map((digit, index) => {
          const next = !locked && focused && index === code.length;
          return (
            <span
              key={index}
              className="code-field__box"
              data-tone={status === "idle" ? (next ? "next" : "idle") : status}
              aria-hidden="true"
            >
              <span className="code-field__digit" data-filled={index < code.length}>
                {digit}
              </span>
              {next && <span className="code-field__caret" />}
            </span>
          );
        })}
        <input
          id={inputId}
          className="code-field__input"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          autoCorrect="off"
          spellCheck={false}
          value={code}
          readOnly={locked}
          aria-invalid={status === "wrong"}
          aria-describedby={messageId}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onSelect={(event) => {
            const input = event.currentTarget;
            const end = input.value.length;
            if (input.selectionStart !== end || input.selectionEnd !== end) {
              input.setSelectionRange(end, end);
            }
          }}
          onChange={(event) => {
            const next = event.target.value.replace(/\D/g, "").slice(0, LENGTH);
            setCode(next);
            setShown((current) => current.map((digit, index) => next[index] ?? digit));
            setStatus(next.length === LENGTH ? "checking" : "idle");
          }}
        />
      </div>
      <p id={messageId} className="code-field__message" data-status={status} role="status">
        <span key={status} className="code-field__message-text">
          {MESSAGES[status]}
        </span>
      </p>
    </div>
  );
}
