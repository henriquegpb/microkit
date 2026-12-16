"use client";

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

const keyframes = `
@keyframes code-field-shake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-6px); }
  40% { transform: translateX(5px); }
  60% { transform: translateX(-3px); }
  80% { transform: translateX(2px); }
}
@keyframes code-field-flip-in {
  from { opacity: 0; transform: translateY(45%) rotateX(-90deg); }
}
@keyframes code-field-flip-out {
  to { opacity: 0; transform: translateY(45%) rotateX(-90deg); }
}
@keyframes code-field-blink {
  50% { opacity: 0; }
}
@keyframes code-field-message {
  from { opacity: 0; transform: translateY(-4px); }
}
@keyframes code-field-fade-in {
  from { opacity: 0; }
}
@keyframes code-field-fade-out {
  to { opacity: 0; }
}`;

const BOX_TONE = {
  idle: "[border-color:light-dark(rgba(13,13,13,.16),rgba(226,220,218,.16))]",
  next: "[border-color:light-dark(rgba(13,13,13,.85),rgba(226,220,218,.85))]",
  checking: "[border-color:light-dark(rgba(13,13,13,.62),rgba(226,220,218,.45))]",
  correct: "[border-color:light-dark(#16a34a,#30d158)]",
  wrong: "[border-color:light-dark(#dc2626,#ff453a)]",
};

const MESSAGE_TONE = {
  idle: "text-[light-dark(#5b6472,#9aa3ae)]",
  checking: "text-[light-dark(#5b6472,#9aa3ae)]",
  correct: "text-[light-dark(#15803d,#4ade80)]",
  wrong: "text-[light-dark(#dc2626,#f87171)]",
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
    <>
      <style>{keyframes}</style>
      <div className="m-0 grid w-[min(312px,100%)] grid-cols-[minmax(0,1fr)] gap-[10px] [font-family:inherit]">
        <label
          className="pl-[2px] text-[13px] font-medium leading-[16px] text-[light-dark(#5b6472,#9aa3ae)]"
          htmlFor={inputId}
        >
          Verification code
        </label>
        <div
          className="relative grid grid-cols-6 gap-[8px] motion-safe:data-[status=wrong]:[animation:code-field-shake_.4s_cubic-bezier(.36,.07,.19,.97)]"
          data-status={status}
        >
          {shown.map((digit, index) => {
            const next = !locked && focused && index === code.length;
            const tone = status === "idle" ? (next ? "next" : "idle") : status;
            return (
              <span
                key={index}
                className={`relative grid aspect-[.82] max-h-[60px] place-items-center rounded-[14px] border-[1.5px] border-solid bg-[light-dark(rgba(13,13,13,.035),rgba(255,255,255,.035))] [perspective:240px] [transition:border-color_.22s_ease] ${BOX_TONE[tone]}`}
                aria-hidden="true"
              >
                <span
                  className="origin-bottom text-[26px] font-medium leading-none tabular-nums text-[light-dark(#0d0d0d,#e2dcda)] [grid-area:1/1] motion-safe:data-[filled=true]:[animation:code-field-flip-in_.42s_cubic-bezier(0,.75,.5,.9)_both] motion-safe:data-[filled=false]:[animation:code-field-flip-out_.32s_cubic-bezier(.6,.1,.4,.8)_both] motion-reduce:data-[filled=true]:[animation:code-field-fade-in_.16s_ease_both] motion-reduce:data-[filled=false]:[animation:code-field-fade-out_.16s_ease_both]"
                  data-filled={index < code.length}
                >
                  {digit}
                </span>
                {next && (
                  <span className="h-[24px] w-[1.5px] rounded-[1px] bg-[light-dark(#0d0d0d,#e2dcda)] [grid-area:1/1] motion-safe:[animation:code-field-blink_1.1s_steps(1,end)_infinite]" />
                )}
              </span>
            );
          })}
          <input
            id={inputId}
            className="absolute inset-0 h-full w-full cursor-text appearance-none border-0 bg-transparent p-0 text-[16px] text-transparent opacity-0 [caret-color:transparent] [outline:0] read-only:cursor-default"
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
        <p
          id={messageId}
          className={`m-0 min-h-[16px] pl-[2px] text-[13px] font-medium leading-[16px] [transition:color_.2s_ease] ${MESSAGE_TONE[status]}`}
          role="status"
        >
          <span
            key={status}
            className="block motion-safe:[animation:code-field-message_.3s_cubic-bezier(.16,1,.3,1)] motion-reduce:[animation:code-field-fade-in_.2s_ease]"
          >
            {MESSAGES[status]}
          </span>
        </p>
      </div>
    </>
  );
}
