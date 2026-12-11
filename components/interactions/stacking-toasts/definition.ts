import type { Interaction } from "@/content/interactions/types";
import { componentCode, tailwindCode } from "./source";

export const definition = {
  id: "stacking-toasts",
  name: "Stacking Toasts",
  category: "Status",
  framework: "React",
  type: "Click",
  description:
    "Toasts that spring up from below and settle into a deck, older ones shrinking and peeking out behind the newest; tap, focus or hover fans them into a list and pauses their timers, and each one can be swiped sideways or closed to dismiss it.",
  new: true,
  dependency: "lucide-react",
  code: componentCode,
  tailwindCode,
} satisfies Interaction;
