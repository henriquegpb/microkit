export const componentCode = `"use client";

import "./styles.css";

import { ArrowRight, Check } from "lucide";
import { MorphIcon } from "morphicons/react";
import { useEffect, useId, useState } from "react";

const EMAIL_PATTERN = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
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

/* styles.css */
.shake-field,
.shake-field * {
  box-sizing: border-box;
}

.shake-field {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  width: min(300px, 100%);
  gap: 8px;
  margin: 0;
  font-family: inherit;
}

.shake-field__label {
  padding-left: 4px;
  color: light-dark(#5b6472, #9aa3ae);
  font-size: 13px;
  font-weight: 500;
  line-height: 16px;
}

.shake-field__row {
  display: flex;
  height: 48px;
  align-items: center;
  gap: 6px;
  border-radius: 999px;
  background: light-dark(#ffffff, #121418);
  box-shadow:
    inset 0 0 0 1px light-dark(#dfe3ea, #2b2f36),
    0 0 0 0 rgba(249, 115, 22, 0);
  padding: 5px 5px 5px 18px;
  transition:
    background-color .2s ease,
    box-shadow .25s cubic-bezier(.16, 1, .3, 1);
}

.shake-field__row[data-status="idle"]:focus-within {
  background: light-dark(#fafbfc, #171a1f);
  box-shadow:
    inset 0 0 0 1px light-dark(#c4cbd5, #3d434c),
    0 0 0 0 rgba(249, 115, 22, 0);
}

.shake-field__row[data-status="error"] {
  box-shadow:
    inset 0 0 0 2px light-dark(#dc2626, #f87171),
    0 0 0 4px light-dark(rgba(220, 38, 38, .14), rgba(248, 113, 113, .18));
}

.shake-field__row[data-status="success"] {
  box-shadow:
    inset 0 0 0 2px light-dark(#16a34a, #4ade80),
    0 0 0 4px light-dark(rgba(22, 163, 74, .14), rgba(74, 222, 128, .16));
}

.shake-field__row[data-shake="a"] {
  animation: shake-field-a .42s cubic-bezier(.36, .07, .19, .97);
}

.shake-field__row[data-shake="b"] {
  animation: shake-field-b .42s cubic-bezier(.36, .07, .19, .97);
}

.shake-field__input {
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

.shake-field__input:focus-visible {
  outline: 0;
}

.shake-field__input::placeholder {
  color: light-dark(#5b6472, #9aa3ae);
  opacity: .75;
}

.shake-field__submit {
  appearance: none;
  display: grid;
  height: 38px;
  flex: none;
  place-items: center;
  border: 0;
  border-radius: 999px;
  background: #f97316;
  padding: 0 16px;
  color: #ffffff;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  touch-action: manipulation;
  transition:
    background-color .3s ease,
    transform .2s cubic-bezier(.16, 1, .3, 1);
}

.shake-field__submit:active {
  transform: scale(.96);
}

.shake-field__submit:focus-visible {
  outline: 2px solid #f97316;
  outline-offset: 3px;
}

.shake-field__submit[data-success="true"] {
  background: light-dark(#16a34a, #22a352);
  cursor: default;
}

.shake-field__content {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.shake-field__words {
  display: grid;
}

.shake-field__face {
  grid-area: 1 / 1;
  justify-self: end;
  white-space: nowrap;
  transition:
    opacity .2s ease,
    transform .32s cubic-bezier(.16, 1, .3, 1),
    visibility .2s;
}

.shake-field__face[data-active="false"] {
  visibility: hidden;
  opacity: 0;
  transform: translateY(8px) scale(.9);
}

.shake-field__messages {
  display: grid;
  min-height: 16px;
  padding-left: 4px;
}

.shake-field__message {
  grid-area: 1 / 1;
  margin: 0;
  font-size: 13px;
  font-weight: 500;
  line-height: 16px;
  opacity: 0;
  transform: translateY(-4px);
  transition:
    opacity .2s ease,
    transform .3s cubic-bezier(.16, 1, .3, 1);
}

.shake-field__message[data-visible="true"] {
  opacity: 1;
  transform: none;
  animation: shake-field-message .3s cubic-bezier(.16, 1, .3, 1);
}

.shake-field__message--error {
  color: light-dark(#dc2626, #f87171);
}

.shake-field__message--success {
  color: light-dark(#15803d, #4ade80);
}

@keyframes shake-field-a {
  0%, 100% { transform: translateX(0); }
  15% { transform: translateX(-9px); }
  30% { transform: translateX(8px); }
  45% { transform: translateX(-6px); }
  60% { transform: translateX(4px); }
  75% { transform: translateX(-2px); }
}

@keyframes shake-field-b {
  0%, 100% { transform: translateX(0); }
  15% { transform: translateX(-9px); }
  30% { transform: translateX(8px); }
  45% { transform: translateX(-6px); }
  60% { transform: translateX(4px); }
  75% { transform: translateX(-2px); }
}

@keyframes shake-field-message {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .shake-field__row[data-shake] {
    animation: none;
  }

  .shake-field__submit,
  .shake-field__submit:active {
    transform: none;
    transition: background-color .3s ease;
  }

  .shake-field__face,
  .shake-field__face[data-active="false"],
  .shake-field__message,
  .shake-field__message[data-visible="true"] {
    transform: none;
    animation: none;
  }

  .shake-field__face {
    transition: opacity .2s ease, visibility .2s;
  }

  .shake-field__message {
    transition: opacity .2s ease;
  }
}`;

export const tailwindCode = `"use client";

import { ArrowRight, Check } from "lucide";
import { MorphIcon } from "morphicons/react";
import { useEffect, useId, useState } from "react";

const EMAIL_PATTERN = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;
const RESET_MS = 2400;

const keyframes = \`
@keyframes shake-field-a {
  0%, 100% { transform: translateX(0); }
  15% { transform: translateX(-9px); }
  30% { transform: translateX(8px); }
  45% { transform: translateX(-6px); }
  60% { transform: translateX(4px); }
  75% { transform: translateX(-2px); }
}
@keyframes shake-field-b {
  0%, 100% { transform: translateX(0); }
  15% { transform: translateX(-9px); }
  30% { transform: translateX(8px); }
  45% { transform: translateX(-6px); }
  60% { transform: translateX(4px); }
  75% { transform: translateX(-2px); }
}
@keyframes shake-field-message {
  from { opacity: 0; transform: translateY(-4px); }
}\`;

const faceClass =
  "justify-self-end whitespace-nowrap [grid-area:1/1] [transition:opacity_.2s_ease,transform_.32s_cubic-bezier(.16,1,.3,1),visibility_.2s] data-[active=false]:invisible data-[active=false]:opacity-0 motion-safe:data-[active=false]:[transform:translateY(8px)_scale(.9)] motion-reduce:[transition:opacity_.2s_ease,visibility_.2s]";

const messageClass =
  "m-0 text-[13px] font-medium leading-[16px] [grid-area:1/1] opacity-0 motion-safe:[transform:translateY(-4px)] [transition:opacity_.2s_ease,transform_.3s_cubic-bezier(.16,1,.3,1)] motion-reduce:[transition:opacity_.2s_ease] data-[visible=true]:opacity-100 data-[visible=true]:[transform:none] motion-safe:data-[visible=true]:[animation:shake-field-message_.3s_cubic-bezier(.16,1,.3,1)]";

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
    <>
      <style>{keyframes}</style>
      <form
        className="m-0 grid grid-cols-[minmax(0,1fr)] w-[min(300px,100%)] gap-[8px] [font-family:inherit]"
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
        <label
          className="pl-[4px] text-[13px] font-medium leading-[16px] text-[light-dark(#5b6472,#9aa3ae)]"
          htmlFor={inputId}
        >
          Get early access
        </label>
        <div
          className="flex h-[48px] items-center gap-[6px] rounded-full bg-[light-dark(#ffffff,#121418)] py-[5px] pr-[5px] pl-[18px] [box-shadow:inset_0_0_0_1px_light-dark(#dfe3ea,#2b2f36),0_0_0_0_rgba(249,115,22,0)] [transition:background-color_.2s_ease,box-shadow_.25s_cubic-bezier(.16,1,.3,1)] data-[status=idle]:focus-within:bg-[light-dark(#fafbfc,#171a1f)] data-[status=idle]:focus-within:[box-shadow:inset_0_0_0_1px_light-dark(#c4cbd5,#3d434c),0_0_0_0_rgba(249,115,22,0)] data-[status=error]:[box-shadow:inset_0_0_0_2px_light-dark(#dc2626,#f87171),0_0_0_4px_light-dark(rgba(220,38,38,.14),rgba(248,113,113,.18))] data-[status=success]:[box-shadow:inset_0_0_0_2px_light-dark(#16a34a,#4ade80),0_0_0_4px_light-dark(rgba(22,163,74,.14),rgba(74,222,128,.16))] motion-safe:data-[shake=a]:[animation:shake-field-a_.42s_cubic-bezier(.36,.07,.19,.97)] motion-safe:data-[shake=b]:[animation:shake-field-b_.42s_cubic-bezier(.36,.07,.19,.97)]"
          data-status={status}
          data-shake={error ? (attempts % 2 ? "a" : "b") : undefined}
        >
          <input
            id={inputId}
            className="h-full min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 [outline:0] [font-family:inherit] text-[15px] tracking-[-.01em] text-[light-dark(#14181e,#f2f4f6)] placeholder:text-[light-dark(#5b6472,#9aa3ae)] placeholder:opacity-75"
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
          <button
            type="submit"
            className="grid h-[38px] flex-none cursor-pointer appearance-none place-items-center rounded-full border-0 bg-[#f97316] px-[16px] [font-family:inherit] text-[14px] font-semibold leading-none text-white touch-manipulation [transition:background-color_.3s_ease,transform_.2s_cubic-bezier(.16,1,.3,1)] motion-safe:active:[transform:scale(.96)] motion-reduce:[transition:background-color_.3s_ease] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#f97316] data-[success=true]:cursor-default data-[success=true]:bg-[light-dark(#16a34a,#22a352)]"
            data-success={success}
          >
            <span className="inline-flex items-center gap-[6px]">
              <span className="grid">
                <span className={faceClass} data-active={!success}>
                  Join
                </span>
                <span className={faceClass} data-active={success}>
                  Joined
                </span>
              </span>
              <MorphIcon icon={success ? Check : ArrowRight} size={16} strokeWidth={2.4} spring="snappy" reducedMotion="user" />
            </span>
          </button>
        </div>
        <div className="grid min-h-[16px] pl-[4px]">
          <p
            key={attempts}
            id={errorId}
            role="alert"
            className={\`\${messageClass} text-[light-dark(#dc2626,#f87171)]\`}
            data-visible={error}
            aria-hidden={!error}
          >
            {attempts > 0 ? "Enter a valid email, like name@site.com" : ""}
          </p>
          <p className={\`\${messageClass} text-[light-dark(#15803d,#4ade80)]\`} role="status" data-visible={success}>
            {success ? "You’re in. Check your inbox." : ""}
          </p>
        </div>
      </form>
    </>
  );
}`;
