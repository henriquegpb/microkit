"use client";

import "./styles.css";

import { useId, useState } from "react";

export function SquishToggleSwitch() {
  const id = useId();
  const [on, setOn] = useState(false);
  const [pressed, setPressed] = useState(false);

  return (
    <div className="squish-toggle">
      <label className="squish-toggle__label" htmlFor={id}>
        Email notifications
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={on}
        className="squish-toggle__switch"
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
        <span className="squish-toggle__thumb" />
      </button>
    </div>
  );
}
