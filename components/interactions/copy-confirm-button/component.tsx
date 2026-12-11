"use client";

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
