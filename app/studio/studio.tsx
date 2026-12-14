"use client";

import Link from "next/link";
import {
  useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState,
  type PointerEvent as ReactPointerEvent, type ReactNode,
} from "react";
import { Highlight, type PrismTheme } from "prism-react-renderer";
import { track } from "@vercel/analytics";
import { MorphIcon } from "morphicons/react";
import { Check, Copy, Link as LinkIcon } from "lucide";
import {
  BLOCK, BLOCKS, CATEGORIES, PRESETS, TONES, TRIGGERS, TRIGGER_NAME,
  makeStep, uid,
  type Field, type Lane, type ParamValue, type Recipe, type Step, type StepKind, type TriggerKind,
} from "./blocks";
import { generate } from "./codegen";
import { Glyph, IconPicker } from "./icons";
import { Preview, type PreviewHandle, type Trace } from "./preview";
import "./studio.css";

/* ---------- recipe in the URL, so a link is the whole share feature ---------- */

const encode = (recipe: Recipe) => {
  const bytes = new TextEncoder().encode(JSON.stringify(recipe));
  let binary = "";
  bytes.forEach(byte => (binary += String.fromCharCode(byte)));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

const decode = (hash: string): Recipe | null => {
  try {
    const binary = atob(hash.replace(/-/g, "+").replace(/_/g, "/"));
    const recipe = JSON.parse(new TextDecoder().decode(Uint8Array.from(binary, char => char.charCodeAt(0)))) as Recipe;
    return recipe?.element && Array.isArray(recipe.lanes) ? recipe : null;
  } catch {
    return null;
  }
};

const fromLocation = () => {
  const match = window.location.hash.match(/^#r=(.+)$/);
  return match ? decode(match[1]) : null;
};

const blank = (): Recipe => ({
  name: "My Interaction",
  element: { kind: "button", label: "Click me", icon: "Sparkles", iconSide: "start", tone: "brand", variant: "solid" },
  lanes: [{ id: uid(), trigger: "click", steps: [] }],
});

/* ---------- history: every change is one undo step, typing bursts merge ---------- */

type History = { past: Recipe[]; present: Recipe; future: Recipe[] };
const HISTORY_LIMIT = 100;
const MERGE_WINDOW = 1200;

/* ---------- dragging ---------- */

type Payload = { type: "new"; kind: StepKind } | { type: "move"; laneId: string; stepId: string } | { type: "trigger"; kind: TriggerKind };
type Slot = { laneId: string; index: number };
type Drag = {
  payload: Payload;
  source: string;
  step: Step | null;
  width: number;
  height: number;
  offsetX: number;
  offsetY: number;
  over: Slot | null;
  overCanvas: boolean;
  leaving: boolean;
};

const EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)";
/* Only ever called from event handlers and timers. */
const clock = () => performance.now();
const MIN_LIT = 260;

const codeTheme: PrismTheme = {
  plain: { color: "#d8d9dd", backgroundColor: "transparent" },
  styles: [
    { types: ["comment"], style: { color: "#5f646c", fontStyle: "italic" } },
    { types: ["keyword", "atrule", "rule"], style: { color: "#f97316" } },
    { types: ["tag", "class-name", "selector"], style: { color: "#ffad75" } },
    { types: ["property", "attr-name"], style: { color: "#d99562" } },
    { types: ["string", "attr-value", "template-string"], style: { color: "#f2c4a0" } },
    { types: ["function"], style: { color: "#86b6ff" } },
    { types: ["number", "boolean"], style: { color: "#bba5ff" } },
    { types: ["punctuation", "operator"], style: { color: "#8d939d" } },
  ],
};

/*
 * Studio analytics. Vercel custom events take at most two properties, and
 * none of them carry what someone typed: block and trigger kinds, preset
 * names and counts only.
 */
const blockCount = (recipe: Recipe) => recipe.lanes.reduce((total, lane) => total + lane.steps.length, 0);

const TRY: Record<TriggerKind, string> = {
  click: "click it", hover: "hover it", leave: "move away", press: "press it", release: "let go", hold: "hold it", load: "replay to see it appear",
};

export default function Studio() {
  const [history, setHistory] = useState<History>(() => ({ past: [], present: fromLocation() ?? PRESETS[0].build(), future: [] }));
  const recipe = history.present;
  const [activeLane, setActiveLane] = useState<string>(() => history.present.lanes[0]?.id ?? "");
  const [scheme, setScheme] = useState<"light" | "dark">("dark");
  const [replay, setReplay] = useState(0);
  const [file, setFile] = useState<"component" | "styles">("component");
  const [language, setLanguage] = useState<"ts" | "js">("ts");
  const [copied, setCopied] = useState<"code" | "link" | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [returning, setReturning] = useState<string | null>(null);

  const recipeRef = useRef(recipe);
  const lastEdit = useRef<{ key: string; at: number } | null>(null);
  const copiedTimer = useRef(0);
  const canvasRef = useRef<HTMLElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<PreviewHandle>(null);
  const dragLive = useRef<Drag | null>(null);
  const motion = useRef({ x: 0, y: 0, lastX: 0, tilt: 0, frame: 0 });
  const landing = useRef<{ id: string; rect: DOMRect; tilt: number } | null>(null);
  const positions = useRef(new Map<string, { x: number; y: number }>());
  const suppressClick = useRef(false);

  const generated = useMemo(() => generate(recipe), [recipe]);

  useEffect(() => {
    if (!window.location.hash.startsWith("#r=")) return;
    /* On a first visit the Studio can mount before analytics starts, and `track` drops events until then; queue it the way the library's own loader does. */
    const analytics = window as Window & { va?: (...params: unknown[]) => void; vaq?: unknown[][] };
    analytics.va ??= (...params) => void (analytics.vaq ??= []).push(params);
    track("Studio opened from link");
  }, []);

  useEffect(() => {
    recipeRef.current = recipe;
    window.history.replaceState(null, "", `${window.location.pathname}#r=${encode(recipe)}`);
  }, [recipe]);

  /* ---------- editing ---------- */

  const commit = (change: (draft: Recipe) => void, merge?: string) => {
    const now = clock();
    const joins = merge !== undefined && lastEdit.current?.key === merge && now - lastEdit.current.at < MERGE_WINDOW;
    lastEdit.current = merge ? { key: merge, at: now } : null;
    setHistory(previous => {
      const next = structuredClone(previous.present);
      change(next);
      return {
        past: joins ? previous.past : [...previous.past, previous.present].slice(-HISTORY_LIMIT),
        present: next,
        future: [],
      };
    });
  };

  const replace = (next: Recipe) => {
    lastEdit.current = null;
    setHistory(previous => ({ past: [...previous.past, previous.present].slice(-HISTORY_LIMIT), present: next, future: [] }));
    setActiveLane(next.lanes[0]?.id ?? "");
  };

  const undo = useCallback(() => {
    lastEdit.current = null;
    setHistory(previous =>
      previous.past.length
        ? { past: previous.past.slice(0, -1), present: previous.past[previous.past.length - 1], future: [previous.present, ...previous.future] }
        : previous,
    );
  }, []);

  const redo = useCallback(() => {
    lastEdit.current = null;
    setHistory(previous =>
      previous.future.length
        ? { past: [...previous.past, previous.present], present: previous.future[0], future: previous.future.slice(1) }
        : previous,
    );
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.altKey) return;
      const key = event.key.toLowerCase();
      if (key === "z") {
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
      } else if (key === "y") {
        event.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo]);

  const laneFor = (draft: Recipe, id: string) => draft.lanes.find(lane => lane.id === id);

  const insertStep = (step: Step, laneId: string, index?: number) => {
    const exists = recipeRef.current.lanes.some(lane => lane.id === laneId);
    const target = exists ? laneId : recipeRef.current.lanes[0]?.id ?? uid();
    commit(draft => {
      let lane = laneFor(draft, target);
      if (!lane) {
        lane = { id: target, trigger: "click", steps: [] };
        draft.lanes.push(lane);
      }
      lane.steps.splice(index ?? lane.steps.length, 0, structuredClone(step));
      if (lane.steps[0]) lane.steps[0].together = false;
    });
    setActiveLane(target);
  };

  const addLane = (trigger: TriggerKind) => {
    const lane: Lane = { id: uid(), trigger, steps: [], ...(trigger === "hold" ? { holdMs: 900 } : {}) };
    commit(draft => void draft.lanes.push(lane));
    setActiveLane(lane.id);
    return lane;
  };

  /** `to.index` counts the target lane without the moving step, which is how the slot was placed. */
  const moveStep = (from: { laneId: string; stepId: string }, to: Slot) => {
    commit(draft => {
      const source = laneFor(draft, from.laneId);
      const target = laneFor(draft, to.laneId);
      if (!source || !target) return;
      const at = source.steps.findIndex(step => step.id === from.stepId);
      if (at < 0) return;
      const [step] = source.steps.splice(at, 1);
      target.steps.splice(Math.min(to.index, target.steps.length), 0, step);
      for (const lane of [source, target]) if (lane.steps[0]) lane.steps[0].together = false;
    });
    setActiveLane(to.laneId);
  };

  const flash = (what: "code" | "link") => {
    setCopied(what);
    window.clearTimeout(copiedTimer.current);
    copiedTimer.current = window.setTimeout(() => setCopied(null), 1400);
  };

  /* ---------- running blocks light up ---------- */

  const tracks = useRef(new Map<string, { queue: (string[] | null)[]; current: string[] | null; shownAt: number; timer: number }>());

  const show = (laneId: string, ids: string[] | null) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.querySelectorAll(`[data-running="${CSS.escape(laneId)}"]`).forEach(el => el.removeAttribute("data-running"));
    if (!ids) return;
    canvas.querySelector(`[data-flip="hat:${CSS.escape(laneId)}"]`)?.setAttribute("data-running", laneId);
    for (const id of ids) canvas.querySelector(`[data-flip="${CSS.escape(id)}"]`)?.setAttribute("data-running", laneId);
  };

  /* Each group stays lit for at least MIN_LIT, so steps that finish instantly are still seen one at a time. */
  const pump = (laneId: string) => {
    const track = tracks.current.get(laneId);
    if (!track || track.timer || !track.queue.length) return;
    const wait = track.current ? Math.max(0, MIN_LIT - (clock() - track.shownAt)) : 0;
    track.timer = window.setTimeout(() => {
      track.timer = 0;
      const ids = track.queue.shift() ?? null;
      show(laneId, ids);
      track.current = ids;
      track.shownAt = clock();
      pump(laneId);
    }, wait);
  };
  const pumpRef = useRef(pump);
  useEffect(() => {
    pumpRef.current = pump;
  });

  const trace = useCallback<Trace>((laneId, ids) => {
    let track = tracks.current.get(laneId);
    if (!track) {
      track = { queue: [], current: null, shownAt: 0, timer: 0 };
      tracks.current.set(laneId, track);
    }
    track.queue.push(ids);
    if (track.queue.length > 8) track.queue.splice(0, track.queue.length - 8);
    pumpRef.current(laneId);
  }, []);

  useEffect(() => {
    const current = tracks.current;
    const canvas = canvasRef.current;
    return () => {
      current.forEach(track => window.clearTimeout(track.timer));
      current.clear();
      canvas?.querySelectorAll("[data-running]").forEach(el => el.removeAttribute("data-running"));
    };
  }, [generated.traced, replay]);

  const play = (lane: Lane) => {
    track("Studio played", { trigger: lane.trigger });
    if (lane.trigger === "load") setReplay(value => value + 1);
    else previewRef.current?.trigger(lane.trigger, lane.holdMs);
  };

  /* ---------- buttery drag: a pointer-driven ghost, a slot that opens, and FLIP for everything else ---------- */

  const updateDrag = (patch: Partial<Drag>) => {
    const current = dragLive.current;
    if (!current) return;
    const next = { ...current, ...patch };
    dragLive.current = next;
    setDrag(next);
  };

  const hitTest = (x: number, y: number) => {
    const current = dragLive.current;
    const canvas = canvasRef.current;
    if (!current || !canvas) return;
    const box = canvas.getBoundingClientRect();
    const inCanvas = x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
    if (current.payload.type === "trigger") {
      if (inCanvas !== current.overCanvas) updateDrag({ overCanvas: inCanvas });
      return;
    }
    let slot: Slot | null = null;
    if (inCanvas) {
      let closest: HTMLElement | null = null;
      let distance = Infinity;
      canvas.querySelectorAll<HTMLElement>("[data-lane]").forEach(lane => {
        const rect = lane.getBoundingClientRect();
        if (x < rect.left - 40 || x > rect.right + 260) return;
        const gap = y < rect.top ? rect.top - y : y > rect.bottom ? y - rect.bottom : 0;
        if (gap < distance && gap < 40) {
          distance = gap;
          closest = lane;
        }
      });
      const lane = closest as HTMLElement | null;
      if (lane) {
        let index = 0;
        /* Layout positions, not painted ones, so blocks mid-animation do not make the slot jitter. */
        lane.querySelectorAll<HTMLElement>("[data-stack] > [data-step]").forEach(step => {
          const middle = box.top - canvas.scrollTop + step.offsetTop + step.offsetHeight / 2;
          if (middle < y) index += 1;
        });
        slot = { laneId: lane.dataset.lane!, index };
      }
    }
    if (slot?.laneId !== current.over?.laneId || slot?.index !== current.over?.index) updateDrag({ over: slot });
  };

  const frame = () => {
    const m = motion.current;
    const current = dragLive.current;
    if (!current) return;
    const velocity = m.x - m.lastX;
    m.lastX = m.x;
    m.tilt += (Math.max(-8, Math.min(8, velocity * 0.6)) - m.tilt) * 0.16;
    if (ghostRef.current) {
      ghostRef.current.style.transform = `translate3d(${m.x - current.offsetX}px, ${m.y - current.offsetY}px, 0) rotate(${m.tilt.toFixed(2)}deg)`;
    }
    const canvas = canvasRef.current;
    if (canvas) {
      const box = canvas.getBoundingClientRect();
      if (m.x > box.left && m.x < box.right) {
        if (m.y < box.top + 60) canvas.scrollTop -= Math.min(18, (box.top + 60 - m.y) * 0.3);
        else if (m.y > box.bottom - 60) canvas.scrollTop += Math.min(18, (m.y - (box.bottom - 60)) * 0.3);
      }
    }
    hitTest(m.x, m.y);
    m.frame = requestAnimationFrame(frame);
  };

  const startDrag = (payload: Payload, source: string, box: DOMRect, x: number, y: number) => {
    let step: Step | null = null;
    let over: Slot | null = null;
    let width = box.width;
    let height = box.height;
    let offsetX = x - box.left;
    let offsetY = y - box.top;
    if (payload.type === "move") {
      const lane = laneFor(recipeRef.current, payload.laneId);
      const index = lane?.steps.findIndex(item => item.id === payload.stepId) ?? -1;
      step = index >= 0 ? lane!.steps[index] : null;
      over = index >= 0 ? { laneId: payload.laneId, index } : null;
    } else {
      if (payload.type === "new") step = makeStep(payload.kind);
      width = 0;
      height = payload.type === "trigger" ? 44 : 40;
      offsetX = 26;
      offsetY = height / 2;
    }
    const next: Drag = { payload, source, step, width, height, offsetX, offsetY, over, overCanvas: false, leaving: false };
    dragLive.current = next;
    setDrag(next);
    motion.current = { ...motion.current, x, y, lastX: x, tilt: 0 };
    document.body.classList.add("st-dragging");
    motion.current.frame = requestAnimationFrame(frame);
  };

  const endDrag = (drop: boolean) => {
    cancelAnimationFrame(motion.current.frame);
    document.body.classList.remove("st-dragging");
    const current = dragLive.current;
    dragLive.current = null;
    window.setTimeout(() => (suppressClick.current = false), 0);
    if (!current) return;
    const rect = (ghostRef.current?.firstElementChild as HTMLElement | null)?.getBoundingClientRect();
    const tilt = motion.current.tilt;
    const { payload } = current;
    if (payload.type !== "move") {
      setReturning(current.source);
      window.setTimeout(() => setReturning(value => (value === current.source ? null : value)), 520);
    }
    if (drop && payload.type === "trigger" && current.overCanvas) {
      const lane = addLane(payload.kind);
      track("Studio trigger added", { trigger: payload.kind, via: "drag" });
      if (rect) landing.current = { id: `hat:${lane.id}`, rect, tilt };
      setDrag(null);
    } else if (drop && current.over && payload.type === "new" && current.step) {
      insertStep(current.step, current.over.laneId, current.over.index);
      track("Studio block added", { block: current.step.kind, via: "drag" });
      if (rect) landing.current = { id: current.step.id, rect, tilt };
      setDrag(null);
    } else if (drop && current.over && payload.type === "move") {
      moveStep(payload, current.over);
      if (rect) landing.current = { id: payload.stepId, rect, tilt };
      setDrag(null);
    } else if (payload.type === "move") {
      /* Let go somewhere else: it flies home. */
      if (rect) landing.current = { id: payload.stepId, rect, tilt };
      setDrag(null);
    } else {
      setDrag({ ...current, over: null, overCanvas: false, leaving: true });
      window.setTimeout(() => setDrag(value => (value?.leaving ? null : value)), 200);
    }
  };

  const beginPointer = (event: ReactPointerEvent<HTMLElement>, payload: Payload, source: string) => {
    if (event.button !== 0 || dragLive.current) return;
    const target = event.target as HTMLElement;
    if (payload.type === "move" && target.closest("input, select, textarea, button, .st-icon-pop")) return;
    const element = event.currentTarget;
    const startX = event.clientX;
    const startY = event.clientY;
    let started = false;
    const onMove = (move: PointerEvent) => {
      motion.current.x = move.clientX;
      motion.current.y = move.clientY;
      if (started || Math.hypot(move.clientX - startX, move.clientY - startY) < 5) return;
      started = true;
      suppressClick.current = true;
      window.getSelection()?.removeAllRanges();
      startDrag(payload, source, element.getBoundingClientRect(), startX, startY);
    };
    const finish = (drop: boolean) => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("keydown", onKey);
      if (started) endDrag(drop);
    };
    const onUp = () => finish(true);
    const onCancel = () => finish(false);
    const onKey = (key: KeyboardEvent) => {
      if (key.key === "Escape") finish(false);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("keydown", onKey);
  };

  /* The ghost is placed before it paints, and a palette ghost tells the slot how big to be. */
  useLayoutEffect(() => {
    const ghost = ghostRef.current;
    const current = dragLive.current;
    if (!drag || !ghost || !current) return;
    if (!ghost.style.transform) {
      const m = motion.current;
      ghost.style.transform = `translate3d(${m.x - current.offsetX}px, ${m.y - current.offsetY}px, 0)`;
    }
    if (!current.width) {
      const inner = ghost.firstElementChild as HTMLElement | null;
      if (inner) updateDrag({ width: inner.offsetWidth, height: inner.offsetHeight });
    }
  });

  /* FLIP: after every render, anything that moved glides from where it was. */
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const next = new Map<string, { x: number; y: number }>();
    const first = positions.current.size === 0;
    canvas.querySelectorAll<HTMLElement>("[data-flip]").forEach(el => {
      const id = el.dataset.flip!;
      const at = { x: el.offsetLeft, y: el.offsetTop };
      next.set(id, at);
      if (reduce) return;
      const land = landing.current?.id === id ? landing.current : null;
      if (land) {
        landing.current = null;
        el.getAnimations().forEach(animation => animation.cancel());
        const to = el.getBoundingClientRect();
        const flight = el.animate(
          [
            { transform: `translate(${land.rect.left - to.left}px, ${land.rect.top - to.top}px) rotate(${land.tilt}deg) scale(1.04)`, boxShadow: "0 18px 36px rgb(0 0 0 / 0.35)" },
            { transform: "none", boxShadow: "0 0 0 rgb(0 0 0 / 0)" },
          ],
          { duration: 300, easing: "cubic-bezier(0.2, 0.9, 0.25, 1.05)" },
        );
        flight.id = "flip";
        return;
      }
      const before = positions.current.get(id);
      if (!before) {
        if (!first) el.animate([{ opacity: 0, transform: "scale(0.96)" }, { opacity: 1, transform: "none" }], { duration: 220, easing: EASE }).id = "flip";
        return;
      }
      let carryX = 0;
      let carryY = 0;
      const running = el.getAnimations().filter(animation => animation.id === "flip");
      if (running.length) {
        const matrix = new DOMMatrixReadOnly(getComputedStyle(el).transform);
        carryX = matrix.e;
        carryY = matrix.f;
        running.forEach(animation => animation.cancel());
      }
      const dx = before.x - at.x + carryX;
      const dy = before.y - at.y + carryY;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) return;
      el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "none" }], { duration: 280, easing: EASE }).id = "flip";
    });
    positions.current = next;
  });

  /* ---------- derived ---------- */

  const code = file === "styles" ? generated.css : language === "ts" ? generated.tsx : generated.jsx;
  const fileName = file === "styles" ? "styles.css" : `component.${language === "ts" ? "tsx" : "jsx"}`;
  const triggersUsed = new Set(recipe.lanes.map(lane => lane.trigger));
  const tryHints = [...new Set(recipe.lanes.filter(lane => lane.steps.length).map(lane => lane.trigger))].map(trigger => TRY[trigger]);
  const moving = drag?.payload.type === "move" ? drag.payload.stepId : null;

  return (
    <div className="st-studio">
      <header className="st-studio-top">
        <Link href="/" className="brand st-studio-brand">
          <i aria-hidden="true" />
          MicroKit <span>UI</span>
        </Link>
        <span className="st-studio-title">
          Studio <em>Beta</em>
        </span>
        <label className="st-studio-name">
          <span>Name</span>
          <input
            value={recipe.name}
            onChange={event => {
              const value = event.target.value;
              commit(draft => void (draft.name = value), "name");
            }}
            spellCheck={false}
          />
        </label>
        <div className="st-studio-top-actions">
          <div className="st-segmented st-history" role="group" aria-label="History">
            <button type="button" onClick={undo} disabled={!history.past.length} aria-label="Undo" title="Undo (⌘Z)">
              <Glyph name="Undo2" size={14} />
            </button>
            <button type="button" onClick={redo} disabled={!history.future.length} aria-label="Redo" title="Redo (⇧⌘Z)">
              <Glyph name="Redo2" size={14} />
            </button>
          </div>
          <label className="st-studio-select">
            <span>Start from</span>
            <select
              value=""
              onChange={event => {
                const value = event.target.value;
                if (value === "blank") replace(blank());
                else if (value) replace(PRESETS[Number(value)].build());
                if (value) track("Studio preset loaded", { preset: value === "blank" ? "Blank" : PRESETS[Number(value)].name });
              }}
            >
              <option value="" disabled>
                Choose…
              </option>
              {PRESETS.map((preset, index) => (
                <option key={preset.name} value={index}>
                  {preset.name}
                </option>
              ))}
              <option value="blank">Blank</option>
            </select>
          </label>
          <button
            type="button"
            className="st-studio-button"
            onClick={async () => {
              await navigator.clipboard?.writeText(window.location.href);
              track("Studio link shared", { blocks: blockCount(recipe) });
              flash("link");
            }}
          >
            <MorphIcon icon={copied === "link" ? Check : LinkIcon} size={14} strokeWidth={2.2} spring="snappy" reducedMotion="user" />
            {copied === "link" ? "Link copied" : "Share link"}
          </button>
        </div>
      </header>

      <div className="st-studio-body">
        <aside className="st-palette" aria-label="Blocks">
          <p className="st-palette-intro">Click a block to add it to the selected trigger, or drag it where it should go.</p>
          {CATEGORIES.map(category => (
            <section key={category.key} className="st-palette-group">
              <h2 data-cat={category.key}>{category.name}</h2>
              <div className="st-palette-blocks">
                {category.key === "when"
                  ? TRIGGERS.map(trigger => {
                      const key = `trigger:${trigger.kind}`;
                      return (
                        <button
                          type="button"
                          key={trigger.kind}
                          className="st-palette-block"
                          data-cat="when"
                          data-dragging={drag?.source === key && !drag.leaving ? "" : undefined}
                          data-returning={returning === key ? "" : undefined}
                          title={trigger.hint}
                          onPointerDown={event => beginPointer(event, { type: "trigger", kind: trigger.kind }, key)}
                          onClick={() => {
                            if (suppressClick.current) return;
                            addLane(trigger.kind);
                            track("Studio trigger added", { trigger: trigger.kind, via: "click" });
                          }}
                        >
                          <strong>{trigger.name}</strong>
                        </button>
                      );
                    })
                  : BLOCKS.filter(block => block.category === category.key).map(block => {
                      const key = `block:${block.kind}`;
                      return (
                        <button
                          type="button"
                          key={block.kind}
                          className="st-palette-block"
                          data-cat={block.category}
                          data-dragging={drag?.source === key && !drag.leaving ? "" : undefined}
                          data-returning={returning === key ? "" : undefined}
                          title={block.hint}
                          onPointerDown={event => beginPointer(event, { type: "new", kind: block.kind }, key)}
                          onClick={() => {
                            if (suppressClick.current) return;
                            insertStep(makeStep(block.kind), activeLane);
                            track("Studio block added", { block: block.kind, via: "click" });
                          }}
                        >
                          <strong>{block.name}</strong>
                          <span>{block.hint}</span>
                        </button>
                      );
                    })}
              </div>
            </section>
          ))}
        </aside>

        <main className="st-canvas" ref={canvasRef}>
          <ElementCard recipe={recipe} commit={commit} />

          {recipe.lanes.map(lane => {
            const steps = lane.steps.filter(step => step.id !== moving);
            const slotAt = drag && !drag.leaving && drag.payload.type !== "trigger" && drag.over?.laneId === lane.id ? drag.over.index : -1;
            const rows: ReactNode[] = steps.map((step, index) => (
              <StepRow
                key={step.id}
                step={step}
                index={index}
                onPointerDown={event => beginPointer(event, { type: "move", laneId: lane.id, stepId: step.id }, step.id)}
                onChange={(change, merge) =>
                  commit(draft => {
                    const target = laneFor(draft, lane.id)?.steps.find(item => item.id === step.id);
                    if (target) change(target);
                  }, merge)
                }
                onRemove={() =>
                  commit(draft => {
                    const target = laneFor(draft, lane.id);
                    if (!target) return;
                    target.steps = target.steps.filter(item => item.id !== step.id);
                    if (target.steps[0]) target.steps[0].together = false;
                  })
                }
                onMove={delta =>
                  commit(draft => {
                    const target = laneFor(draft, lane.id);
                    if (!target) return;
                    const at = target.steps.findIndex(item => item.id === step.id);
                    const to = at + delta;
                    if (to < 0 || to >= target.steps.length) return;
                    const [moved] = target.steps.splice(at, 1);
                    target.steps.splice(to, 0, moved);
                    target.steps[0].together = false;
                  })
                }
              />
            ));
            if (slotAt >= 0) {
              rows.splice(
                slotAt,
                0,
                <div key="slot" className="st-slot" data-flip="slot" style={{ width: drag?.width || 240, height: drag?.height || 40 }} aria-hidden="true" />,
              );
            }
            return (
              <section
                key={lane.id}
                data-lane={lane.id}
                className={`st-lane${lane.id === activeLane ? " st-is-active" : ""}`}
                onPointerDown={() => setActiveLane(lane.id)}
                onFocus={() => setActiveLane(lane.id)}
              >
                <div className="st-hat" data-cat="when" data-flip={`hat:${lane.id}`}>
                  <button type="button" className="st-hat-play" onClick={() => play(lane)} aria-label={`Play “${TRIGGER_NAME[lane.trigger]}”`} title="Play">
                    <Glyph name="Play" size={12} strokeWidth={2.6} />
                  </button>
                  <span className="st-word">When</span>
                  <select
                    className="st-pill"
                    value={lane.trigger}
                    aria-label="Trigger"
                    onChange={event => {
                      const trigger = event.target.value as TriggerKind;
                      commit(draft => {
                        const target = laneFor(draft, lane.id);
                        if (!target) return;
                        target.trigger = trigger;
                        if (trigger === "hold") target.holdMs ??= 900;
                      });
                    }}
                  >
                    {TRIGGERS.map(trigger => (
                      <option key={trigger.kind} value={trigger.kind}>
                        {trigger.name.replace(/^When /, "")}
                      </option>
                    ))}
                  </select>
                  {lane.trigger === "hold" && (
                    <>
                      <span className="st-word">for</span>
                      <NumberPill
                        field={{ key: "holdMs", type: "number", min: 200, max: 4000, step: 50, unit: "ms" }}
                        value={lane.holdMs ?? 900}
                        onChange={value => commit(draft => void (laneFor(draft, lane.id)!.holdMs = Number(value)), `${lane.id}:hold`)}
                      />
                    </>
                  )}
                  <button
                    type="button"
                    className="st-hat-remove"
                    aria-label={`Remove “${TRIGGER_NAME[lane.trigger]}”`}
                    onClick={() => commit(draft => void (draft.lanes = draft.lanes.filter(item => item.id !== lane.id)))}
                  >
                    <Glyph name="X" size={14} />
                  </button>
                </div>
                <div className="st-stack" data-stack>
                  {rows}
                  {!steps.length && slotAt < 0 && (
                    <p className="st-stack-empty" data-flip={`empty:${lane.id}`}>
                      Drag blocks here, or click one in the palette.
                    </p>
                  )}
                </div>
              </section>
            );
          })}

          {drag?.payload.type === "trigger" && drag.overCanvas && !drag.leaving && (
            <div className="st-slot st-slot--lane" data-flip="slot" style={{ width: drag.width || 220, height: drag.height }} aria-hidden="true" />
          )}

          <div className="st-add-lane" data-flip="add-lane">
            <span>Add a trigger</span>
            {TRIGGERS.map(trigger => (
              <button type="button" key={trigger.kind} className="st-add-lane-chip" disabled={triggersUsed.has(trigger.kind)} onClick={() => {
                  addLane(trigger.kind);
                  track("Studio trigger added", { trigger: trigger.kind, via: "chip" });
                }}>
                <Glyph name="Plus" size={12} strokeWidth={2.4} />
                {trigger.name.replace(/^When /, "")}
              </button>
            ))}
          </div>
        </main>

        <section className="st-side" aria-label="Preview and code">
          <div className="st-panel st-preview-panel">
            <div className="st-panel-head">
              <span className="st-panel-title">Preview</span>
              <div className="st-panel-actions">
                <div className="st-segmented" role="group" aria-label="Preview theme">
                  {(["dark", "light"] as const).map(value => (
                    <button type="button" key={value} aria-pressed={scheme === value} onClick={() => setScheme(value)} aria-label={value === "dark" ? "Dark stage" : "Light stage"}>
                      <Glyph name={value === "dark" ? "Moon" : "Sun"} size={13} />
                    </button>
                  ))}
                </div>
                <button type="button" className="st-icon-button" onClick={() => setReplay(value => value + 1)} aria-label="Replay">
                  <Glyph name="RotateCcw" size={14} />
                </button>
              </div>
            </div>
            <div className="st-stage" data-scheme={scheme}>
              <Preview
                code={generated.traced}
                css={generated.css}
                name={generated.componentName}
                scheme={scheme}
                replay={replay}
                trace={trace}
                handle={previewRef}
              />
            </div>
            <p className="st-stage-hint">{tryHints.length ? `Try it: ${tryHints.join(" · ")}, or press ▶ on a trigger` : "Add blocks to a trigger to bring it to life."}</p>
          </div>

          <div className="st-panel st-code-panel">
            <div className="st-panel-head">
              <div className="st-tabs" role="tablist">
                {(["component", "styles"] as const).map(value => (
                  <button type="button" role="tab" key={value} aria-selected={file === value} onClick={() => setFile(value)}>
                    {value === "styles" ? "styles.css" : `component.${language === "ts" ? "tsx" : "jsx"}`}
                  </button>
                ))}
              </div>
              <div className="st-panel-actions">
                <div className="st-segmented" role="group" aria-label="Language">
                  {(["ts", "js"] as const).map(value => (
                    <button type="button" key={value} aria-pressed={language === value} onClick={() => setLanguage(value)}>
                      {value.toUpperCase()}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  className="st-studio-button st-studio-button--small"
                  onClick={async () => {
                    await navigator.clipboard?.writeText(code);
                    track("Studio code copied", { file: fileName, blocks: blockCount(recipe) });
                    flash("code");
                  }}
                  aria-label={`Copy ${fileName}`}
                >
                  <MorphIcon icon={copied === "code" ? Check : Copy} size={13} strokeWidth={2.2} spring="snappy" reducedMotion="user" />
                  {copied === "code" ? "Copied" : "Copy"}
                </button>
              </div>
            </div>
            <Highlight theme={codeTheme} code={code.trimEnd()} language={file === "styles" ? "css" : language === "ts" ? "tsx" : "jsx"}>
              {({ tokens, getLineProps, getTokenProps }) => (
                <pre className="st-code">
                  {tokens.map((line, index) => {
                    const { className, style } = getLineProps({ line });
                    return (
                      <span key={index} className={`${className} st-code-line`} style={style}>
                        <i>{index + 1}</i>
                        <code>
                          {line.map((token, tokenIndex) => {
                            const { className: tokenClass, style: tokenStyle, children } = getTokenProps({ token });
                            return (
                              <span key={tokenIndex} className={tokenClass} style={tokenStyle}>
                                {children}
                              </span>
                            );
                          })}
                        </code>
                      </span>
                    );
                  })}
                </pre>
              )}
            </Highlight>
            <p className="st-code-note">
              Needs <code>morphicons</code> and <code>lucide</code>: <code>npm i morphicons lucide</code>
            </p>
          </div>
        </section>
      </div>

      {drag && (
        <div ref={ghostRef} className={`st-ghost${drag.leaving ? " is-leaving" : ""}`} aria-hidden="true">
          {drag.payload.type === "trigger" ? (
            <div className="st-hat" data-cat="when">
              <span className="st-hat-play">
                <Glyph name="Play" size={12} strokeWidth={2.6} />
              </span>
              <span className="st-word">When</span>
              <span className="st-pill">{TRIGGER_NAME[drag.payload.kind].replace(/^When /, "")}</span>
            </div>
          ) : drag.step ? (
            <StepRow step={drag.step} index={drag.payload.type === "move" && drag.step.together ? 1 : 0} ghost />
          ) : null}
        </div>
      )}
    </div>
  );
}

/* ---------- the element being designed ---------- */

function ElementCard({ recipe, commit }: { recipe: Recipe; commit: (change: (draft: Recipe) => void, merge?: string) => void }) {
  const el = recipe.element;
  const set = (change: (element: Recipe["element"]) => void, merge?: string) => commit(draft => change(draft.element), merge);
  return (
    <section className="st-element-card" aria-label="Element">
      <div className="st-element-row">
        <span className="st-element-label">Element</span>
        <div className="st-segmented" role="group" aria-label="Element kind">
          {(["button", "icon"] as const).map(kind => (
            <button type="button" key={kind} aria-pressed={el.kind === kind} onClick={() => set(element => void (element.kind = kind))}>
              {kind === "button" ? "Button" : "Icon only"}
            </button>
          ))}
        </div>
        <div className="st-segmented" role="group" aria-label="Style">
          {(["solid", "soft", "outline"] as const).map(variant => (
            <button type="button" key={variant} aria-pressed={el.variant === variant} onClick={() => set(element => void (element.variant = variant))}>
              {variant[0].toUpperCase() + variant.slice(1)}
            </button>
          ))}
        </div>
      </div>
      <div className="st-element-row">
        <label className="st-element-field">
          <span>{el.kind === "icon" ? "Accessible name" : "Text"}</span>
          <input
            className="st-pill st-pill--text"
            value={el.label}
            size={Math.max(6, el.label.length)}
            onChange={event => {
              const value = event.target.value;
              set(element => void (element.label = value), "element:label");
            }}
          />
        </label>
        <span className="st-element-field">
          <span>Icon</span>
          <IconPicker value={el.icon} onChange={name => set(element => void (element.icon = name))} />
        </span>
        {el.kind === "button" && (
          <div className="st-segmented" role="group" aria-label="Icon side">
            {(["start", "end"] as const).map(side => (
              <button type="button" key={side} aria-pressed={el.iconSide === side} onClick={() => set(element => void (element.iconSide = side))}>
                Icon {side === "start" ? "first" : "last"}
              </button>
            ))}
          </div>
        )}
        <div className="st-swatches" role="radiogroup" aria-label="Color">
          {TONES.map(tone => (
            <button
              type="button"
              key={tone.value}
              role="radio"
              aria-checked={el.tone === tone.value}
              aria-label={tone.label}
              title={tone.label}
              style={{ background: tone.swatch }}
              onClick={() => set(element => void (element.tone = tone.value))}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- one block in a stack ---------- */

function StepRow({
  step, index, ghost = false, onPointerDown, onChange, onRemove, onMove,
}: {
  step: Step;
  index: number;
  ghost?: boolean;
  onPointerDown?: (event: ReactPointerEvent<HTMLDivElement>) => void;
  onChange?: (change: (step: Step) => void, merge?: string) => void;
  onRemove?: () => void;
  onMove?: (delta: number) => void;
}) {
  const def = BLOCK[step.kind];
  const setParam = (key: string, value: ParamValue) => onChange?.(target => void (target.params[key] = value), `${step.id}:${key}`);

  return (
    <div
      data-step={ghost ? undefined : ""}
      data-flip={ghost ? undefined : step.id}
      className={`st-step${step.together && index > 0 ? " st-is-together" : ""}`}
      data-cat={def.category}
      onPointerDown={onPointerDown}
    >
      <span
        className="st-grip"
        role="button"
        tabIndex={ghost ? -1 : 0}
        aria-label={`Move ${def.name}. Drag, or use Alt and the arrow keys.`}
        onKeyDown={event => {
          if (event.altKey && event.key === "ArrowUp") { event.preventDefault(); onMove?.(-1); }
          if (event.altKey && event.key === "ArrowDown") { event.preventDefault(); onMove?.(1); }
        }}
      >
        <Glyph name="GripVertical" size={14} />
      </span>
      {index > 0 && (
        <button
          type="button"
          className="st-joiner"
          aria-pressed={Boolean(step.together)}
          tabIndex={ghost ? -1 : undefined}
          title={step.together ? "Runs at the same time as the block above. Click to run after it." : "Runs after the block above. Click to run at the same time."}
          onClick={() => onChange?.(target => void (target.together = !target.together))}
        >
          {step.together ? "with" : "then"}
        </button>
      )}
      <span className="st-sentence">
        {def.parts.map((part, partIndex) =>
          typeof part === "string" ? (
            <span key={partIndex} className="st-word">
              {part}
            </span>
          ) : (
            <FieldControl key={part.key} field={part} value={step.params[part.key]} onChange={value => setParam(part.key, value)} />
          ),
        )}
      </span>
      {!ghost && (
        <button type="button" className="st-step-remove" aria-label={`Remove ${def.name}`} onClick={onRemove}>
          <Glyph name="X" size={13} />
        </button>
      )}
    </div>
  );
}

function FieldControl({ field, value, onChange }: { field: Field; value: ParamValue; onChange: (value: ParamValue) => void }): ReactNode {
  switch (field.type) {
    case "number":
      return <NumberPill field={field} value={value} onChange={onChange} />;
    case "select":
      return (
        <select className="st-pill" value={String(value)} onChange={event => onChange(event.target.value)} aria-label={field.key}>
          {field.options.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      );
    case "text":
      return (
        <input
          className="st-pill st-pill--text"
          value={String(value ?? "")}
          size={Math.max(4, String(value ?? "").length)}
          onChange={event => onChange(event.target.value)}
          aria-label="Text"
        />
      );
    case "icon":
      return <IconPicker value={String(value)} onChange={onChange} />;
    case "tone": {
      const swatch = TONES.find(tone => tone.value === value)?.swatch;
      return (
        <span className="st-tone-pick">
          <i style={{ background: swatch }} aria-hidden="true" />
          <select className="st-pill" value={String(value)} onChange={event => onChange(event.target.value)} aria-label="Color">
            {TONES.map(tone => (
              <option key={tone.value} value={tone.value}>
                {tone.label.toLowerCase()}
              </option>
            ))}
          </select>
        </span>
      );
    }
  }
}

function NumberPill({ field, value, onChange }: { field: Extract<Field, { type: "number" }>; value: ParamValue; onChange: (value: ParamValue) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? String(value);
  return (
    <span className="st-pill st-pill--num">
      <input
        type="number"
        inputMode="decimal"
        min={field.min}
        max={field.max}
        step={field.step}
        value={shown}
        style={{ width: `${Math.max(2, shown.length) + 0.6}ch` }}
        aria-label={field.unit ? `${field.key} in ${field.unit}` : field.key}
        onChange={event => {
          setDraft(event.target.value);
          const next = Number(event.target.value);
          if (event.target.value !== "" && Number.isFinite(next)) onChange(Math.min(field.max, Math.max(field.min, next)));
        }}
        onBlur={() => setDraft(null)}
      />
      {field.unit && <span className="st-unit">{field.unit}</span>}
    </span>
  );
}
