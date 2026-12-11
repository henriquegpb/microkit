import type { Interaction } from "@/content/interactions/types";
import { componentCode, tailwindCode } from "./source";

export const definition = {
  id: "skeleton-reveal",
  name: "Skeleton Reveal",
  category: "Status",
  framework: "React",
  type: "Load",
  description:
    "A profile card that loads as a shimmering skeleton cut to the exact shape of its content, then crossfades row by row into the real avatar, name and stats without a pixel of layout shift.",
  new: true,
  code: componentCode,
  tailwindCode,
} satisfies Interaction;
