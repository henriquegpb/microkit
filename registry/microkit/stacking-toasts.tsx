"use client";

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

const keyframes = `
@keyframes stacking-toasts-in {
  from { opacity: 0; transform: translateY(28px) scale(.96); }
}
@keyframes stacking-toasts-fade {
  from { opacity: 0; }
}`;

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
    <>
      <style>{keyframes}</style>
      <div className="flex w-[260px] flex-col items-center gap-[12px] text-[light-dark(#14181e,#f2f4f6)] [font-family:inherit]">
        <div
          ref={regionRef}
          className="relative h-[132px] w-full rounded-[14px] outline-none [-webkit-tap-highlight-color:transparent] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f97316]"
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
                className="group/slot absolute inset-x-0 bottom-0 h-[40px] origin-[50%_0] [transition:transform_.5s_cubic-bezier(.16,1,.3,1),opacity_.3s_ease] motion-reduce:[transition:opacity_.2s_ease]"
                data-behind={!expanded && depth > 0}
                style={{
                  transform: `translateY(${y}px) scale(${scale})`,
                  zIndex: MAX_TOASTS - depth,
                  opacity: depth >= MAX_TOASTS ? 0 : 1,
                }}
              >
                <div
                  role="status"
                  className="flex h-full cursor-grab touch-pan-y items-center gap-[8px] rounded-[12px] bg-[light-dark(#ffffff,#121418)] py-0 pr-[6px] pl-[10px] text-[13px] font-medium leading-none tracking-[-.01em] select-none [box-shadow:inset_0_0_0_1px_light-dark(#dfe3ea,#2b2f36),0_8px_20px_light-dark(rgba(20,24,30,.08),rgba(0,0,0,.4))] [animation:stacking-toasts-in_.55s_cubic-bezier(.34,1.4,.64,1)] [transition:transform_.4s_cubic-bezier(.16,1,.3,1),opacity_.3s_ease,background-color_.3s_ease] group-data-[behind=true]/slot:bg-[light-dark(#f6f7f9,#181b20)] data-[dragging=true]:cursor-grabbing data-[dragging=true]:[transition:none] motion-reduce:[animation:stacking-toasts-fade_.2s_ease] motion-reduce:[transition:opacity_.2s_ease,background-color_.3s_ease]"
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
                    if (event.button !== 0 || (event.target instanceof Element && event.target.closest("button")))
                      return;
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
                  <span className="flex min-w-0 flex-1 items-center gap-[10px] [transition:opacity_.25s_ease] group-data-[behind=true]/slot:opacity-0">
                    <span
                      className="grid size-[20px] flex-none place-items-center rounded-full bg-[#f97316] text-white"
                      aria-hidden="true"
                    >
                      <Check size={12} strokeWidth={3} />
                    </span>
                    <span className="min-w-0 flex-1 truncate">{toast.title}</span>
                    <span className="text-[12px] font-normal text-[light-dark(#5b6472,#9aa3ae)]">now</span>
                  </span>
                  <button
                    type="button"
                    className="grid size-[26px] flex-none cursor-pointer appearance-none place-items-center rounded-[8px] border-0 bg-transparent p-0 text-[light-dark(#5b6472,#9aa3ae)] [transition:background-color_.2s_ease,color_.2s_ease,opacity_.25s_ease,visibility_.25s] hover:bg-[light-dark(#f0f2f5,#1b1e23)] hover:text-[light-dark(#14181e,#f2f4f6)] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#f97316] group-data-[behind=true]/slot:invisible group-data-[behind=true]/slot:opacity-0"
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
        <button
          type="button"
          className="inline-flex h-[40px] cursor-pointer touch-manipulation appearance-none items-center rounded-full border-0 bg-[light-dark(#ffffff,#121418)] px-[18px] text-[15px] font-medium leading-none tracking-[-.01em] text-[light-dark(#14181e,#f2f4f6)] [font-family:inherit] [box-shadow:inset_0_0_0_1px_light-dark(#dfe3ea,#2b2f36),0_10px_24px_light-dark(rgba(246,247,249,.35),rgba(0,0,0,.35))] [transition:transform_.25s_cubic-bezier(.16,1,.3,1),background-color_.2s_ease] hover:bg-[light-dark(#f0f2f5,#1b1e23)] active:[transform:scale(.97)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f97316] motion-reduce:[transition:background-color_.2s_ease] motion-reduce:active:[transform:none]"
          onClick={fire}
        >
          Save changes
        </button>
      </div>
    </>
  );
}
