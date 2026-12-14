"use client";

import { createElement, useEffect, useMemo, useRef, useState } from "react";
import { icons, type IconNode } from "lucide";

/*
 * The icon library is all of Lucide. `icons` also carries the old alias names,
 * which point at the same icon objects, so the list keeps one name per icon:
 * the last one, which is the current name in the common cases (LoaderCircle
 * over Loader2, CircleAlert over AlertCircle).
 */
const ALL: { name: string; node: IconNode; words: string }[] = (() => {
  const byNode = new Map<IconNode, string>();
  for (const [name, node] of Object.entries(icons)) byNode.set(node as IconNode, name);
  return [...byNode].map(([node, name]) => ({
    name,
    node,
    words: name.replace(/([a-z0-9])([A-Z])/g, "$1 $2").toLowerCase(),
  })).sort((a, b) => a.name.localeCompare(b.name));
})();

export const ICON_COUNT = ALL.length;

const SUGGESTED = [
  "Copy", "Check", "Heart", "Bell", "BellRing", "Star", "Bookmark", "ThumbsUp", "Send", "ArrowRight",
  "ArrowDown", "Download", "Upload", "Trash2", "Plus", "X", "CircleAlert", "CircleCheck", "Sparkles", "Zap",
  "Lock", "LockOpen", "Eye", "EyeOff", "Share2", "Link", "Mail", "MessageCircle", "ShoppingCart", "CreditCard",
  "Play", "Pause", "Volume2", "VolumeX", "Sun", "Moon", "Settings", "RefreshCw", "Search", "Flame",
];

export const iconNode = (name: string): IconNode | undefined => (icons as Record<string, IconNode>)[name];

export function Glyph({ name, size = 16, strokeWidth = 2 }: { name: string; size?: number; strokeWidth?: number }) {
  const node = iconNode(name);
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {node?.map(([tag, attrs], index) => createElement(tag, { key: index, ...attrs }))}
    </svg>
  );
}

export function IconPicker({ value, onChange, label = "Choose icon" }: { value: string; onChange: (name: string) => void; label?: string }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const root = useRef<HTMLSpanElement>(null);
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    search.current?.focus();
    const close = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SUGGESTED.filter(name => iconNode(name)).concat(ALL.map(icon => icon.name).filter(name => !SUGGESTED.includes(name))).slice(0, 160);
    const starts = ALL.filter(icon => icon.words.startsWith(q) || icon.name.toLowerCase().startsWith(q));
    const contains = ALL.filter(icon => !starts.includes(icon) && (icon.words.includes(q) || icon.name.toLowerCase().includes(q)));
    return [...starts, ...contains].slice(0, 160).map(icon => icon.name);
  }, [query]);

  const choose = (name: string) => {
    onChange(name);
    setOpen(false);
    setQuery("");
  };

  return (
    <span className="st-icon-pick" ref={root}>
      <button type="button" className="st-pill st-pill--icon" onClick={() => setOpen(value => !value)} aria-label={`${label}: ${value}`} aria-expanded={open}>
        <Glyph name={value} size={14} strokeWidth={2.2} />
        <span>{value}</span>
      </button>
      {open && (
        <div className="st-icon-pop" role="dialog" aria-label={label} onKeyDown={event => event.key === "Escape" && setOpen(false)}>
          <input
            ref={search}
            className="st-icon-pop-search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder={`Search ${ICON_COUNT.toLocaleString("en-US")} icons`}
            onKeyDown={event => {
              if (event.key === "Enter" && results[0]) choose(results[0]);
            }}
          />
          <div className="st-icon-pop-grid">
            {results.map(name => (
              <button
                type="button"
                key={name}
                className={name === value ? "st-is-current" : undefined}
                title={name}
                aria-label={name}
                onClick={() => choose(name)}
              >
                <Glyph name={name} size={18} />
              </button>
            ))}
            {!results.length && <p className="st-icon-pop-empty">No icon matches “{query}”.</p>}
          </div>
        </div>
      )}
    </span>
  );
}
