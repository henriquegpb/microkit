"use client";

import "./styles.css";

import { GripVertical } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

const ROW = 44;
const ITEMS = ["Write tests", "Review the PR", "Ship the release", "Update the docs"];

export function DragReorderList() {
  const [order, setOrder] = useState(ITEMS);
  const [drag, setDrag] = useState<{ item: string; from: number; to: number; dy: number; keyboard: boolean } | null>(null);
  const [settle, setSettle] = useState<{ item: string; offset: number; keyboard: boolean } | null>(null);
  const [message, setMessage] = useState("");
  const live = useRef<{ item: string; from: number; to: number; dy: number; keyboard: boolean } | null>(null);
  const startY = useRef(0);
  const listRef = useRef<HTMLUListElement>(null);
  const helpId = useId();
  const count = order.length;

  useEffect(() => {
    if (!settle) return;
    if (settle.keyboard) listRef.current?.querySelectorAll("button")[order.indexOf(settle.item)]?.focus();
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setSettle(null));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [settle, order]);

  const drop = () => {
    const current = live.current;
    if (!current) return;
    live.current = null;
    const next = order.filter((item) => item !== current.item);
    next.splice(current.to, 0, current.item);
    setOrder(next);
    setDrag(null);
    setSettle({
      item: current.item,
      offset: current.keyboard ? 0 : current.dy - (current.to - current.from) * ROW,
      keyboard: current.keyboard,
    });
    setMessage(
      current.keyboard
        ? `Dropped '${current.item}' at position ${current.to + 1} of ${count}`
        : `Moved '${current.item}' to position ${current.to + 1} of ${count}`,
    );
  };

  const cancel = () => {
    const current = live.current;
    if (!current) return;
    live.current = null;
    setDrag(null);
    setMessage(`'${current.item}' returned to position ${current.from + 1} of ${count}`);
  };

  return (
    <div className="drag-reorder">
      <ul ref={listRef} className="drag-reorder__list" aria-label="Tasks" data-settling={settle !== null}>
        {order.map((item, index) => {
          let y = 0;
          if (drag) {
            if (item === drag.item) y = drag.keyboard ? (drag.to - drag.from) * ROW : drag.dy;
            else if (index > drag.from && index <= drag.to) y = -ROW;
            else if (index < drag.from && index >= drag.to) y = ROW;
          } else if (settle && item === settle.item) {
            y = settle.offset;
          }
          const active = drag?.item === item || settle?.item === item;

          return (
            <li
              key={item}
              className="drag-reorder__item"
              data-active={active}
              data-following={drag?.item === item && !drag.keyboard}
              style={{ transform: `translateY(${y}px)` }}
            >
              <div className="drag-reorder__card">
                <button
                  type="button"
                  className="drag-reorder__handle"
                  aria-label={`Reorder ${item}`}
                  aria-describedby={helpId}
                  onPointerDown={(event) => {
                    if (event.button !== 0 || live.current) return;
                    event.currentTarget.setPointerCapture(event.pointerId);
                    startY.current = event.clientY;
                    const next = { item, from: index, to: index, dy: 0, keyboard: false };
                    live.current = next;
                    setDrag(next);
                  }}
                  onPointerMove={(event) => {
                    const current = live.current;
                    if (!current || current.keyboard || current.item !== item) return;
                    const dy = Math.min(
                      Math.max(event.clientY - startY.current, -current.from * ROW),
                      (count - 1 - current.from) * ROW,
                    );
                    const next = { ...current, dy, to: Math.round(current.from + dy / ROW) };
                    live.current = next;
                    setDrag(next);
                  }}
                  onPointerUp={() => {
                    if (live.current && !live.current.keyboard) drop();
                  }}
                  onPointerCancel={() => {
                    if (live.current && !live.current.keyboard) cancel();
                  }}
                  onKeyDown={(event) => {
                    const current = live.current;
                    if (event.key === " " || event.key === "Enter") {
                      event.preventDefault();
                      if (event.repeat) return;
                      if (current?.keyboard) {
                        drop();
                        return;
                      }
                      if (current) return;
                      const next = { item, from: index, to: index, dy: 0, keyboard: true };
                      live.current = next;
                      setDrag(next);
                      setMessage(
                        `Picked up '${item}', position ${index + 1} of ${count}. Arrow keys move it, Space drops it, Escape cancels.`,
                      );
                    } else if ((event.key === "ArrowUp" || event.key === "ArrowDown") && current?.keyboard) {
                      event.preventDefault();
                      const to = Math.min(Math.max(current.to + (event.key === "ArrowUp" ? -1 : 1), 0), count - 1);
                      if (to === current.to) return;
                      const next = { ...current, to };
                      live.current = next;
                      setDrag(next);
                      setMessage(`Moved '${item}' to position ${to + 1} of ${count}`);
                    } else if (event.key === "Escape" && current?.keyboard) {
                      event.preventDefault();
                      cancel();
                    }
                  }}
                  onBlur={() => {
                    if (live.current?.keyboard && live.current.item === item) cancel();
                  }}
                >
                  <GripVertical size={16} strokeWidth={2} aria-hidden="true" />
                </button>
                <span className="drag-reorder__label">{item}</span>
              </div>
            </li>
          );
        })}
      </ul>
      <p id={helpId} className="drag-reorder__sr">
        Press Space or Enter to pick up a task, the arrow keys to move it, Space or Enter to drop it and Escape to cancel.
      </p>
      <span className="drag-reorder__sr" aria-live="assertive">
        {message}
      </span>
    </div>
  );
}
