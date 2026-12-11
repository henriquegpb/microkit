"use client";

import "./styles.css";

import { Check, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const MESSAGES = ["Changes saved", "Draft synced", "Invite sent", "Link copied", "Backup complete"];
const LIFETIME_MS = 4000;
const EXIT_MS = 320;
const MAX_TOASTS = 3;
const TOAST_HEIGHT = 40;
const GAP = 6;
const PEEK = 8;
const SWIPE_DISMISS = 80;

export function StackingToasts() {
  const [toasts, setToasts] = useState<{ id: number; title: string; leaving: number | null }[]>([]);
  const [drag, setDrag] = useState<{ id: number; dx: number } | null>(null);
  const [pinned, setPinned] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const nextId = useRef(0);
  const remaining = useRef<number[]>([]);
  const gesture = useRef({ id: -1, startX: 0, moved: false, pointerType: "" });
  const regionRef = useRef<HTMLDivElement>(null);

  const live = toasts.filter((toast) => toast.leaving === null);
  const expanded = live.length > 0 && (pinned || focused || hovered);

  // Each toast keeps its own clock, which stops while the stack is open.
  useEffect(() => {
    if (expanded) return;
    const started = Date.now();
    const left = remaining.current;
    const active = toasts.filter((toast) => toast.leaving === null);
    const timers = active.map((toast) =>
      window.setTimeout(
        () =>
          setToasts((current) =>
            current.map((item) => (item.id === toast.id && item.leaving === null ? { ...item, leaving: 0 } : item)),
          ),
        left[toast.id] ?? LIFETIME_MS,
      ),
    );
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      const elapsed = Date.now() - started;
      active.forEach((toast) => {
        left[toast.id] = Math.max(0, (left[toast.id] ?? LIFETIME_MS) - elapsed);
      });
    };
  }, [expanded, toasts]);

  // A dismissed toast stays mounted for its exit, then leaves the list.
  useEffect(() => {
    if (!toasts.some((toast) => toast.leaving !== null)) return;
    const timer = window.setTimeout(
      () => setToasts((current) => current.filter((toast) => toast.leaving === null)),
      EXIT_MS,
    );
    return () => window.clearTimeout(timer);
  }, [toasts]);

  const dismiss = (id = 0, direction = 0) =>
    setToasts((current) =>
      current.map((toast) => (toast.id === id && toast.leaving === null ? { ...toast, leaving: direction } : toast)),
    );

  const fire = () => {
    const id = nextId.current++;
    if (live.length === 0) setPinned(false);
    setToasts((current) => {
      const active = current.filter((toast) => toast.leaving === null);
      const oldest = active.length >= MAX_TOASTS ? active[0].id : -1;
      return [
        ...current.map((toast) => (toast.id === oldest ? { ...toast, leaving: 0 } : toast)),
        { id, title: MESSAGES[id % MESSAGES.length], leaving: null },
      ];
    });
  };

  return (
    <div className="stacking-toasts">
      <div
        ref={regionRef}
        className="stacking-toasts__stack"
        role="region"
        aria-label="Notifications"
        aria-live="polite"
        tabIndex={live.length ? 0 : -1}
        data-expanded={expanded}
        onPointerDown={(event) => {
          gesture.current.moved = false;
          gesture.current.pointerType = event.pointerType;
        }}
        onClick={() => {
          if (gesture.current.moved || gesture.current.pointerType === "mouse") return;
          setPinned((current) => !current);
        }}
        onPointerEnter={(event) => {
          if (event.pointerType === "mouse") setHovered(true);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") setHovered(false);
        }}
        onFocus={(event) => setFocused(event.target instanceof Element && event.target.matches(":focus-visible"))}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
        }}
        onKeyDown={(event) => {
          if (event.key !== "Escape") return;
          setPinned(false);
          setFocused(false);
        }}
      >
        {toasts.map((toast) => {
          const depth = live.filter((other) => other.id > toast.id).length;
          const y = expanded ? -depth * (TOAST_HEIGHT + GAP) : -depth * PEEK;
          const scale = expanded ? 1 : 1 - depth * 0.05;
          const dx = drag?.id === toast.id ? drag.dx : 0;
          return (
            <div
              key={toast.id}
              className="stacking-toasts__slot"
              data-behind={!expanded && depth > 0}
              style={{
                transform: `translateY(${y}px) scale(${scale})`,
                zIndex: MAX_TOASTS - depth,
                opacity: depth >= MAX_TOASTS ? 0 : 1,
              }}
            >
              <div
                role="status"
                className="stacking-toasts__toast"
                data-dragging={dx !== 0}
                style={
                  toast.leaving !== null
                    ? {
                        transform: toast.leaving
                          ? `translateX(${toast.leaving * 110}%)`
                          : "translateY(12px) scale(.96)",
                        opacity: 0,
                      }
                    : dx
                      ? { transform: `translateX(${dx}px)`, opacity: 1 - Math.min(Math.abs(dx) / 240, 0.6) }
                      : undefined
                }
                onPointerDown={(event) => {
                  if (event.button !== 0 || (event.target instanceof Element && event.target.closest("button"))) return;
                  gesture.current.id = toast.id;
                  gesture.current.startX = event.clientX;
                  event.currentTarget.setPointerCapture(event.pointerId);
                }}
                onPointerMove={(event) => {
                  if (gesture.current.id !== toast.id) return;
                  const offset = event.clientX - gesture.current.startX;
                  if (Math.abs(offset) > 3) gesture.current.moved = true;
                  if (gesture.current.moved) setDrag({ id: toast.id, dx: offset });
                }}
                onPointerUp={(event) => {
                  if (gesture.current.id !== toast.id) return;
                  gesture.current.id = -1;
                  const offset = event.clientX - gesture.current.startX;
                  if (gesture.current.moved && Math.abs(offset) > SWIPE_DISMISS) dismiss(toast.id, Math.sign(offset));
                  setDrag(null);
                }}
                onPointerCancel={() => {
                  gesture.current.id = -1;
                  setDrag(null);
                }}
              >
                <span className="stacking-toasts__content">
                  <span className="stacking-toasts__icon" aria-hidden="true">
                    <Check size={12} strokeWidth={3} />
                  </span>
                  <span className="stacking-toasts__title">{toast.title}</span>
                  <span className="stacking-toasts__time">now</span>
                </span>
                <button
                  type="button"
                  className="stacking-toasts__close"
                  aria-label={`Dismiss: ${toast.title}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    dismiss(toast.id, 0);
                    regionRef.current?.focus();
                  }}
                >
                  <X size={14} strokeWidth={2.2} aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
      <button type="button" className="stacking-toasts__trigger" onClick={fire}>
        Save changes
      </button>
    </div>
  );
}
