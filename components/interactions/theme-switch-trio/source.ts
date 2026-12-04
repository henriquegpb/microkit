export const componentCode = `"use client";

import "./styles.css";

import { Flame, Moon, Sun } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Ref } from "react";
import { createPortal, flushSync } from "react-dom";

type Theme = "light" | "dark";

const listeners = new Set<() => void>();

function readTheme(): Theme {
  const root = document.documentElement;
  if (root.dataset.theme === "light" || root.dataset.theme === "dark") return root.dataset.theme;
  if (root.classList.contains("dark")) return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Any other switch on the page can change the theme too, so the root is watched rather than trusted.
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    observer.disconnect();
    media.removeEventListener("change", listener);
  };
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
  // Notified synchronously, so flushSync paints the new icons into the view transition's new snapshot.
  for (const listener of listeners) listener();
}

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let switchCount = 0;

function switchTheme(next: Theme, clipPath: string[], duration: number, easing: string) {
  const root = document.documentElement;
  if (typeof document.startViewTransition !== "function" || reducedMotion()) {
    applyTheme(next);
    return;
  }

  const id = String(++switchCount);
  root.dataset.themeSwitch = id;
  const transition = document.startViewTransition(() => flushSync(() => applyTheme(next)));
  transition.ready
    .then(() => {
      root.animate({ clipPath }, { duration, easing, pseudoElement: "::view-transition-new(root)" });
    })
    .catch(() => {});
  transition.finished
    .catch(() => {})
    .finally(() => {
      if (root.dataset.themeSwitch === id) delete root.dataset.themeSwitch;
    });
}

// The light theme sweeps in from the bottom right corner, the dark one from the top left.
const wipes: Record<Theme, string[]> = {
  light: ["polygon(171% 50%, 50% 171%, 50% 171%, 171% 50%)", "polygon(171% 50%, 50% 171%, -50% 71%, 50% -71%)"],
  dark: ["polygon(50% -71%, -50% 71%, -50% 71%, 50% -71%)", "polygon(50% -71%, -50% 71%, 50% 171%, 171% 50%)"],
};

function circleFrom(element: HTMLElement) {
  const rect = element.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  return [\`circle(0px at \${x}px \${y}px)\`, \`circle(\${radius}px at \${x}px \${y}px)\`];
}

function nextOf(theme: Theme): Theme {
  return theme === "dark" ? "light" : "dark";
}

function MatchShape({ flameRef, lit }: { flameRef?: Ref<SVGGElement>; lit?: boolean }) {
  return (
    <>
      <rect x="-1.4" y="-24" width="2.8" height="24" rx="1.2" fill="#e8c38f" />
      <ellipse cx="0" cy="-26" rx="3" ry="3.8" fill="#b91c1c" />
      <g className="theme-switch-flame" data-lit={lit || undefined} ref={flameRef}>
        <ellipse cx="0" cy="-34" rx="4.5" ry="7.5" fill="#f97316" />
        <ellipse cx="0" cy="-32.5" rx="2.3" ry="4.2" fill="#fde047" />
      </g>
    </>
  );
}

const flicker: Keyframe[] = [
  { transform: "scale(1, 1)" },
  { transform: "scale(.86, 1.12)" },
  { transform: "scale(1.06, .92)" },
  { transform: "scale(1, 1)" },
];

function MatchScene({ target, onLand }: { target: HTMLElement; onLand: (button: HTMLElement) => void }) {
  const figureRef = useRef<HTMLDivElement>(null);
  const armRef = useRef<SVGGElement>(null);
  const handMatchRef = useRef<SVGGElement>(null);
  const handFlameRef = useRef<SVGGElement>(null);
  const flyingRef = useRef<HTMLDivElement>(null);
  const flyingFlameRef = useRef<SVGGElement>(null);
  const onLandRef = useRef(onLand);

  useEffect(() => {
    onLandRef.current = onLand;
  });

  useEffect(() => {
    const figure = figureRef.current;
    const arm = armRef.current;
    const handMatch = handMatchRef.current;
    const handFlame = handFlameRef.current;
    const flying = flyingRef.current;
    const flyingFlame = flyingFlameRef.current;
    if (!figure || !arm || !handMatch || !handFlame || !flying || !flyingFlame) return;

    const running: Animation[] = [];
    const play = (element: Element, keyframes: Keyframe[], options: KeyframeAnimationOptions) => {
      const animation = element.animate(keyframes, options);
      running.push(animation);
      return animation.finished;
    };

    const run = async () => {
      // He pops up from the bottom edge, waist deep, and wobbles to a stop.
      await play(
        figure,
        [
          { transform: "translateY(105%) rotate(0deg)", easing: "cubic-bezier(.3, 0, .2, 1)" },
          { transform: "translateY(-3%) rotate(-5deg)", offset: 0.55, easing: "ease-in-out" },
          { transform: "translateY(1.5%) rotate(3deg)", offset: 0.8, easing: "ease-in-out" },
          { transform: "translateY(0) rotate(0deg)" },
        ],
        { duration: 620, fill: "forwards" },
      );

      // A flick of the wrist strikes the match.
      await play(
        arm,
        [{ transform: "rotate(0deg)" }, { transform: "rotate(18deg)" }, { transform: "rotate(-6deg)" }, { transform: "rotate(0deg)" }],
        { duration: 260, easing: "ease-in-out" },
      );
      await play(handFlame, [{ transform: "scale(0)" }, { transform: "scale(1.3)", offset: 0.6 }, { transform: "scale(1)" }], {
        duration: 240,
        easing: "ease-out",
        fill: "forwards",
      });
      play(handFlame, flicker, { duration: 260, iterations: Infinity });

      // Wind up behind his head, then throw overhand.
      await play(arm, [{ transform: "rotate(0deg)" }, { transform: "rotate(-70deg)" }], {
        duration: 280,
        delay: 160,
        easing: "cubic-bezier(.4, 0, .2, 1)",
        fill: "forwards",
      });
      play(figure, [{ transform: "rotate(0deg)" }, { transform: "rotate(6deg)" }, { transform: "rotate(0deg)" }], {
        duration: 380,
        easing: "ease-out",
        composite: "add",
      });
      await play(arm, [{ transform: "rotate(-70deg)" }, { transform: "rotate(55deg)" }], {
        duration: 150,
        easing: "cubic-bezier(.5, 0, .9, .6)",
        fill: "forwards",
      });

      // The match leaves the hand and arcs onto the button.
      const hand = handMatch.getBoundingClientRect();
      const end = target.getBoundingClientRect();
      const sx = hand.left + hand.width / 2;
      const sy = hand.top + hand.height / 2;
      const ex = end.left + end.width / 2;
      const ey = end.top + end.height / 2;
      const distance = Math.hypot(ex - sx, ey - sy);
      // Thrown upward, the arc has to peak above the button so the match comes down onto it.
      const arc = Math.max(Math.min(140, Math.max(60, distance * 0.25)), (sy - ey) * 0.4);
      const steps = 24;
      const path: Keyframe[] = Array.from({ length: steps + 1 }, (_, index) => {
        const t = index / steps;
        const x = sx + (ex - sx) * t;
        const y = sy + (ey - sy) * t - arc * 4 * t * (1 - t);
        return { transform: \`translate(\${x}px, \${y}px) translate(-50%, -50%) rotate(\${90 + 720 * t}deg)\`, opacity: 1 };
      });

      handMatch.style.opacity = "0";
      play(flyingFlame, flicker, { duration: 260, iterations: Infinity });
      const flight = flying.animate(path, { duration: Math.min(900, Math.max(650, distance * 0.9)), fill: "forwards" });
      running.push(flight);

      // He hops and drops back down while the match is still in the air.
      play(
        figure,
        [
          { transform: "translateY(0)", easing: "ease-out" },
          { transform: "translateY(-8px)", offset: 0.3, easing: "cubic-bezier(.5, 0, .75, 0)" },
          { transform: "translateY(105%)" },
        ],
        { duration: 420, delay: 200, fill: "forwards" },
      );

      await flight.finished;
      // Taken off the page before the old snapshot is captured, so the match is not frozen into it.
      flight.cancel();
      onLandRef.current(target);
    };

    run().catch(() => {});
    return () => {
      for (const animation of running) animation.cancel();
    };
  }, [target]);

  return createPortal(
    <>
      <div className="theme-switch-man" ref={figureRef} aria-hidden="true">
        <svg viewBox="0 0 96 150" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="48" y1="190" x2="48" y2="98" />
          <line x1="48" y1="98" x2="48" y2="87" />
          <circle cx="48" cy="74" r="13" />
          <circle cx="43" cy="70" r="1.6" fill="currentColor" stroke="none" />
          <circle cx="53" cy="70" r="1.6" fill="currentColor" stroke="none" />
          <path d="M43.5 79 Q48 82.5 52.5 79" strokeWidth="2.2" />
          <polyline points="48,98 30,112 22,134" />
          <g className="theme-switch-man__arm" ref={armRef}>
            <polyline points="48,98 66,84 72,60" />
            <g transform="translate(72 60) rotate(20)" ref={handMatchRef} stroke="none">
              <MatchShape flameRef={handFlameRef} />
            </g>
          </g>
        </svg>
      </div>
      <div className="theme-switch-match" ref={flyingRef} aria-hidden="true">
        <svg viewBox="-8 -44 16 48">
          <MatchShape flameRef={flyingFlameRef} lit />
        </svg>
      </div>
    </>,
    document.body,
  );
}

function ThemeIcon() {
  return (
    <span className="theme-switch__icon">
      <Sun data-icon="sun" size={16} strokeWidth={2} aria-hidden="true" />
      <Moon data-icon="moon" size={16} strokeWidth={2} aria-hidden="true" />
    </span>
  );
}

export function ThemeSwitchTrio() {
  const theme = useSyncExternalStore(subscribe, readTheme, () => "dark" as Theme);
  const next = nextOf(theme);
  const [target, setTarget] = useState<HTMLElement | null>(null);

  const throwMatch = (button: HTMLElement) => {
    if (target) return;
    if (reducedMotion()) {
      applyTheme(next);
      return;
    }
    setTarget(button);
  };

  const land = (button: HTMLElement) => {
    switchTheme(nextOf(readTheme()), circleFrom(button), 650, "cubic-bezier(.65, 0, .35, 1)");
    setTarget(null);
  };

  return (
    <div className="theme-switch-trio">
      <button
        type="button"
        className="theme-switch"
        data-next={next}
        aria-label={\`Wipe to \${next} theme\`}
        onClick={() => switchTheme(next, wipes[next], 700, "cubic-bezier(.4, 0, .2, 1)")}
      >
        <ThemeIcon />
        Wipe
      </button>
      <button
        type="button"
        className="theme-switch"
        data-next={next}
        aria-label={\`Circle to \${next} theme\`}
        onClick={(event) => switchTheme(next, circleFrom(event.currentTarget), 650, "cubic-bezier(.4, 0, .2, 1)")}
      >
        <ThemeIcon />
        Circle
      </button>
      <button
        type="button"
        className="theme-switch"
        data-next={next}
        aria-label={\`Creative switch to \${next} theme\`}
        onClick={(event) => throwMatch(event.currentTarget)}
      >
        <span className="theme-switch__icon">
          <Flame className="theme-switch__flame" size={16} strokeWidth={2} aria-hidden="true" />
        </span>
        Creative
      </button>
      {target && <MatchScene target={target} onLand={land} />}
    </div>
  );
}

/* styles.css */
.theme-switch-trio {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
}

.theme-switch {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 36px;
  margin: 0;
  border: 1px solid light-dark(#dfe3ea, #2b2f36);
  border-radius: 999px;
  background: light-dark(#ffffff, #121418);
  padding: 0 14px 0 11px;
  color: light-dark(#14181e, #f2f4f6);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color .2s ease, transform .2s cubic-bezier(.16, 1, .3, 1);
}

.theme-switch:hover {
  background: light-dark(#f0f2f5, #1b1e23);
}

.theme-switch:active {
  transform: scale(.96);
}

.theme-switch:focus-visible {
  outline: 2px solid #f97316;
  outline-offset: 3px;
}

.theme-switch__icon {
  display: grid;
  width: 16px;
  height: 16px;
}

.theme-switch__icon > svg {
  grid-area: 1 / 1;
  transition: opacity .3s ease, transform .45s cubic-bezier(.16, 1, .3, 1);
}

.theme-switch[data-next="dark"] [data-icon="sun"] {
  opacity: 0;
  transform: rotate(-90deg) scale(.5);
}

.theme-switch[data-next="light"] [data-icon="moon"] {
  opacity: 0;
  transform: rotate(90deg) scale(.5);
}

.theme-switch__flame {
  transition: color .2s ease;
}

.theme-switch:hover .theme-switch__flame {
  color: #f97316;
}

.theme-switch-man {
  position: fixed;
  bottom: 0;
  left: clamp(16px, 6vw, 72px);
  z-index: 1000;
  width: 120px;
  height: 188px;
  color: light-dark(#14181e, #f2f4f6);
  transform: translateY(105%);
  transform-origin: 50% 100%;
  pointer-events: none;
}

.theme-switch-man svg,
.theme-switch-match svg {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}

.theme-switch-man__arm {
  transform-box: view-box;
  transform-origin: 48px 98px;
}

.theme-switch-flame {
  transform-box: fill-box;
  transform-origin: 50% 100%;
  transform: scale(0);
}

.theme-switch-flame[data-lit] {
  transform: scale(1);
}

.theme-switch-match {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 1000;
  width: 16px;
  height: 48px;
  opacity: 0;
  pointer-events: none;
}

:root[data-theme-switch]::view-transition-old(root),
:root[data-theme-switch]::view-transition-new(root) {
  animation: none;
  mix-blend-mode: normal;
}

@media (prefers-reduced-motion: reduce) {
  .theme-switch,
  .theme-switch__icon > svg,
  .theme-switch__flame {
    transition: none;
  }
}`;

export const tailwindCode = `"use client";

import { Flame, Moon, Sun } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Ref } from "react";
import { createPortal, flushSync } from "react-dom";

type Theme = "light" | "dark";

const listeners = new Set<() => void>();

function readTheme(): Theme {
  const root = document.documentElement;
  if (root.dataset.theme === "light" || root.dataset.theme === "dark") return root.dataset.theme;
  if (root.classList.contains("dark")) return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Any other switch on the page can change the theme too, so the root is watched rather than trusted.
  const observer = new MutationObserver(listener);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  media.addEventListener("change", listener);
  return () => {
    listeners.delete(listener);
    observer.disconnect();
    media.removeEventListener("change", listener);
  };
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
  // Notified synchronously, so flushSync paints the new icons into the view transition's new snapshot.
  for (const listener of listeners) listener();
}

const viewTransitionCss = \`
:root[data-theme-switch]::view-transition-old(root),
:root[data-theme-switch]::view-transition-new(root) {
  animation: none;
  mix-blend-mode: normal;
}\`;

const buttonClass =
  "inline-flex h-[36px] cursor-pointer items-center gap-[7px] whitespace-nowrap rounded-full border border-[light-dark(#dfe3ea,#2b2f36)] bg-[light-dark(#ffffff,#121418)] py-0 pr-[14px] pl-[11px] [font-family:inherit] text-[13px] font-medium leading-none text-[light-dark(#14181e,#f2f4f6)] [transition:background-color_.2s_ease,transform_.2s_cubic-bezier(.16,1,.3,1)] hover:bg-[light-dark(#f0f2f5,#1b1e23)] active:[transform:scale(.96)] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#f97316] motion-reduce:transition-none";

const iconClass = "grid size-[16px]";

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let switchCount = 0;

function switchTheme(next: Theme, clipPath: string[], duration: number, easing: string) {
  const root = document.documentElement;
  if (typeof document.startViewTransition !== "function" || reducedMotion()) {
    applyTheme(next);
    return;
  }

  const id = String(++switchCount);
  root.dataset.themeSwitch = id;
  const transition = document.startViewTransition(() => flushSync(() => applyTheme(next)));
  transition.ready
    .then(() => {
      root.animate({ clipPath }, { duration, easing, pseudoElement: "::view-transition-new(root)" });
    })
    .catch(() => {});
  transition.finished
    .catch(() => {})
    .finally(() => {
      if (root.dataset.themeSwitch === id) delete root.dataset.themeSwitch;
    });
}

// The light theme sweeps in from the bottom right corner, the dark one from the top left.
const wipes: Record<Theme, string[]> = {
  light: ["polygon(171% 50%, 50% 171%, 50% 171%, 171% 50%)", "polygon(171% 50%, 50% 171%, -50% 71%, 50% -71%)"],
  dark: ["polygon(50% -71%, -50% 71%, -50% 71%, 50% -71%)", "polygon(50% -71%, -50% 71%, 50% 171%, 171% 50%)"],
};

function circleFrom(element: HTMLElement) {
  const rect = element.getBoundingClientRect();
  const x = rect.left + rect.width / 2;
  const y = rect.top + rect.height / 2;
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  return [\`circle(0px at \${x}px \${y}px)\`, \`circle(\${radius}px at \${x}px \${y}px)\`];
}

function nextOf(theme: Theme): Theme {
  return theme === "dark" ? "light" : "dark";
}

function MatchShape({ flameRef, lit }: { flameRef?: Ref<SVGGElement>; lit?: boolean }) {
  return (
    <>
      <rect x="-1.4" y="-24" width="2.8" height="24" rx="1.2" fill="#e8c38f" />
      <ellipse cx="0" cy="-26" rx="3" ry="3.8" fill="#b91c1c" />
      <g
        className="[transform-box:fill-box] [transform-origin:50%_100%] [transform:scale(0)] data-[lit]:[transform:scale(1)]"
        data-lit={lit || undefined}
        ref={flameRef}
      >
        <ellipse cx="0" cy="-34" rx="4.5" ry="7.5" fill="#f97316" />
        <ellipse cx="0" cy="-32.5" rx="2.3" ry="4.2" fill="#fde047" />
      </g>
    </>
  );
}

const flicker: Keyframe[] = [
  { transform: "scale(1, 1)" },
  { transform: "scale(.86, 1.12)" },
  { transform: "scale(1.06, .92)" },
  { transform: "scale(1, 1)" },
];

function MatchScene({ target, onLand }: { target: HTMLElement; onLand: (button: HTMLElement) => void }) {
  const figureRef = useRef<HTMLDivElement>(null);
  const armRef = useRef<SVGGElement>(null);
  const handMatchRef = useRef<SVGGElement>(null);
  const handFlameRef = useRef<SVGGElement>(null);
  const flyingRef = useRef<HTMLDivElement>(null);
  const flyingFlameRef = useRef<SVGGElement>(null);
  const onLandRef = useRef(onLand);

  useEffect(() => {
    onLandRef.current = onLand;
  });

  useEffect(() => {
    const figure = figureRef.current;
    const arm = armRef.current;
    const handMatch = handMatchRef.current;
    const handFlame = handFlameRef.current;
    const flying = flyingRef.current;
    const flyingFlame = flyingFlameRef.current;
    if (!figure || !arm || !handMatch || !handFlame || !flying || !flyingFlame) return;

    const running: Animation[] = [];
    const play = (element: Element, keyframes: Keyframe[], options: KeyframeAnimationOptions) => {
      const animation = element.animate(keyframes, options);
      running.push(animation);
      return animation.finished;
    };

    const run = async () => {
      // He pops up from the bottom edge, waist deep, and wobbles to a stop.
      await play(
        figure,
        [
          { transform: "translateY(105%) rotate(0deg)", easing: "cubic-bezier(.3, 0, .2, 1)" },
          { transform: "translateY(-3%) rotate(-5deg)", offset: 0.55, easing: "ease-in-out" },
          { transform: "translateY(1.5%) rotate(3deg)", offset: 0.8, easing: "ease-in-out" },
          { transform: "translateY(0) rotate(0deg)" },
        ],
        { duration: 620, fill: "forwards" },
      );

      // A flick of the wrist strikes the match.
      await play(
        arm,
        [{ transform: "rotate(0deg)" }, { transform: "rotate(18deg)" }, { transform: "rotate(-6deg)" }, { transform: "rotate(0deg)" }],
        { duration: 260, easing: "ease-in-out" },
      );
      await play(handFlame, [{ transform: "scale(0)" }, { transform: "scale(1.3)", offset: 0.6 }, { transform: "scale(1)" }], {
        duration: 240,
        easing: "ease-out",
        fill: "forwards",
      });
      play(handFlame, flicker, { duration: 260, iterations: Infinity });

      // Wind up behind his head, then throw overhand.
      await play(arm, [{ transform: "rotate(0deg)" }, { transform: "rotate(-70deg)" }], {
        duration: 280,
        delay: 160,
        easing: "cubic-bezier(.4, 0, .2, 1)",
        fill: "forwards",
      });
      play(figure, [{ transform: "rotate(0deg)" }, { transform: "rotate(6deg)" }, { transform: "rotate(0deg)" }], {
        duration: 380,
        easing: "ease-out",
        composite: "add",
      });
      await play(arm, [{ transform: "rotate(-70deg)" }, { transform: "rotate(55deg)" }], {
        duration: 150,
        easing: "cubic-bezier(.5, 0, .9, .6)",
        fill: "forwards",
      });

      // The match leaves the hand and arcs onto the button.
      const hand = handMatch.getBoundingClientRect();
      const end = target.getBoundingClientRect();
      const sx = hand.left + hand.width / 2;
      const sy = hand.top + hand.height / 2;
      const ex = end.left + end.width / 2;
      const ey = end.top + end.height / 2;
      const distance = Math.hypot(ex - sx, ey - sy);
      // Thrown upward, the arc has to peak above the button so the match comes down onto it.
      const arc = Math.max(Math.min(140, Math.max(60, distance * 0.25)), (sy - ey) * 0.4);
      const steps = 24;
      const path: Keyframe[] = Array.from({ length: steps + 1 }, (_, index) => {
        const t = index / steps;
        const x = sx + (ex - sx) * t;
        const y = sy + (ey - sy) * t - arc * 4 * t * (1 - t);
        return { transform: \`translate(\${x}px, \${y}px) translate(-50%, -50%) rotate(\${90 + 720 * t}deg)\`, opacity: 1 };
      });

      handMatch.style.opacity = "0";
      play(flyingFlame, flicker, { duration: 260, iterations: Infinity });
      const flight = flying.animate(path, { duration: Math.min(900, Math.max(650, distance * 0.9)), fill: "forwards" });
      running.push(flight);

      // He hops and drops back down while the match is still in the air.
      play(
        figure,
        [
          { transform: "translateY(0)", easing: "ease-out" },
          { transform: "translateY(-8px)", offset: 0.3, easing: "cubic-bezier(.5, 0, .75, 0)" },
          { transform: "translateY(105%)" },
        ],
        { duration: 420, delay: 200, fill: "forwards" },
      );

      await flight.finished;
      // Taken off the page before the old snapshot is captured, so the match is not frozen into it.
      flight.cancel();
      onLandRef.current(target);
    };

    run().catch(() => {});
    return () => {
      for (const animation of running) animation.cancel();
    };
  }, [target]);

  return createPortal(
    <>
      <div
        className="pointer-events-none fixed bottom-0 left-[clamp(16px,6vw,72px)] z-[1000] h-[188px] w-[120px] text-[light-dark(#14181e,#f2f4f6)] [transform:translateY(105%)] [transform-origin:50%_100%]"
        ref={figureRef}
        aria-hidden="true"
      >
        <svg
          className="block size-full overflow-visible"
          viewBox="0 0 96 150"
          fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
          <line x1="48" y1="190" x2="48" y2="98" />
          <line x1="48" y1="98" x2="48" y2="87" />
          <circle cx="48" cy="74" r="13" />
          <circle cx="43" cy="70" r="1.6" fill="currentColor" stroke="none" />
          <circle cx="53" cy="70" r="1.6" fill="currentColor" stroke="none" />
          <path d="M43.5 79 Q48 82.5 52.5 79" strokeWidth="2.2" />
          <polyline points="48,98 30,112 22,134" />
          <g className="[transform-box:view-box] [transform-origin:48px_98px]" ref={armRef}>
            <polyline points="48,98 66,84 72,60" />
            <g transform="translate(72 60) rotate(20)" ref={handMatchRef} stroke="none">
              <MatchShape flameRef={handFlameRef} />
            </g>
          </g>
        </svg>
      </div>
      <div className="pointer-events-none fixed top-0 left-0 z-[1000] h-[48px] w-[16px] opacity-0" ref={flyingRef} aria-hidden="true">
        <svg className="block size-full overflow-visible" viewBox="-8 -44 16 48">
          <MatchShape flameRef={flyingFlameRef} lit />
        </svg>
      </div>
    </>,
    document.body,
  );
}

function ThemeIcon() {
  return (
    <span className={iconClass}>
      <Sun
        className="[grid-area:1/1] [transition:opacity_.3s_ease,transform_.45s_cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none group-data-[next=dark]:opacity-0 group-data-[next=dark]:[transform:rotate(-90deg)_scale(.5)]"
        size={16}
        strokeWidth={2}
        aria-hidden="true"
      />
      <Moon
        className="[grid-area:1/1] [transition:opacity_.3s_ease,transform_.45s_cubic-bezier(.16,1,.3,1)] motion-reduce:transition-none group-data-[next=light]:opacity-0 group-data-[next=light]:[transform:rotate(90deg)_scale(.5)]"
        size={16}
        strokeWidth={2}
        aria-hidden="true"
      />
    </span>
  );
}

export function ThemeSwitchTrio() {
  const theme = useSyncExternalStore(subscribe, readTheme, () => "dark" as Theme);
  const next = nextOf(theme);
  const [target, setTarget] = useState<HTMLElement | null>(null);

  const throwMatch = (button: HTMLElement) => {
    if (target) return;
    if (reducedMotion()) {
      applyTheme(next);
      return;
    }
    setTarget(button);
  };

  const land = (button: HTMLElement) => {
    switchTheme(nextOf(readTheme()), circleFrom(button), 650, "cubic-bezier(.65, 0, .35, 1)");
    setTarget(null);
  };

  return (
    <div className="flex flex-wrap justify-center gap-[8px]">
      <style>{viewTransitionCss}</style>
      <button
        type="button"
        className={\`group \${buttonClass}\`}
        data-next={next}
        aria-label={\`Wipe to \${next} theme\`}
        onClick={() => switchTheme(next, wipes[next], 700, "cubic-bezier(.4, 0, .2, 1)")}
      >
        <ThemeIcon />
        Wipe
      </button>
      <button
        type="button"
        className={\`group \${buttonClass}\`}
        data-next={next}
        aria-label={\`Circle to \${next} theme\`}
        onClick={(event) => switchTheme(next, circleFrom(event.currentTarget), 650, "cubic-bezier(.4, 0, .2, 1)")}
      >
        <ThemeIcon />
        Circle
      </button>
      <button
        type="button"
        className={\`group \${buttonClass}\`}
        data-next={next}
        aria-label={\`Creative switch to \${next} theme\`}
        onClick={(event) => throwMatch(event.currentTarget)}
      >
        <span className={iconClass}>
          <Flame
            className="[transition:color_.2s_ease] group-hover:text-[#f97316] motion-reduce:transition-none"
            size={16}
            strokeWidth={2}
            aria-hidden="true"
          />
        </span>
        Creative
      </button>
      {target && <MatchScene target={target} onLand={land} />}
    </div>
  );
}`;
