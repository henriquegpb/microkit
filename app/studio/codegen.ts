import type { Lane, Recipe, Step, Tone, TriggerKind } from "./blocks";

/*
 * Turns a recipe into the files someone copies: one React component and its
 * stylesheet. The preview compiles and runs this same output, so what the
 * Studio shows is exactly what gets exported.
 *
 * Only what the recipe uses is emitted: a recipe with no badge has no count
 * state, no badge markup and no badge CSS.
 */

export type Generated = { componentName: string; className: string; tsx: string; jsx: string; css: string; traced: string };

const TONE_CSS: Record<Tone, string> = {
  neutral: "--accent: light-dark(#18181b, #f4f4f5);\n  --on-accent: light-dark(#ffffff, #18181b);",
  brand: "--accent: light-dark(#ea580c, #f97316);\n  --on-accent: #ffffff;",
  success: "--accent: light-dark(#16a34a, #22c55e);\n  --on-accent: light-dark(#ffffff, #052e16);",
  danger: "--accent: light-dark(#dc2626, #ef4444);\n  --on-accent: #ffffff;",
  info: "--accent: light-dark(#2563eb, #3b82f6);\n  --on-accent: #ffffff;",
};

const HANDLER: Record<Exclude<TriggerKind, "load">, string> = {
  click: "handleClick",
  hover: "handleHover",
  leave: "handleLeave",
  press: "handlePress",
  release: "handleRelease",
  hold: "handleHold",
};

const CHANNEL: Record<Exclude<TriggerKind, "load">, string> = {
  click: "click",
  hover: "hover",
  leave: "hover",
  press: "press",
  release: "press",
  hold: "hold",
};

const words = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, "$1 $2").split(/[^A-Za-z0-9]+/).filter(Boolean);

export function componentNameOf(name: string) {
  const pascal = words(name).map(word => word[0].toUpperCase() + word.slice(1)).join("");
  return /^[A-Z]/.test(pascal) ? pascal : `Interaction${pascal}`;
}

export function classNameOf(name: string) {
  const kebab = words(name).map(word => word.toLowerCase()).join("-");
  return /^[a-z]/.test(kebab) ? kebab : `interaction-${kebab || "x"}`;
}

const indent = (text: string, depth: number) =>
  text.split("\n").map(line => (line ? " ".repeat(depth) + line : line)).join("\n");

const num = (value: unknown) => {
  const n = Number(value);
  return Number.isFinite(n) ? String(Math.round(n * 1000) / 1000) : "0";
};

const str = (value: unknown) => JSON.stringify(String(value ?? ""));

type Use = {
  iconState: boolean;
  label: boolean;
  tone: boolean;
  spinner: boolean;
  badge: boolean;
  hold: boolean;
  rootRef: boolean;
  iconRef: boolean;
  confetti: boolean;
  helpers: Set<string>;
  icons: Set<string>;
  tones: Set<Tone>;
};

function analyse(recipe: Recipe): Use {
  const use: Use = {
    iconState: false, label: false, tone: false, spinner: false, badge: false, hold: false,
    rootRef: false, iconRef: false, confetti: false,
    helpers: new Set(), icons: new Set([recipe.element.icon]), tones: new Set([recipe.element.tone]),
  };
  for (const lane of recipe.lanes) {
    if (lane.trigger === "hold" && lane.steps.length) use.hold = true;
    for (const step of lane.steps) {
      const p = step.params;
      const onIcon = p.target === "icon";
      switch (step.kind) {
        case "squish": case "pop": case "shake": case "wiggle": case "bounce": case "nudge": case "spin":
          use.helpers.add("play").add(step.kind);
          if (onIcon) use.iconRef = true; else use.rootRef = true;
          break;
        case "ring":
          use.helpers.add("ring");
          use.rootRef = true;
          break;
        case "burst":
          use.helpers.add("burst");
          use.rootRef = true;
          if (onIcon) use.iconRef = true;
          if (p.colors === "confetti") use.confetti = true;
          break;
        case "icon":
          use.iconState = true;
          use.icons.add(String(p.icon));
          break;
        case "text":
          use.label = true;
          break;
        case "tone":
          use.tone = true;
          use.tones.add(p.tone as Tone);
          break;
        case "spinner":
          use.iconState = true;
          use.spinner = true;
          use.icons.add("LoaderCircle");
          break;
        case "badge":
          use.badge = true;
          break;
        case "wait":
          use.helpers.add("wait");
          break;
      }
    }
  }
  if ([...use.helpers].some(helper => helper !== "wait")) use.helpers.add("reduceMotion");
  return use;
}

/** Steps that run together form a group; groups run one after another. */
function groupsOf(steps: Step[]) {
  const groups: Step[][] = [];
  for (const step of steps) {
    if (step.together && groups.length) groups[groups.length - 1].push(step);
    else groups.push([step]);
  }
  return groups;
}

function stepCode(step: Step, recipe: Recipe, use: Use): { sync: string[]; wait?: string } {
  const p = step.params;
  const el = p.target === "icon" ? "iconRef.current" : "rootRef.current";
  const ms = num(p.ms);
  switch (step.kind) {
    case "squish": return { sync: [], wait: `squish(${el}, ${num(p.amount)}, ${ms})` };
    case "pop": return { sync: [], wait: `pop(${el}, ${num(p.amount)}, ${ms})` };
    case "shake": return { sync: [], wait: `shake(${el}, ${num(p.px)}, ${ms})` };
    case "wiggle": return { sync: [], wait: `wiggle(${el}, ${num(p.deg)}, ${ms})` };
    case "bounce": return { sync: [], wait: `bounce(${el}, ${num(p.px)}, ${ms})` };
    case "spin": return { sync: [], wait: `spin(${el}, ${num(p.turns)}, ${ms})` };
    case "nudge": {
      const px = Number(p.px) || 0;
      const [x, y] = p.dir === "left" ? [-px, 0] : p.dir === "up" ? [0, -px] : p.dir === "down" ? [0, px] : [px, 0];
      return { sync: [], wait: `nudge(${el}, ${x}, ${y}, ${ms})` };
    }
    case "ring": return { sync: [`ring(rootRef.current, ${ms});`] };
    case "burst":
      return { sync: [`burst(rootRef.current, ${el}, ${num(p.count)}${p.colors === "confetti" ? ", CONFETTI" : ""});`] };
    case "icon": return { sync: [`setIcon(${p.icon});`, ...(use.spinner ? ["setSpinning(false);"] : [])] };
    case "text": return { sync: [`setLabel(${str(p.text)});`] };
    case "tone": return { sync: [`setTone(${str(p.tone)});`] };
    case "spinner": return { sync: ["setIcon(LoaderCircle);", "setSpinning(true);"] };
    case "badge": return { sync: [p.op === "clear" ? "setCount(0);" : "setCount(count => count + 1);"] };
    case "wait": return { sync: [], wait: `wait(${ms})` };
    case "vibrate": return { sync: [`navigator.vibrate?.(${num(p.ms)});`] };
    case "reset": {
      const lines: string[] = [];
      if (use.iconState) lines.push(`setIcon(${recipe.element.icon});`);
      if (use.spinner) lines.push("setSpinning(false);");
      if (use.label) lines.push(`setLabel(${str(recipe.element.label)});`);
      if (use.tone) lines.push(`setTone(${str(recipe.element.tone)});`);
      return { sync: lines };
    }
  }
}

/**
 * The body of one lane, plus whether it awaits anything (and so needs `alive`).
 * With `trace`, the preview's copy also reports which blocks are running, so
 * the Studio can light them up; the exported copy never carries those calls.
 */
function laneBody(lane: Lane, recipe: Recipe, use: Use, trace: boolean) {
  const groups = groupsOf(lane.steps);
  const lines: string[] = [];
  const done = trace ? `__trace(${str(lane.id)}, null)` : "";
  let awaits = false;
  groups.forEach((group, index) => {
    if (trace) lines.push(`__trace(${str(lane.id)}, ${JSON.stringify(group.map(step => step.id))});`);
    const codes = group.map(step => stepCode(step, recipe, use));
    for (const code of codes) lines.push(...code.sync);
    const waits = codes.flatMap(code => (code.wait ? [code.wait] : []));
    if (waits.length === 1) lines.push(`await ${waits[0]};`);
    if (waits.length > 1) lines.push(`await Promise.all([\n${waits.map(wait => `  ${wait},`).join("\n")}\n]);`);
    if (waits.length) {
      awaits = true;
      if (index < groups.length - 1) lines.push(trace ? `if (!alive()) return ${done};` : "if (!alive()) return;");
    }
  });
  if (trace) lines.push(`${done};`);
  return { code: lines.join("\n"), awaits };
}

function helperSource(use: Use, ts: boolean) {
  const t = (annotation: string) => (ts ? annotation : "");
  const El = t(": HTMLElement | null");
  const N = t(": number");
  const out: string[] = [];
  const has = (name: string) => use.helpers.has(name);

  if (use.confetti) out.push(`const CONFETTI = ["#f97316", "#facc15", "#22c55e", "#3b82f6", "#ec4899"];`);
  if (has("reduceMotion")) out.push(`const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;`);
  if (has("wait")) out.push(`const wait = (ms${N}) => new Promise${t("<void>")}(resolve => setTimeout(resolve, ms));`);
  if (has("play")) {
    out.push(`/* Additive, so two motions on the same element combine instead of cutting each other off. */
function play(el${El}, keyframes${t(": Keyframe[]")}, duration${N}, easing = "linear")${t(": Promise<void>")} {
  if (!el || reduceMotion()) return Promise.resolve();
  return el.animate(keyframes, { duration, easing, composite: "add" }).finished.then(
    () => undefined,
    () => undefined,
  );
}`);
  }
  if (has("squish")) {
    out.push(`const squish = (el${El}, amount${N}, duration${N}) =>
  play(el, [
    { transform: "scale(1)", easing: "cubic-bezier(0.3, 0, 0.6, 1)" },
    { transform: \`scale(\${amount})\`, offset: 0.3, easing: "cubic-bezier(0.25, 1.6, 0.45, 1)" },
    { transform: "scale(1)" },
  ], duration);`);
  }
  if (has("pop")) {
    out.push(`const pop = (el${El}, amount${N}, duration${N}) =>
  play(el, [
    { transform: "scale(1)", easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" },
    { transform: \`scale(\${amount})\`, offset: 0.35, easing: "cubic-bezier(0.3, 1.5, 0.5, 1)" },
    { transform: "scale(1)" },
  ], duration);`);
  }
  if (has("shake")) {
    out.push(`const shake = (el${El}, px${N}, duration${N}) =>
  play(el, [0, -1, 1, -0.7, 0.6, -0.3, 0].map(f => ({ transform: \`translateX(\${f * px}px)\` })), duration, "ease-out");`);
  }
  if (has("wiggle")) {
    out.push(`const wiggle = (el${El}, deg${N}, duration${N}) =>
  play(el, [0, 1, -0.8, 0.55, -0.3, 0.12, 0].map(f => ({ transform: \`rotate(\${f * deg}deg)\` })), duration, "ease-out");`);
  }
  if (has("bounce")) {
    out.push(`const bounce = (el${El}, px${N}, duration${N}) =>
  play(el, [
    { transform: "translateY(0)", easing: "cubic-bezier(0.2, 0.6, 0.35, 1)" },
    { transform: \`translateY(\${-px}px)\`, offset: 0.35, easing: "cubic-bezier(0.6, 0, 0.8, 0.4)" },
    { transform: "translateY(0)", offset: 0.7, easing: "ease-out" },
    { transform: \`translateY(\${-px * 0.25}px)\`, offset: 0.85, easing: "ease-in" },
    { transform: "translateY(0)" },
  ], duration);`);
  }
  if (has("nudge")) {
    out.push(`const nudge = (el${El}, x${N}, y${N}, duration${N}) =>
  play(el, [
    { transform: "translate(0, 0)", easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" },
    { transform: \`translate(\${x}px, \${y}px)\`, offset: 0.45, easing: "cubic-bezier(0.4, 0, 0.2, 1)" },
    { transform: "translate(0, 0)" },
  ], duration);`);
  }
  if (has("spin")) {
    out.push(`const spin = (el${El}, turns${N}, duration${N}) =>
  play(el, [{ transform: "rotate(0deg)" }, { transform: \`rotate(\${turns * 360}deg)\` }], duration, "cubic-bezier(0.6, 0, 0.2, 1)");`);
  }
  if (has("ring")) {
    out.push(`function ring(el${El}, duration${N}) {
  if (!el || reduceMotion()) return;
  const halo = document.createElement("span");
  halo.style.cssText = "position:absolute;inset:-1px;border:2px solid var(--accent);border-radius:inherit;pointer-events:none";
  el.append(halo);
  halo
    .animate([{ inset: "-1px", opacity: 0.7 }, { inset: "-10px", opacity: 0 }], {
      duration,
      easing: "cubic-bezier(0.2, 0.7, 0.3, 1)",
    })
    .finished.then(() => halo.remove(), () => halo.remove());
}`);
  }
  if (has("burst")) {
    out.push(`/* Dots live on the button, not on what they fly from, so a motion on the icon does not carry them. */
function burst(host${El}, from${El}, count${N}, colors = ["var(--accent)"]) {
  if (!host || !from || reduceMotion()) return;
  const box = host.getBoundingClientRect();
  const origin = from.getBoundingClientRect();
  const x = origin.left + origin.width / 2 - box.left - host.clientLeft;
  const y = origin.top + origin.height / 2 - box.top - host.clientTop;
  for (let i = 0; i < count; i++) {
    const dot = document.createElement("span");
    const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    const distance = 16 + Math.random() * 16;
    const size = 3 + Math.random() * 3;
    dot.style.cssText = \`position:absolute;left:\${x - size / 2}px;top:\${y - size / 2}px;width:\${size}px;height:\${size}px;border-radius:50%;background:\${colors[i % colors.length]};pointer-events:none\`;
    host.append(dot);
    dot
      .animate(
        [
          { transform: "translate(0, 0) scale(1)", opacity: 1 },
          { transform: \`translate(\${Math.cos(angle) * distance}px, \${Math.sin(angle) * distance}px) scale(0.2)\`, opacity: 0 },
        ],
        { duration: 520 + Math.random() * 260, easing: "cubic-bezier(0.15, 0.7, 0.3, 1)" },
      )
      .finished.then(() => dot.remove(), () => dot.remove());
  }
}`);
  }
  return out.join("\n\n");
}

function component(recipe: Recipe, use: Use, ts: boolean, componentName: string, cls: string, trace = false) {
  const t = (annotation: string) => (ts ? annotation : "");
  const el = recipe.element;
  const lanes = recipe.lanes.filter(lane => lane.steps.length);
  const runLanes = lanes.filter(lane => lane.trigger !== "load");
  const loadLanes = lanes.filter(lane => lane.trigger === "load");
  const bodies = new Map(lanes.map(lane => [lane.id, laneBody(lane, recipe, use, trace)]));
  const needsBegin = runLanes.some(lane => bodies.get(lane.id)?.awaits);
  const hooks: string[] = [];
  if (loadLanes.length || use.hold) hooks.push("useEffect");
  if (use.rootRef || use.iconRef || needsBegin || use.hold) hooks.push("useRef");
  if (use.iconState || use.label || use.tone || use.badge || use.hold || use.spinner) hooks.push("useState");

  const imports = [
    `"use client";`,
    "",
    ...(hooks.length ? [`import { ${hooks.join(", ")} } from "react";`] : []),
    `import { MorphIcon } from "morphicons/react";`,
    `import { ${[...use.icons].sort().join(", ")} } from "lucide";`,
    `import "./styles.css";`,
  ];

  const body: string[] = [];
  if (use.rootRef) body.push(`const rootRef = useRef${t("<HTMLButtonElement>")}(null);`);
  if (use.iconRef) body.push(`const iconRef = useRef${t("<HTMLSpanElement>")}(null);`);
  if (use.iconState) body.push(`const [icon, setIcon] = useState(${el.icon});`);
  if (use.spinner) body.push("const [spinning, setSpinning] = useState(false);");
  if (use.label) body.push(`const [label, setLabel] = useState(${str(el.label)});`);
  if (use.tone) body.push(`const [tone, setTone] = useState(${str(el.tone)});`);
  if (use.badge) body.push("const [count, setCount] = useState(0);");
  if (use.hold) {
    body.push("const [holding, setHolding] = useState(false);");
    body.push("const holdTimer = useRef(0);");
  }
  if (needsBegin) {
    body.push(`const runs = useRef${t("<Record<string, number>>")}({});`);
    body.push(`
/* A new run on the same channel retires the old one, so a fast second tap restarts cleanly. */
function begin(channel${t(": string")}) {
  const run = (runs.current[channel] ?? 0) + 1;
  runs.current[channel] = run;
  return () => runs.current[channel] === run;
}`);
  }

  for (const lane of loadLanes) {
    const { code, awaits } = bodies.get(lane.id)!;
    body.push(`
useEffect(() => {
  let cancelled = false;
${awaits ? "  const alive = () => !cancelled;\n" : ""}  async function run() {
${indent(code, 4)}
  }
  const frame = requestAnimationFrame(() => void run());
  return () => {
    cancelled = true;
    cancelAnimationFrame(frame);
  };
}, []);`);
  }

  const handlerNames = new Map<string, string>();
  const seen: Record<string, number> = {};
  for (const lane of runLanes) {
    const base = HANDLER[lane.trigger as Exclude<TriggerKind, "load">];
    seen[base] = (seen[base] ?? 0) + 1;
    const name = seen[base] > 1 ? `${base}${seen[base]}` : base;
    handlerNames.set(lane.id, name);
    const { code, awaits } = bodies.get(lane.id)!;
    const channel = CHANNEL[lane.trigger as Exclude<TriggerKind, "load">];
    body.push(`
${awaits ? "async " : ""}function ${name}() {
${awaits ? `  const alive = begin("${channel}");\n` : ""}${indent(code, 2)}
}`);
  }

  const holdLane = runLanes.find(lane => lane.trigger === "hold");
  if (use.hold && holdLane) {
    body.push(`
function startHold() {
  window.clearTimeout(holdTimer.current);
  setHolding(true);
  holdTimer.current = window.setTimeout(() => {
    setHolding(false);
    void ${handlerNames.get(holdLane.id)}();
  }, ${num(holdLane.holdMs ?? 900)});
}

function stopHold() {
  window.clearTimeout(holdTimer.current);
  setHolding(false);
}

useEffect(() => () => window.clearTimeout(holdTimer.current), []);`);
  }

  /* DOM events → what each one calls. */
  const on: Record<string, string[]> = {};
  const add = (event: string, call: string) => (on[event] ??= []).push(call);
  for (const lane of runLanes) {
    const name = handlerNames.get(lane.id)!;
    switch (lane.trigger) {
      case "click": add("onClick", `${name}()`); break;
      case "hover": add("onPointerEnter", `${name}()`); add("onFocusVisible", `${name}()`); break;
      case "leave": add("onPointerLeave", `${name}()`); add("onBlurAway", `${name}()`); break;
      case "press": add("onPointerDown", `${name}()`); add("onKeyDown", `${name}()`); break;
      case "release": add("onPointerUp", `${name}()`); add("onKeyUp", `${name}()`); break;
    }
  }
  if (use.hold) {
    add("onPointerDown", "startHold()");
    add("onPointerUp", "stopHold()");
    add("onPointerLeave", "stopHold()");
    add("onPointerCancel", "stopHold()");
    add("onKeyDown", "startHold()");
    add("onKeyUp", "stopHold()");
  }

  const calls = (list: string[]) => (list.length === 1 ? list[0] : `{\n    ${list.join(";\n    ")};\n  }`);
  const handler = (list: string[]) => {
    if (list.length === 1 && /^\w+\(\)$/.test(list[0])) return `{${list[0].slice(0, -2)}}`;
    return list.length === 1 ? `{() => ${list[0]}}` : `{() => {\n${list.map(call => `      ${call};`).join("\n")}\n    }}`;
  };
  const keyHandler = (list: string[], down: boolean) =>
    `{event => {\n      if ((event.key === " " || event.key === "Enter")${down ? " && !event.repeat" : ""}) {\n${list.map(call => `        ${call};`).join("\n")}\n      }\n    }}`;

  const attrs: string[] = [];
  if (use.rootRef) attrs.push("ref={rootRef}");
  attrs.push(`type="button"`);
  attrs.push(`className="${cls}${el.kind === "icon" ? ` ${cls}--icon` : ""}"`);
  attrs.push(use.tone ? "data-tone={tone}" : `data-tone="${el.tone}"`);
  attrs.push(`data-variant="${el.variant}"`);
  if (use.hold) attrs.push("data-holding={holding || undefined}");
  if (el.kind === "icon") attrs.push(use.label ? "aria-label={label}" : `aria-label=${str(el.label)}`);
  for (const event of ["onClick", "onPointerEnter", "onPointerLeave", "onPointerDown", "onPointerUp", "onPointerCancel"]) {
    if (on[event]) attrs.push(`${event}=${handler(on[event])}`);
  }
  if (on.onFocusVisible) {
    attrs.push(`onFocus={event => {\n      if (event.currentTarget.matches(":focus-visible")) ${calls(on.onFocusVisible)};\n    }}`);
  }
  if (on.onBlurAway) {
    attrs.push(`onBlur={event => {\n      if (!event.currentTarget.matches(":hover")) ${calls(on.onBlurAway)};\n    }}`);
  }
  if (on.onKeyDown) attrs.push(`onKeyDown=${keyHandler(on.onKeyDown, true)}`);
  if (on.onKeyUp) attrs.push(`onKeyUp=${keyHandler(on.onKeyUp, false)}`);
  if (use.hold) attrs.push("onContextMenu={event => event.preventDefault()}");

  const iconSize = el.kind === "icon" ? 18 : 16;
  const iconEl = `<span${use.iconRef ? " ref={iconRef}" : ""} className="${cls}__icon"${use.spinner ? " data-spinning={spinning || undefined}" : ""} aria-hidden="true">
  <MorphIcon icon={${use.iconState ? "icon" : el.icon}} size={${iconSize}} strokeWidth={2.2} spring="snappy" reducedMotion="user" />
</span>`;
  const labelEl = el.kind === "button"
    ? (use.label ? `<span key={label} className="${cls}__label">{label}</span>` : `<span className="${cls}__label">${el.label.replace(/[{}<>]/g, "")}</span>`)
    : "";
  const children: string[] = [];
  if (use.hold) children.push(`<span className="${cls}__fill" aria-hidden="true" />`);
  if (el.iconSide === "end" && labelEl) children.push(labelEl, iconEl);
  else children.push(iconEl, ...(labelEl ? [labelEl] : []));
  if (use.badge) {
    children.push(`{count > 0 && (
  <span key={count} className="${cls}__badge">
    {count > 9 ? "9+" : count}
  </span>
)}`);
  }
  if (use.label) {
    children.push(`<span className="${cls}__status" aria-live="polite">
  {label === ${str(el.label)} ? "" : label}
</span>`);
  }

  const jsx = `return (
  <button
${attrs.map(attr => indent(attr, 4)).join("\n")}
  >
${children.map(child => indent(child, 4)).join("\n")}
  </button>
);`;

  const helpers = helperSource(use, ts);
  return [
    imports.join("\n"),
    helpers,
    `export function ${componentName}() {\n${indent(body.join("\n").trim(), 2)}\n\n${indent(jsx, 2)}\n}`,
  ].filter(Boolean).join("\n\n") + "\n";
}

function stylesheet(recipe: Recipe, use: Use, cls: string) {
  const el = recipe.element;
  const out: string[] = [];
  out.push(`.${cls} {
  ${TONE_CSS[el.tone]}
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 40px;
  padding: 0 16px;
  border: 1px solid transparent;
  border-radius: 10px;
  font: 500 14px/1 ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  letter-spacing: -0.01em;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
  transition:
    background-color 0.25s ease,
    border-color 0.25s ease,
    color 0.25s ease;
}`);
  if (el.kind === "icon") {
    out.push(`.${cls}--icon {
  width: 40px;
  padding: 0;
  border-radius: 999px;
}`);
  }
  for (const tone of use.tones) {
    if (tone === el.tone) continue;
    out.push(`.${cls}[data-tone="${tone}"] {
  ${TONE_CSS[tone]}
}`);
  }
  if (el.variant === "solid") {
    out.push(`.${cls}[data-variant="solid"] {
  background: var(--accent);
  color: var(--on-accent);
}

.${cls}[data-variant="solid"]:hover {
  background: color-mix(in srgb, var(--accent) 88%, var(--on-accent));
}`);
  } else if (el.variant === "soft") {
    out.push(`.${cls}[data-variant="soft"] {
  background: color-mix(in srgb, var(--accent) 12%, transparent);
  color: var(--accent);
}

.${cls}[data-variant="soft"]:hover {
  background: color-mix(in srgb, var(--accent) 18%, transparent);
}`);
  } else {
    out.push(`.${cls}[data-variant="outline"] {
  border-color: color-mix(in srgb, var(--accent) 30%, transparent);
  background: transparent;
  color: var(--accent);
}

.${cls}[data-variant="outline"]:hover {
  border-color: color-mix(in srgb, var(--accent) 55%, transparent);
  background: color-mix(in srgb, var(--accent) 6%, transparent);
}`);
  }
  out.push(`.${cls}:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.${cls}__icon {
  position: relative;
  display: grid;
  place-items: center;
}

.${cls}__icon svg {
  display: block;
}`);
  if (use.spinner) {
    out.push(`.${cls}__icon[data-spinning] {
  animation: ${cls}-spin 0.8s linear infinite;
}

/* "from" is spelled out: without it the turn can interpolate as a matrix and never visibly rotate. */
@keyframes ${cls}-spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}`);
  }
  if (use.label) {
    out.push(`.${cls}__label {
  animation: ${cls}-text-in 0.26s cubic-bezier(0.2, 0.8, 0.2, 1);
}

@keyframes ${cls}-text-in {
  from {
    opacity: 0;
    transform: translateY(3px);
    filter: blur(2px);
  }
}

.${cls}__status {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}`);
  }
  if (use.badge) {
    out.push(`.${cls}__badge {
  position: absolute;
  top: -6px;
  right: -6px;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  border-radius: 999px;
  background: #ef4444;
  box-shadow: 0 0 0 2px light-dark(#ffffff, #0b0c0e);
  color: #ffffff;
  font: 600 11px/18px ui-sans-serif, system-ui, sans-serif;
  text-align: center;
  animation: ${cls}-badge-in 0.42s cubic-bezier(0.3, 1.6, 0.5, 1);
}

@keyframes ${cls}-badge-in {
  from { transform: scale(0.3); opacity: 0; }
}`);
  }
  if (use.hold) {
    const holdLane = recipe.lanes.find(lane => lane.trigger === "hold");
    out.push(`/* The fill is the promise: it shows how long is left, and drains back if let go early. */
.${cls}__fill {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: color-mix(in srgb, var(--accent) 22%, transparent);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.28s cubic-bezier(0.2, 0.8, 0.2, 1);
  pointer-events: none;
}

.${cls}[data-holding] .${cls}__fill {
  transform: scaleX(1);
  transition: transform ${num(holdLane?.holdMs ?? 900)}ms linear;
}

.${cls}__icon,
.${cls}__label {
  position: relative;
}`);
  }
  out.push(`@media (prefers-reduced-motion: reduce) {
  .${cls},
  .${cls} * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }${use.spinner ? `

  .${cls}__icon[data-spinning] {
    animation-duration: 1.6s !important;
  }` : ""}
}`);
  return out.join("\n\n") + "\n";
}

export function generate(recipe: Recipe): Generated {
  const use = analyse(recipe);
  const componentName = componentNameOf(recipe.name);
  const className = classNameOf(recipe.name);
  return {
    componentName,
    className,
    tsx: component(recipe, use, true, componentName, className),
    jsx: component(recipe, use, false, componentName, className),
    css: stylesheet(recipe, use, className),
    traced: component(recipe, use, true, componentName, className, true),
  };
}
