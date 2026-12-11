import type { Interaction } from "@/content/interactions/types";
import { componentCode, tailwindCode } from "./source";

export const definition = {
  id: "shake-error-field",
  name: "Shake Error Field",
  category: "Inputs",
  framework: "React",
  type: "Click",
  description:
    "An email field that shakes its head at an invalid address: the pill jolts side to side and settles, its ring turns red and a hint slides in underneath, then everything calms the moment you start typing again and a valid address turns the button into a green check.",
  new: true,
  dependency: "lucide and morphicons",
  code: componentCode,
  tailwindCode,
} satisfies Interaction;
