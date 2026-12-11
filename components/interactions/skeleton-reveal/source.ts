export const componentCode = `"use client";

import "./styles.css";

import { useEffect, useState } from "react";

const LOAD_MS = 1400;

const STATS = [
  ["128", "Projects"],
  ["4.9k", "Followers"],
  ["312", "Following"],
];

export function SkeletonReveal() {
  const [loaded, setLoaded] = useState(false);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoaded(true), LOAD_MS);
    return () => window.clearTimeout(timer);
  }, [cycle]);

  return (
    <div className="skeleton-reveal">
      <div className="skeleton-reveal__card" data-state={loaded ? "loaded" : "loading"} aria-busy={!loaded}>
        <div className="skeleton-reveal__row">
          <div className="skeleton-reveal__content skeleton-reveal__profile">
            <span className="skeleton-reveal__avatar" aria-hidden="true">
              MO
            </span>
            <span className="skeleton-reveal__lines">
              <span className="skeleton-reveal__name">Maya Okafor</span>
              <span className="skeleton-reveal__role">Product designer</span>
            </span>
          </div>
          <div className="skeleton-reveal__ghost skeleton-reveal__profile" aria-hidden="true">
            <span className="skeleton-reveal__bone skeleton-reveal__bone--avatar" />
            <span className="skeleton-reveal__lines">
              <span className="skeleton-reveal__name">
                <span className="skeleton-reveal__bone skeleton-reveal__bone--name" />
              </span>
              <span className="skeleton-reveal__role">
                <span className="skeleton-reveal__bone skeleton-reveal__bone--role" />
              </span>
            </span>
          </div>
        </div>
        <div className="skeleton-reveal__row">
          <div className="skeleton-reveal__content skeleton-reveal__stats">
            {STATS.map(([value, label]) => (
              <span key={label} className="skeleton-reveal__stat">
                <span className="skeleton-reveal__value">{value}</span>
                <span className="skeleton-reveal__caption">{label}</span>
              </span>
            ))}
          </div>
          <div className="skeleton-reveal__ghost skeleton-reveal__stats" aria-hidden="true">
            {STATS.map(([, label]) => (
              <span key={label} className="skeleton-reveal__stat">
                <span className="skeleton-reveal__value">
                  <span className="skeleton-reveal__bone skeleton-reveal__bone--value" />
                </span>
                <span className="skeleton-reveal__caption">
                  <span className="skeleton-reveal__bone skeleton-reveal__bone--caption" />
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
      <button
        type="button"
        className="skeleton-reveal__reload"
        data-loading={!loaded}
        onClick={() => {
          setLoaded(false);
          setCycle((count) => count + 1);
        }}
      >
        <svg
          className="skeleton-reveal__reload-icon"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9" />
          <path d="M13.5 2.5v3h-3" />
        </svg>
        Reload
      </button>
    </div>
  );
}

/* styles.css */
.skeleton-reveal,
.skeleton-reveal * {
  box-sizing: border-box;
}

.skeleton-reveal {
  display: grid;
  justify-items: center;
  gap: 12px;
  font-family: inherit;
}

.skeleton-reveal__card {
  width: 280px;
  max-width: 100%;
  border-radius: 16px;
  background: light-dark(#ffffff, #121418);
  box-shadow:
    inset 0 0 0 1px light-dark(#dfe3ea, #2b2f36),
    0 10px 24px light-dark(rgba(246, 247, 249, .35), rgba(0, 0, 0, .35));
  padding: 16px;
  color: light-dark(#14181e, #f2f4f6);
}

.skeleton-reveal__row {
  display: grid;
}

.skeleton-reveal__row + .skeleton-reveal__row {
  margin-top: 14px;
  border-top: 1px solid light-dark(#eceff3, #22262c);
  padding-top: 14px;
}

.skeleton-reveal__content,
.skeleton-reveal__ghost {
  grid-area: 1 / 1;
}

.skeleton-reveal__content {
  visibility: hidden;
  opacity: 0;
  transform: translateY(4px);
  filter: blur(3px);
  transition:
    opacity .2s ease,
    transform .2s ease,
    filter .2s ease,
    visibility .2s;
}

.skeleton-reveal__ghost {
  transition: opacity .2s ease, visibility .2s;
}

.skeleton-reveal__card[data-state="loaded"] .skeleton-reveal__content {
  visibility: visible;
  opacity: 1;
  transform: none;
  filter: none;
  transition:
    opacity .45s ease,
    transform .55s cubic-bezier(.16, 1, .3, 1),
    filter .45s ease,
    visibility 0s;
}

.skeleton-reveal__card[data-state="loaded"] .skeleton-reveal__ghost {
  visibility: hidden;
  opacity: 0;
  transition: opacity .3s ease, visibility .3s;
}

.skeleton-reveal__card[data-state="loaded"] .skeleton-reveal__row + .skeleton-reveal__row > * {
  transition-delay: 90ms;
}

.skeleton-reveal__profile {
  display: flex;
  align-items: center;
  gap: 12px;
}

.skeleton-reveal__avatar {
  display: grid;
  width: 40px;
  height: 40px;
  flex: none;
  place-items: center;
  border-radius: 999px;
  background: linear-gradient(135deg, #fdba74, #f97316);
  color: #ffffff;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: .02em;
}

.skeleton-reveal__lines {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 2px;
}

.skeleton-reveal__name,
.skeleton-reveal__role,
.skeleton-reveal__value,
.skeleton-reveal__caption {
  display: flex;
  align-items: center;
  white-space: nowrap;
}

.skeleton-reveal__name {
  height: 20px;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -.01em;
}

.skeleton-reveal__role {
  height: 18px;
  color: light-dark(#5b6472, #9aa3ae);
  font-size: 13px;
}

.skeleton-reveal__stats {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.skeleton-reveal__stat {
  display: grid;
  gap: 2px;
}

.skeleton-reveal__value {
  height: 20px;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -.01em;
  font-variant-numeric: tabular-nums;
}

.skeleton-reveal__caption {
  height: 16px;
  color: light-dark(#5b6472, #9aa3ae);
  font-size: 12px;
}

.skeleton-reveal__bone {
  display: block;
  flex: none;
  border-radius: 999px;
  background-color: light-dark(#eceff3, #1d2127);
  background-image: linear-gradient(
    90deg,
    transparent 30%,
    light-dark(rgba(255, 255, 255, .9), rgba(255, 255, 255, .07)) 50%,
    transparent 70%
  );
  background-position: 150% 0;
  background-repeat: no-repeat;
  background-size: 200% 100%;
  animation: skeleton-reveal-shimmer 1.4s ease-in-out infinite;
}

.skeleton-reveal__bone--avatar {
  width: 40px;
  height: 40px;
}

.skeleton-reveal__bone--name {
  width: 104px;
  height: 12px;
}

.skeleton-reveal__bone--role {
  width: 128px;
  height: 10px;
}

.skeleton-reveal__bone--value {
  width: 34px;
  height: 12px;
}

.skeleton-reveal__bone--caption {
  width: 52px;
  height: 8px;
}

.skeleton-reveal__reload {
  appearance: none;
  display: inline-flex;
  height: 30px;
  align-items: center;
  gap: 6px;
  margin: 0;
  border: 0;
  border-radius: 999px;
  background: light-dark(#ffffff, #121418);
  box-shadow: inset 0 0 0 1px light-dark(#dfe3ea, #2b2f36);
  padding: 0 12px 0 10px;
  color: light-dark(#5b6472, #9aa3ae);
  font-family: inherit;
  font-size: 13px;
  font-weight: 500;
  line-height: 1;
  cursor: pointer;
  touch-action: manipulation;
  transition: color .2s ease, background-color .2s ease, transform .2s cubic-bezier(.16, 1, .3, 1);
}

.skeleton-reveal__reload:active {
  transform: scale(.96);
}

.skeleton-reveal__reload:focus-visible {
  outline: 2px solid #f97316;
  outline-offset: 3px;
}

.skeleton-reveal__reload-icon {
  display: block;
  width: 14px;
  height: 14px;
}

.skeleton-reveal__reload[data-loading="true"] .skeleton-reveal__reload-icon {
  animation: skeleton-reveal-spin .9s linear infinite;
}

@keyframes skeleton-reveal-shimmer {
  to {
    background-position: -50% 0;
  }
}

@keyframes skeleton-reveal-spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .skeleton-reveal__bone,
  .skeleton-reveal__reload[data-loading="true"] .skeleton-reveal__reload-icon {
    animation: none;
  }

  .skeleton-reveal__content,
  .skeleton-reveal__card[data-state="loaded"] .skeleton-reveal__content {
    transform: none;
    filter: none;
  }

  .skeleton-reveal__reload,
  .skeleton-reveal__reload:active {
    transform: none;
  }
}`;

export const tailwindCode = `"use client";

import { useEffect, useState } from "react";

const LOAD_MS = 1400;

const STATS = [
  ["128", "Projects"],
  ["4.9k", "Followers"],
  ["312", "Following"],
];

const keyframes = \`
@keyframes skeleton-reveal-shimmer { to { background-position: -50% 0; } }
@keyframes skeleton-reveal-spin { to { transform: rotate(360deg); } }\`;

const content =
  "[grid-area:1/1] invisible opacity-0 [filter:blur(3px)] [transform:translateY(4px)] [transition:opacity_.2s_ease,transform_.2s_ease,filter_.2s_ease,visibility_.2s] group-data-[state=loaded]/card:visible group-data-[state=loaded]/card:opacity-100 group-data-[state=loaded]/card:[filter:none] group-data-[state=loaded]/card:[transform:none] motion-reduce:[filter:none] motion-reduce:[transform:none]";
const contentFirst = \`\${content} group-data-[state=loaded]/card:[transition:opacity_.45s_ease,transform_.55s_cubic-bezier(.16,1,.3,1),filter_.45s_ease,visibility_0s]\`;
const contentSecond = \`\${content} group-data-[state=loaded]/card:[transition:opacity_.45s_ease_90ms,transform_.55s_cubic-bezier(.16,1,.3,1)_90ms,filter_.45s_ease_90ms,visibility_0s_90ms]\`;

const ghost =
  "[grid-area:1/1] [transition:opacity_.2s_ease,visibility_.2s] group-data-[state=loaded]/card:invisible group-data-[state=loaded]/card:opacity-0";
const ghostFirst = \`\${ghost} group-data-[state=loaded]/card:[transition:opacity_.3s_ease,visibility_.3s]\`;
const ghostSecond = \`\${ghost} group-data-[state=loaded]/card:[transition:opacity_.3s_ease_90ms,visibility_.3s_90ms]\`;

const bone =
  "block shrink-0 rounded-full bg-no-repeat [background-color:light-dark(#eceff3,#1d2127)] [background-image:linear-gradient(90deg,transparent_30%,light-dark(rgba(255,255,255,.9),rgba(255,255,255,.07))_50%,transparent_70%)] [background-position:150%_0] [background-size:200%_100%] [animation:skeleton-reveal-shimmer_1.4s_ease-in-out_infinite] motion-reduce:[animation:none]";

const name = "flex h-[20px] items-center whitespace-nowrap text-[15px] font-semibold tracking-[-.01em]";
const role = "flex h-[18px] items-center whitespace-nowrap text-[13px] text-[light-dark(#5b6472,#9aa3ae)]";
const value = "flex h-[20px] items-center whitespace-nowrap text-[15px] font-semibold tracking-[-.01em] tabular-nums";
const caption = "flex h-[16px] items-center whitespace-nowrap text-[12px] text-[light-dark(#5b6472,#9aa3ae)]";

export function SkeletonReveal() {
  const [loaded, setLoaded] = useState(false);
  const [cycle, setCycle] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => setLoaded(true), LOAD_MS);
    return () => window.clearTimeout(timer);
  }, [cycle]);

  return (
    <div className="grid justify-items-center gap-[12px] [font-family:inherit]">
      <style>{keyframes}</style>
      <div
        className="group/card w-[280px] max-w-full rounded-[16px] bg-[light-dark(#ffffff,#121418)] p-[16px] text-[light-dark(#14181e,#f2f4f6)] [box-shadow:inset_0_0_0_1px_light-dark(#dfe3ea,#2b2f36),0_10px_24px_light-dark(rgba(246,247,249,.35),rgba(0,0,0,.35))]"
        data-state={loaded ? "loaded" : "loading"}
        aria-busy={!loaded}
      >
        <div className="grid">
          <div className={\`\${contentFirst} flex items-center gap-[12px]\`}>
            <span
              className="grid size-[40px] shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,#fdba74,#f97316)] text-[14px] font-semibold tracking-[.02em] text-white"
              aria-hidden="true"
            >
              MO
            </span>
            <span className="flex min-w-0 flex-col gap-[2px]">
              <span className={name}>Maya Okafor</span>
              <span className={role}>Product designer</span>
            </span>
          </div>
          <div className={\`\${ghostFirst} flex items-center gap-[12px]\`} aria-hidden="true">
            <span className={\`\${bone} size-[40px]\`} />
            <span className="flex min-w-0 flex-col gap-[2px]">
              <span className={name}>
                <span className={\`\${bone} h-[12px] w-[104px]\`} />
              </span>
              <span className={role}>
                <span className={\`\${bone} h-[10px] w-[128px]\`} />
              </span>
            </span>
          </div>
        </div>
        <div className="mt-[14px] grid border-t border-solid border-[light-dark(#eceff3,#22262c)] pt-[14px]">
          <div className={\`\${contentSecond} grid grid-cols-3 gap-[8px]\`}>
            {STATS.map(([amount, label]) => (
              <span key={label} className="grid gap-[2px]">
                <span className={value}>{amount}</span>
                <span className={caption}>{label}</span>
              </span>
            ))}
          </div>
          <div className={\`\${ghostSecond} grid grid-cols-3 gap-[8px]\`} aria-hidden="true">
            {STATS.map(([, label]) => (
              <span key={label} className="grid gap-[2px]">
                <span className={value}>
                  <span className={\`\${bone} h-[12px] w-[34px]\`} />
                </span>
                <span className={caption}>
                  <span className={\`\${bone} h-[8px] w-[52px]\`} />
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
      <button
        type="button"
        className="group/reload m-0 inline-flex h-[30px] cursor-pointer touch-manipulation appearance-none items-center gap-[6px] rounded-full border-0 bg-[light-dark(#ffffff,#121418)] py-0 pl-[10px] pr-[12px] [font-family:inherit] text-[13px] font-medium leading-none text-[light-dark(#5b6472,#9aa3ae)] [box-shadow:inset_0_0_0_1px_light-dark(#dfe3ea,#2b2f36)] [transition:color_.2s_ease,background-color_.2s_ease,transform_.2s_cubic-bezier(.16,1,.3,1)] active:[transform:scale(.96)] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[#f97316] motion-reduce:active:[transform:none]"
        data-loading={!loaded}
        onClick={() => {
          setLoaded(false);
          setCycle((count) => count + 1);
        }}
      >
        <svg
          className="block size-[14px] motion-safe:group-data-[loading=true]/reload:[animation:skeleton-reveal-spin_.9s_linear_infinite]"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M13.5 8a5.5 5.5 0 1 1-1.6-3.9" />
          <path d="M13.5 2.5v3h-3" />
        </svg>
        Reload
      </button>
    </div>
  );
}`;
