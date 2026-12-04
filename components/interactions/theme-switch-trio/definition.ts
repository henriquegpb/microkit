import type { Interaction } from "@/content/interactions/types";
import { componentCode, tailwindCode } from "./source";

export const definition = {
  id: "theme-switch-trio",
  name: "Theme Switch Trio",
  category: "Click feedback",
  framework: "React",
  type: "Click",
  description:
    "Three ways to switch the whole page between light and dark: a diagonal wipe from the corner of the new theme, a circle that grows out of the button, and a stick figure who pops up from the bottom of the screen, throws a lit match at the button and flips the theme where it lands.",
  new: true,
  dependency: "lucide-react",
  code: componentCode,
  tailwindCode,
} satisfies Interaction;
