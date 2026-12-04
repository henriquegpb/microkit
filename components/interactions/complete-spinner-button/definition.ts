import type { Interaction } from "@/content/interactions/types";
import { componentCode, tailwindCode } from "./source";

export const definition = {
  id: "complete-spinner-button",
  name: "Complete Spinner Button",
  category: "Click feedback",
  framework: "React",
  type: "Click",
  description:
    "A Complete button that shrinks only in width into a circle while a ring spinner turns inside it, then fills green with a soft green glow as a check draws itself in.",
  new: true,
  code: componentCode,
  tailwindCode,
} satisfies Interaction;
