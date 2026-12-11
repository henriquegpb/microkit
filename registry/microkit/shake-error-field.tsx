"use client";

import { ArrowRight, Check } from "lucide";
import { MorphIcon } from "morphicons/react";
import { useEffect, useId, useState } from "react";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESET_MS = 2400;

const keyframes = `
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
}`;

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
            className={`${messageClass} text-[light-dark(#dc2626,#f87171)]`}
            data-visible={error}
            aria-hidden={!error}
          >
            {attempts > 0 ? "Enter a valid email, like name@site.com" : ""}
          </p>
          <p className={`${messageClass} text-[light-dark(#15803d,#4ade80)]`} role="status" data-visible={success}>
            {success ? "You’re in. Check your inbox." : ""}
          </p>
        </div>
      </form>
    </>
  );
}
