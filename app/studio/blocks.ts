/*
 * The Studio's vocabulary. A recipe is one element plus lanes: each lane is a
 * trigger and the steps it runs, in order. Every block here is something a good
 * microinteraction is made of, with its timing already tuned, so whatever gets
 * assembled starts from a sensible place.
 */

export type Tone = "neutral" | "brand" | "success" | "danger" | "info";
export type Variant = "solid" | "soft" | "outline";
export type TriggerKind = "click" | "hover" | "leave" | "press" | "release" | "hold" | "load";
export type Category = "motion" | "content" | "flow";

export type StepKind =
  | "squish" | "pop" | "shake" | "wiggle" | "bounce" | "nudge" | "spin" | "ring" | "burst"
  | "icon" | "text" | "tone" | "spinner" | "badge"
  | "wait" | "reset" | "vibrate";

export type ParamValue = string | number;

export type Step = { id: string; kind: StepKind; together?: boolean; params: Record<string, ParamValue> };
export type Lane = { id: string; trigger: TriggerKind; holdMs?: number; steps: Step[] };
export type ElementSpec = {
  kind: "button" | "icon";
  label: string;
  icon: string;
  iconSide: "start" | "end";
  tone: Tone;
  variant: Variant;
};
export type Recipe = { name: string; element: ElementSpec; lanes: Lane[] };

export type Field =
  | { key: string; type: "number"; min: number; max: number; step: number; unit?: string }
  | { key: string; type: "select"; options: { value: string; label: string }[] }
  | { key: string; type: "text" }
  | { key: string; type: "icon" }
  | { key: string; type: "tone" };

/** A sentence with holes: strings are words, objects are editable fields. */
export type Part = string | Field;

export type BlockDef = {
  kind: StepKind;
  category: Category;
  name: string;
  hint: string;
  parts: Part[];
  defaults: Record<string, ParamValue>;
};

const ms = (key = "ms", min = 60, max = 3000): Field => ({ key, type: "number", min, max, step: 20, unit: "ms" });
const target: Field = {
  key: "target",
  type: "select",
  options: [
    { value: "button", label: "button" },
    { value: "icon", label: "icon" },
  ],
};

export const TONES: { value: Tone; label: string; swatch: string }[] = [
  { value: "neutral", label: "Neutral", swatch: "#e4e4e7" },
  { value: "brand", label: "Orange", swatch: "#f97316" },
  { value: "success", label: "Green", swatch: "#22c55e" },
  { value: "danger", label: "Red", swatch: "#ef4444" },
  { value: "info", label: "Blue", swatch: "#3b82f6" },
];

export const BLOCKS: BlockDef[] = [
  {
    kind: "squish", category: "motion", name: "Squish", hint: "Press-down feel, springs back",
    parts: ["squish", target, "to", { key: "amount", type: "number", min: 0.8, max: 0.99, step: 0.01, unit: "×" }, "in", ms()],
    defaults: { target: "button", amount: 0.94, ms: 180 },
  },
  {
    kind: "pop", category: "motion", name: "Pop", hint: "Grows and overshoots back",
    parts: ["pop", target, "to", { key: "amount", type: "number", min: 1.02, max: 1.6, step: 0.02, unit: "×" }, "in", ms()],
    defaults: { target: "icon", amount: 1.3, ms: 360 },
  },
  {
    kind: "shake", category: "motion", name: "Shake", hint: "Sideways no, for errors",
    parts: ["shake", target, { key: "px", type: "number", min: 2, max: 16, step: 1, unit: "px" }, "in", ms()],
    defaults: { target: "button", px: 6, ms: 420 },
  },
  {
    kind: "wiggle", category: "motion", name: "Wiggle", hint: "Rings like a bell",
    parts: ["wiggle", target, { key: "deg", type: "number", min: 4, max: 40, step: 1, unit: "°" }, "in", ms()],
    defaults: { target: "icon", deg: 16, ms: 560 },
  },
  {
    kind: "bounce", category: "motion", name: "Bounce", hint: "Hops up and lands",
    parts: ["bounce", target, { key: "px", type: "number", min: 2, max: 20, step: 1, unit: "px" }, "in", ms()],
    defaults: { target: "icon", px: 5, ms: 480 },
  },
  {
    kind: "nudge", category: "motion", name: "Nudge", hint: "Leans one way and back",
    parts: [
      "nudge", target,
      { key: "dir", type: "select", options: [
        { value: "right", label: "right" }, { value: "left", label: "left" },
        { value: "up", label: "up" }, { value: "down", label: "down" },
      ] },
      { key: "px", type: "number", min: 1, max: 12, step: 1, unit: "px" }, "in", ms(),
    ],
    defaults: { target: "icon", dir: "right", px: 3, ms: 320 },
  },
  {
    kind: "spin", category: "motion", name: "Spin", hint: "Full turns, eased",
    parts: ["spin", target, { key: "turns", type: "number", min: 0.25, max: 4, step: 0.25, unit: "turns" }, "in", ms()],
    defaults: { target: "icon", turns: 1, ms: 600 },
  },
  {
    kind: "ring", category: "motion", name: "Ring", hint: "An outline ripples out",
    parts: ["ripple a ring in", ms()],
    defaults: { ms: 620 },
  },
  {
    kind: "burst", category: "motion", name: "Burst", hint: "Particles fly out",
    parts: [
      "burst", { key: "count", type: "number", min: 4, max: 24, step: 1, unit: "dots" },
      { key: "colors", type: "select", options: [{ value: "tone", label: "in tone color" }, { value: "confetti", label: "as confetti" }] },
      "from", target,
    ],
    defaults: { count: 10, colors: "tone", target: "icon" },
  },
  {
    kind: "icon", category: "content", name: "Set icon", hint: "Morphs into another icon",
    parts: ["morph icon to", { key: "icon", type: "icon" }],
    defaults: { icon: "Check" },
  },
  {
    kind: "text", category: "content", name: "Set text", hint: "Swaps the label",
    parts: ["change text to", { key: "text", type: "text" }],
    defaults: { text: "Done" },
  },
  {
    kind: "tone", category: "content", name: "Set color", hint: "Shifts the tone",
    parts: ["turn", { key: "tone", type: "tone" }],
    defaults: { tone: "success" },
  },
  {
    kind: "spinner", category: "content", name: "Spinner", hint: "Loading until the icon changes",
    parts: ["show a spinner"],
    defaults: {},
  },
  {
    kind: "badge", category: "content", name: "Badge", hint: "A counter on the corner",
    parts: [
      "badge",
      { key: "op", type: "select", options: [{ value: "add", label: "+1" }, { value: "clear", label: "clear" }] },
    ],
    defaults: { op: "add" },
  },
  {
    kind: "wait", category: "flow", name: "Wait", hint: "Holds before the next step",
    parts: ["wait", ms("ms", 50, 6000)],
    defaults: { ms: 1200 },
  },
  {
    kind: "reset", category: "flow", name: "Reset", hint: "Back to how it started",
    parts: ["reset to start"],
    defaults: {},
  },
  {
    kind: "vibrate", category: "flow", name: "Vibrate", hint: "A tap on phones that support it",
    parts: ["vibrate", { key: "ms", type: "number", min: 5, max: 200, step: 5, unit: "ms" }],
    defaults: { ms: 12 },
  },
];

export const BLOCK = Object.fromEntries(BLOCKS.map(block => [block.kind, block])) as Record<StepKind, BlockDef>;

export const TRIGGERS: { kind: TriggerKind; name: string; hint: string }[] = [
  { kind: "click", name: "When clicked", hint: "Click, tap, Enter or Space" },
  { kind: "hover", name: "When hovered", hint: "Pointer enters or keyboard focus" },
  { kind: "leave", name: "When left", hint: "Pointer leaves or focus moves on" },
  { kind: "press", name: "When pressed", hint: "The moment it goes down" },
  { kind: "release", name: "When released", hint: "The moment it comes up" },
  { kind: "hold", name: "When held", hint: "Press and hold to confirm" },
  { kind: "load", name: "When it appears", hint: "Once, after it mounts" },
];

export const TRIGGER_NAME = Object.fromEntries(TRIGGERS.map(trigger => [trigger.kind, trigger.name])) as Record<TriggerKind, string>;

export const CATEGORIES: { key: Category | "when"; name: string }[] = [
  { key: "when", name: "When" },
  { key: "motion", name: "Motion" },
  { key: "content", name: "Content" },
  { key: "flow", name: "Flow" },
];

let counter = 0;
export const uid = () => `${Date.now().toString(36)}${(counter++).toString(36)}`;

export const makeStep = (kind: StepKind, together = false): Step => ({
  id: uid(),
  kind,
  together,
  params: { ...BLOCK[kind].defaults },
});

const step = (kind: StepKind, params: Record<string, ParamValue> = {}, together = false): Step => ({
  ...makeStep(kind, together),
  params: { ...BLOCK[kind].defaults, ...params },
});

const lane = (trigger: TriggerKind, steps: Step[], holdMs?: number): Lane => ({ id: uid(), trigger, steps, ...(holdMs ? { holdMs } : {}) });

export const PRESETS: { name: string; build: () => Recipe }[] = [
  {
    name: "Copy → Copied",
    build: () => ({
      name: "Copy Button",
      element: { kind: "button", label: "Copy", icon: "Copy", iconSide: "start", tone: "neutral", variant: "soft" },
      lanes: [lane("click", [
        step("squish", { amount: 0.95, ms: 160 }),
        step("icon", { icon: "Check" }),
        step("text", { text: "Copied" }, true),
        step("tone", { tone: "success" }, true),
        step("wait", { ms: 1400 }),
        step("reset"),
      ])],
    }),
  },
  {
    name: "Like with burst",
    build: () => ({
      name: "Like Button",
      element: { kind: "icon", label: "Like", icon: "Heart", iconSide: "start", tone: "neutral", variant: "soft" },
      lanes: [lane("click", [
        step("tone", { tone: "danger" }),
        step("pop", { target: "icon", amount: 1.35, ms: 380 }, true),
        step("burst", { count: 12, colors: "tone", target: "icon" }, true),
        step("vibrate", { ms: 10 }, true),
        step("badge", { op: "add" }, true),
      ])],
    }),
  },
  {
    name: "Declined payment",
    build: () => ({
      name: "Pay Button",
      element: { kind: "button", label: "Pay $24", icon: "CreditCard", iconSide: "start", tone: "brand", variant: "solid" },
      lanes: [lane("click", [
        step("spinner"),
        step("text", { text: "Paying…" }, true),
        step("wait", { ms: 1100 }),
        step("tone", { tone: "danger" }),
        step("icon", { icon: "CircleAlert" }, true),
        step("text", { text: "Card declined" }, true),
        step("shake", { target: "button", px: 6, ms: 420 }, true),
        step("wait", { ms: 1800 }),
        step("reset"),
      ])],
    }),
  },
  {
    name: "Notification bell",
    build: () => ({
      name: "Notification Bell",
      element: { kind: "icon", label: "Notifications", icon: "Bell", iconSide: "start", tone: "neutral", variant: "outline" },
      lanes: [
        lane("load", [
          step("wait", { ms: 700 }),
          step("wiggle", { target: "icon", deg: 16, ms: 620 }),
          step("badge", { op: "add" }, true),
          step("ring", { ms: 700 }, true),
        ]),
        lane("click", [
          step("squish", { target: "button", amount: 0.92, ms: 180 }),
          step("badge", { op: "clear" }, true),
          step("icon", { icon: "BellRing" }, true),
          step("wait", { ms: 900 }),
          step("reset"),
        ]),
      ],
    }),
  },
  {
    name: "Hold to delete",
    build: () => ({
      name: "Hold Delete Button",
      element: { kind: "button", label: "Hold to delete", icon: "Trash2", iconSide: "start", tone: "danger", variant: "soft" },
      lanes: [lane("hold", [
        step("icon", { icon: "Check" }),
        step("text", { text: "Deleted" }, true),
        step("pop", { target: "button", amount: 1.05, ms: 320 }, true),
        step("vibrate", { ms: 20 }, true),
        step("wait", { ms: 1500 }),
        step("reset"),
      ], 900)],
    }),
  },
  {
    name: "Download with hover",
    build: () => ({
      name: "Download Button",
      element: { kind: "button", label: "Download", icon: "ArrowDown", iconSide: "end", tone: "info", variant: "solid" },
      lanes: [
        lane("hover", [step("bounce", { target: "icon", px: 3, ms: 420 })]),
        lane("click", [
          step("squish", { amount: 0.96, ms: 160 }),
          step("spinner", {}, true),
          step("text", { text: "Downloading" }, true),
          step("wait", { ms: 1400 }),
          step("icon", { icon: "Check" }),
          step("text", { text: "Saved" }, true),
          step("tone", { tone: "success" }, true),
          step("pop", { target: "icon", amount: 1.3, ms: 360 }, true),
          step("wait", { ms: 1500 }),
          step("reset"),
        ]),
      ],
    }),
  },
];

export const DEFAULT_RECIPE = PRESETS[0].build;
