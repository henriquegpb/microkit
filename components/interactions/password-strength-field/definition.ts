import type { Interaction } from "@/content/interactions/types";
import { componentCode, tailwindCode } from "./source";

export const definition = {
  id: "password-strength-field",
  name: "Password Strength Field",
  category: "Inputs",
  framework: "React",
  type: "Typing",
  description:
    "A password field whose four-segment meter fills one bar at a time as you type, warming from red through amber and orange to green, while a checklist of rules ticks each one off with a small springy check and an eye button reveals what you typed.",
  new: true,
  dependency: "lucide and morphicons",
  code: componentCode,
  tailwindCode,
} satisfies Interaction;
