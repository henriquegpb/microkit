export const componentCode = `"use client";

import "./styles.css";

import { Check, Copy } from "lucide";
import { MorphIcon } from "morphicons/react";
import { useEffect, useState } from "react";

const COMMAND = "npm i microkit";
const RESET_MS = 1600;

export function CopyConfirmButton() {
  const [copied, setCopied] = useState(false);
  // Counts confirmed copies: a new count restarts the reset timer and replays the check.
  const [copies, setCopies] = useState(0);

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), RESET_MS);
    return () => window.clearTimeout(timeout);
  }, [copied, copies]);

  const copy = () => {
    navigator.clipboard?.writeText(COMMAND).then(
      () => {
        setCopied(true);
        setCopies((count) => count + 1);
      },
      () => {},
    );
  };

  return (
    <div className="copy-confirm" data-copied={copied}>
      <code className="copy-confirm__command">
        <span className="copy-confirm__prompt" aria-hidden="true">
          $
        </span>
        {COMMAND}
      </code>
      <button type="button" className="copy-confirm__button" aria-label="Copy command" onClick={copy}>
        <span className="copy-confirm__glyph" data-bump={copied ? (copies % 2 ? "a" : "b") : undefined}>
          <MorphIcon icon={copied ? Check : Copy} size={15} strokeWidth={2.2} spring="snappy" reducedMotion="user" />
        </span>
        <span className="copy-confirm__label" aria-hidden="true">
          <span className="copy-confirm__text" data-active={!copied}>
            Copy
          </span>
          <span className="copy-confirm__text" data-active={copied}>
            Copied
          </span>
        </span>
      </button>
      <span className="copy-confirm__status" role="status" aria-live="polite">
        {copied ? "Copied" : ""}
      </span>
    </div>
  );
}

/* styles.css */
.copy-confirm,
.copy-confirm * {
  box-sizing: border-box;
}

.copy-confirm {
  position: relative;
  display: inline-flex;
  height: 48px;
  align-items: center;
  gap: 14px;
  border-radius: 999px;
  background: light-dark(#ffffff, #121418);
  box-shadow:
    inset 0 0 0 1px light-dark(#dfe3ea, #2b2f36),
    0 10px 24px light-dark(rgba(246, 247, 249, .35), rgba(0, 0, 0, .35));
  padding: 0 6px 0 18px;
  color: light-dark(#14181e, #f2f4f6);
  font-family: inherit;
}

.copy-confirm__command {
  display: inline-flex;
  gap: 8px;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 14px;
  line-height: 1;
  white-space: nowrap;
}

.copy-confirm__prompt {
  color: light-dark(#5b6472, #9aa3ae);
}

.copy-confirm__button {
  appearance: none;
  display: inline-flex;
  height: 36px;
  align-items: center;
  gap: 7px;
  border: 0;
  border-radius: 999px;
  background: light-dark(#f0f2f5, #1b1e23);
  padding: 0 14px 0 12px;
  color: inherit;
  font-family: inherit;
  font-size: 14px;
  font-weight: 500;
  line-height: 1;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
  transition:
    background-color .3s cubic-bezier(.16, 1, .3, 1),
    color .3s cubic-bezier(.16, 1, .3, 1),
    transform .2s cubic-bezier(.16, 1, .3, 1);
}

@media (hover: hover) {
  .copy-confirm[data-copied="false"] .copy-confirm__button:hover {
    background: light-dark(#e6e9ee, #23272d);
  }
}

.copy-confirm__button:active {
  transform: scale(.95);
}

.copy-confirm[data-copied="true"] .copy-confirm__button {
  background: #f97316;
  color: #ffffff;
}

.copy-confirm__button:focus-visible {
  outline: 2px solid #f97316;
  outline-offset: 3px;
}

.copy-confirm__glyph {
  display: grid;
  flex: none;
}

.copy-confirm__glyph[data-bump="a"] {
  animation: copy-confirm-bump-a .45s cubic-bezier(.16, 1, .3, 1);
}

.copy-confirm__glyph[data-bump="b"] {
  animation: copy-confirm-bump-b .45s cubic-bezier(.16, 1, .3, 1);
}

.copy-confirm__label {
  display: grid;
  overflow: hidden;
  margin-block: -3px;
  padding-block: 3px;
}

.copy-confirm__text {
  grid-area: 1 / 1;
  justify-self: start;
  white-space: nowrap;
  transition: opacity .25s ease, transform .4s cubic-bezier(.16, 1, .3, 1);
}

.copy-confirm__text[data-active="false"] {
  opacity: 0;
}

.copy-confirm__text:first-child[data-active="false"] {
  transform: translateY(-110%);
}

.copy-confirm__text:last-child[data-active="false"] {
  transform: translateY(110%);
}

.copy-confirm__status {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

/* Two identical keyframes, so a repeat copy restarts the bump by switching names. */
@keyframes copy-confirm-bump-a {
  40% {
    transform: scale(1.2);
  }
}

@keyframes copy-confirm-bump-b {
  40% {
    transform: scale(1.2);
  }
}

@media (prefers-reduced-motion: reduce) {
  .copy-confirm__button:active,
  .copy-confirm__text:first-child[data-active="false"],
  .copy-confirm__text:last-child[data-active="false"] {
    transform: none;
  }

  .copy-confirm__glyph[data-bump] {
    animation: none;
  }
}`;

export const tailwindCode = `"use client";

import { Check, Copy } from "lucide";
import { MorphIcon } from "morphicons/react";
import { useEffect, useState } from "react";

const COMMAND = "npm i microkit";
const RESET_MS = 1600;

const bumpKeyframes = \`
@keyframes copy-confirm-bump-a { 40% { transform: scale(1.2); } }
@keyframes copy-confirm-bump-b { 40% { transform: scale(1.2); } }\`;

const textClass =
  "justify-self-start whitespace-nowrap [grid-area:1/1] [transition:opacity_.25s_ease,transform_.4s_cubic-bezier(.16,1,.3,1)] data-[active=false]:opacity-0";

export function CopyConfirmButton() {
  const [copied, setCopied] = useState(false);
  // Counts confirmed copies: a new count restarts the reset timer and replays the check.
  const [copies, setCopies] = useState(0);

  useEffect(() => {
    if (!copied) return;
    const timeout = window.setTimeout(() => setCopied(false), RESET_MS);
    return () => window.clearTimeout(timeout);
  }, [copied, copies]);

  const copy = () => {
    navigator.clipboard?.writeText(COMMAND).then(
      () => {
        setCopied(true);
        setCopies((count) => count + 1);
      },
      () => {},
    );
  };

  return (
    <div
      className="group relative box-border inline-flex h-[48px] items-center gap-[14px] rounded-full bg-[light-dark(#ffffff,#121418)] py-0 pr-[6px] pl-[18px] [font-family:inherit] text-[light-dark(#14181e,#f2f4f6)] [box-shadow:inset_0_0_0_1px_light-dark(#dfe3ea,#2b2f36),0_10px_24px_light-dark(rgba(246,247,249,.35),rgba(0,0,0,.35))]"
      data-copied={copied}
    >
      <style>{bumpKeyframes}</style>
      <code className="inline-flex gap-[8px] whitespace-nowrap [font-family:ui-monospace,SFMono-Regular,Menlo,monospace] text-[14px] leading-none">
        <span className="text-[light-dark(#5b6472,#9aa3ae)]" aria-hidden="true">
          $
        </span>
        {COMMAND}
      </code>
      <button
        type="button"
        className="box-border inline-flex h-[36px] cursor-pointer touch-manipulation appearance-none items-center gap-[7px] rounded-full border-0 bg-[light-dark(#f0f2f5,#1b1e23)] py-0 pr-[14px] pl-[12px] [font-family:inherit] text-[14px] leading-none font-medium [color:inherit] [-webkit-tap-highlight-color:transparent] [transition:background-color_.3s_cubic-bezier(.16,1,.3,1),color_.3s_cubic-bezier(.16,1,.3,1),transform_.2s_cubic-bezier(.16,1,.3,1)] group-data-[copied=false]:hover:bg-[light-dark(#e6e9ee,#23272d)] group-data-[copied=true]:bg-[#f97316] group-data-[copied=true]:text-[#ffffff] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#f97316] motion-safe:active:[transform:scale(.95)]"
        aria-label="Copy command"
        onClick={copy}
      >
        <span
          className="grid shrink-0 motion-safe:data-[bump=a]:[animation:copy-confirm-bump-a_.45s_cubic-bezier(.16,1,.3,1)] motion-safe:data-[bump=b]:[animation:copy-confirm-bump-b_.45s_cubic-bezier(.16,1,.3,1)]"
          data-bump={copied ? (copies % 2 ? "a" : "b") : undefined}
        >
          <MorphIcon icon={copied ? Check : Copy} size={15} strokeWidth={2.2} spring="snappy" reducedMotion="user" />
        </span>
        <span className="-my-[3px] grid overflow-hidden py-[3px]" aria-hidden="true">
          <span className={\`\${textClass} motion-safe:data-[active=false]:[transform:translateY(-110%)]\`} data-active={!copied}>
            Copy
          </span>
          <span className={\`\${textClass} motion-safe:data-[active=false]:[transform:translateY(110%)]\`} data-active={copied}>
            Copied
          </span>
        </span>
      </button>
      <span className="absolute h-px w-px overflow-hidden whitespace-nowrap [clip-path:inset(50%)]" role="status" aria-live="polite">
        {copied ? "Copied" : ""}
      </span>
    </div>
  );
}`;
