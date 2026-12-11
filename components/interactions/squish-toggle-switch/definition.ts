import type { Interaction } from "@/content/interactions/types";
import { componentCode, tailwindCode } from "./source";

export const definition = {
  id: "squish-toggle-switch",
  name: "Squish Toggle Switch",
  category: "Inputs",
  framework: "React",
  type: "Click",
  description:
    "A switch whose thumb stretches toward where it is about to go while you press it, by finger, mouse or Space, then springs across with a little overshoot as the track fills orange on release.",
  new: true,
  code: componentCode,
  tailwindCode,
} satisfies Interaction;
