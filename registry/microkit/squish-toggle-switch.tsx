"use client";

import { useId, useState } from "react";

export function SquishToggleSwitch() {
  const id = useId();
  const [on, setOn] = useState(false);
  const [pressed, setPressed] = useState(false);

  return (
    <div className="inline-flex items-center gap-[14px] [font-family:inherit] text-[16px] leading-none font-medium tracking-[-.01em] text-[light-dark(#14181e,#f2f4f6)]">
      <label className="cursor-pointer select-none" htmlFor={id}>
        Email notifications
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={on}
        className="group relative box-border inline-flex h-[30px] w-[52px] shrink-0 cursor-pointer touch-manipulation appearance-none rounded-full border-0 bg-[light-dark(#dfe3ea,#2b2f36)] p-[3px] [-webkit-tap-highlight-color:transparent] [transition:background-color_.3s_cubic-bezier(.16,1,.3,1)] aria-[checked=false]:hover:bg-[light-dark(#d2d7df,#353a42)] aria-checked:bg-[#f97316] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#f97316]"
        data-pressed={pressed}
        onPointerDown={(event) => {
          if (event.button === 0) setPressed(true);
        }}
        onPointerUp={() => setPressed(false)}
        onPointerLeave={() => setPressed(false)}
        onPointerCancel={() => setPressed(false)}
        onBlur={() => setPressed(false)}
        onClick={() => setOn((value) => !value)}
        onKeyDown={(event) => {
          if (event.key !== " " && event.key !== "Enter") return;
          // The keyboard toggles on release, like the pointer, so the thumb can squish while the key is held.
          event.preventDefault();
          if (!event.repeat) setPressed(true);
        }}
        onKeyUp={(event) => {
          if (event.key !== " " && event.key !== "Enter") return;
          event.preventDefault();
          if (!pressed) return;
          setPressed(false);
          setOn((value) => !value);
        }}
      >
        <span className="box-border block h-[24px] w-[24px] rounded-full bg-[#ffffff] [box-shadow:0_1px_2px_rgba(0,0,0,.2),0_3px_8px_rgba(0,0,0,.12)] motion-safe:[transition:width_.45s_cubic-bezier(.34,1.56,.64,1),transform_.45s_cubic-bezier(.34,1.56,.64,1)] motion-safe:group-data-[pressed=true]:[transition:width_.2s_cubic-bezier(.16,1,.3,1),transform_.2s_cubic-bezier(.16,1,.3,1)] group-aria-checked:[transform:translateX(22px)] motion-safe:group-data-[pressed=true]:w-[30px] motion-safe:group-aria-checked:group-data-[pressed=true]:[transform:translateX(16px)]" />
      </button>
    </div>
  );
}
