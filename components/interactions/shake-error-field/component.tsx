"use client";

import "./styles.css";

import { ArrowRight, Check } from "lucide";
import { MorphIcon } from "morphicons/react";
import { useEffect, useId, useState } from "react";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESET_MS = 2400;

export function ShakeErrorField() {
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<"idle" | "error" | "success">("idle");
  const [attempts, setAttempts] = useState(0);
  const inputId = useId();
  const errorId = useId();

  useEffect(() => {
    if (status !== "success") return;
    const timeout = window.setTimeout(() => {
      setStatus("idle");
      setValue("");
    }, RESET_MS);
    return () => window.clearTimeout(timeout);
  }, [status]);

  const error = status === "error";
  const success = status === "success";

  return (
    <form
      className="shake-field"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (success) return;
        if (EMAIL_PATTERN.test(value.trim())) {
          setStatus("success");
        } else {
          setStatus("error");
          setAttempts((count) => count + 1);
        }
      }}
    >
      <label className="shake-field__label" htmlFor={inputId}>
        Get early access
      </label>
      <div
        className="shake-field__row"
        data-status={status}
        data-shake={error ? (attempts % 2 ? "a" : "b") : undefined}
      >
        <input
          id={inputId}
          className="shake-field__input"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@company.com"
          value={value}
          readOnly={success}
          aria-invalid={error}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => {
            setValue(event.target.value);
            if (error) setStatus("idle");
          }}
        />
        <button type="submit" className="shake-field__submit" data-success={success}>
          <span className="shake-field__content">
            <span className="shake-field__words">
              <span className="shake-field__face" data-active={!success}>
                Join
              </span>
              <span className="shake-field__face" data-active={success}>
                Joined
              </span>
            </span>
            <MorphIcon icon={success ? Check : ArrowRight} size={16} strokeWidth={2.4} spring="snappy" reducedMotion="user" />
          </span>
        </button>
      </div>
      <div className="shake-field__messages">
        <p
          key={attempts}
          id={errorId}
          role="alert"
          className="shake-field__message shake-field__message--error"
          data-visible={error}
          aria-hidden={!error}
        >
          {attempts > 0 ? "Enter a valid email, like name@site.com" : ""}
        </p>
        <p className="shake-field__message shake-field__message--success" role="status" data-visible={success}>
          {success ? "You’re in. Check your inbox." : ""}
        </p>
      </div>
    </form>
  );
}
