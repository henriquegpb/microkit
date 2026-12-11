export const componentCode = `"use client";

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
        ? \`Dropped '\${current.item}' at position \${current.to + 1} of \${count}\`
        : \`Moved '\${current.item}' to position \${current.to + 1} of \${count}\`,
    );
  };

  const cancel = () => {
    const current = live.current;
    if (!current) return;
    live.current = null;
    setDrag(null);
    setMessage(\`'\${current.item}' returned to position \${current.from + 1} of \${count}\`);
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
              style={{ transform: \`translateY(\${y}px)\` }}
            >
              <div className="drag-reorder__card">
                <button
                  type="button"
                  className="drag-reorder__handle"
                  aria-label={\`Reorder \${item}\`}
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
                        \`Picked up '\${item}', position \${index + 1} of \${count}. Arrow keys move it, Space drops it, Escape cancels.\`,
                      );
                    } else if ((event.key === "ArrowUp" || event.key === "ArrowDown") && current?.keyboard) {
                      event.preventDefault();
                      const to = Math.min(Math.max(current.to + (event.key === "ArrowUp" ? -1 : 1), 0), count - 1);
                      if (to === current.to) return;
                      const next = { ...current, to };
                      live.current = next;
                      setDrag(next);
                      setMessage(\`Moved '\${item}' to position \${to + 1} of \${count}\`);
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

/* styles.css */
.drag-reorder,
.drag-reorder * {
  box-sizing: border-box;
}

.drag-reorder {
  width: 260px;
  max-width: 100%;
  color: light-dark(#14181e, #f2f4f6);
  font-family: inherit;
}

.drag-reorder__list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
  user-select: none;
  -webkit-user-select: none;
}

.drag-reorder__item {
  position: relative;
  transition: transform .3s cubic-bezier(.16, 1, .3, 1);
}

.drag-reorder__item[data-active="true"] {
  z-index: 1;
}

.drag-reorder__item[data-following="true"],
.drag-reorder__list[data-settling="true"] .drag-reorder__item {
  transition: none;
}

.drag-reorder__card {
  display: flex;
  height: 38px;
  align-items: center;
  gap: 4px;
  border-radius: 12px;
  background: light-dark(#ffffff, #121418);
  box-shadow:
    inset 0 0 0 1px light-dark(#dfe3ea, #2b2f36),
    0 4px 12px light-dark(rgba(246, 247, 249, .35), rgba(0, 0, 0, .25));
  padding: 0 12px 0 4px;
  transition:
    transform .3s cubic-bezier(.16, 1, .3, 1),
    box-shadow .3s cubic-bezier(.16, 1, .3, 1);
}

.drag-reorder__item[data-active="true"] .drag-reorder__card {
  transform: scale(1.03);
  box-shadow:
    inset 0 0 0 1px #f97316,
    0 12px 28px light-dark(rgba(20, 24, 30, .14), rgba(0, 0, 0, .55));
}

.drag-reorder__handle {
  appearance: none;
  display: grid;
  flex: none;
  width: 30px;
  height: 30px;
  place-items: center;
  border: 0;
  border-radius: 8px;
  background: transparent;
  padding: 0;
  color: light-dark(#5b6472, #9aa3ae);
  cursor: grab;
  touch-action: none;
  transition: color .2s ease;
}

.drag-reorder__item[data-active="true"] .drag-reorder__handle {
  color: #f97316;
  cursor: grabbing;
}

.drag-reorder__handle:focus-visible {
  outline: 2px solid #f97316;
  outline-offset: -2px;
}

.drag-reorder__label {
  overflow: hidden;
  font-size: 14.5px;
  font-weight: 500;
  letter-spacing: -.01em;
  line-height: 1;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.drag-reorder__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  margin: 0;
  clip-path: inset(50%);
  white-space: nowrap;
}

@media (prefers-reduced-motion: reduce) {
  .drag-reorder__item,
  .drag-reorder__card {
    transition: none;
  }

  .drag-reorder__item[data-active="true"] .drag-reorder__card {
    transform: none;
  }
}`;

export const tailwindCode = `"use client";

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
        ? \`Dropped '\${current.item}' at position \${current.to + 1} of \${count}\`
        : \`Moved '\${current.item}' to position \${current.to + 1} of \${count}\`,
    );
  };

  const cancel = () => {
    const current = live.current;
    if (!current) return;
    live.current = null;
    setDrag(null);
    setMessage(\`'\${current.item}' returned to position \${current.from + 1} of \${count}\`);
  };

  return (
    <div className="w-[260px] max-w-full text-[color:light-dark(#14181e,#f2f4f6)] [font-family:inherit]">
      <ul ref={listRef} className="group/list m-0 flex list-none flex-col gap-[6px] p-0 select-none" aria-label="Tasks" data-settling={settle !== null}>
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
              className="group/item relative [transition:transform_.3s_cubic-bezier(.16,1,.3,1)] data-[active=true]:z-[1] data-[following=true]:[transition:none] group-data-[settling=true]/list:[transition:none] motion-reduce:[transition:none]"
              data-active={active}
              data-following={drag?.item === item && !drag.keyboard}
              style={{ transform: \`translateY(\${y}px)\` }}
            >
              <div className="flex h-[38px] items-center gap-[4px] rounded-[12px] bg-[color:light-dark(#ffffff,#121418)] py-0 pr-[12px] pl-[4px] [box-shadow:inset_0_0_0_1px_light-dark(#dfe3ea,#2b2f36),0_4px_12px_light-dark(rgba(246,247,249,.35),rgba(0,0,0,.25))] [transition:transform_.3s_cubic-bezier(.16,1,.3,1),box-shadow_.3s_cubic-bezier(.16,1,.3,1)] group-data-[active=true]/item:[box-shadow:inset_0_0_0_1px_#f97316,0_12px_28px_light-dark(rgba(20,24,30,.14),rgba(0,0,0,.55))] motion-safe:group-data-[active=true]/item:[transform:scale(1.03)] motion-reduce:[transition:none]">
                <button
                  type="button"
                  className="grid size-[30px] shrink-0 cursor-grab appearance-none place-items-center rounded-[8px] border-0 bg-transparent p-0 text-[color:light-dark(#5b6472,#9aa3ae)] touch-none [transition:color_.2s_ease] group-data-[active=true]/item:cursor-grabbing group-data-[active=true]/item:text-[#f97316] focus-visible:outline-2 focus-visible:[outline-offset:-2px] focus-visible:outline-[#f97316]"
                  aria-label={\`Reorder \${item}\`}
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
                        \`Picked up '\${item}', position \${index + 1} of \${count}. Arrow keys move it, Space drops it, Escape cancels.\`,
                      );
                    } else if ((event.key === "ArrowUp" || event.key === "ArrowDown") && current?.keyboard) {
                      event.preventDefault();
                      const to = Math.min(Math.max(current.to + (event.key === "ArrowUp" ? -1 : 1), 0), count - 1);
                      if (to === current.to) return;
                      const next = { ...current, to };
                      live.current = next;
                      setDrag(next);
                      setMessage(\`Moved '\${item}' to position \${to + 1} of \${count}\`);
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
                <span className="overflow-hidden text-ellipsis whitespace-nowrap text-[14.5px] font-medium leading-none tracking-[-.01em]">{item}</span>
              </div>
            </li>
          );
        })}
      </ul>
      <p id={helpId} className="absolute m-0 h-px w-px overflow-hidden whitespace-nowrap [clip-path:inset(50%)]">
        Press Space or Enter to pick up a task, the arrow keys to move it, Space or Enter to drop it and Escape to cancel.
      </p>
      <span className="absolute m-0 h-px w-px overflow-hidden whitespace-nowrap [clip-path:inset(50%)]" aria-live="assertive">
        {message}
      </span>
    </div>
  );
}`;
