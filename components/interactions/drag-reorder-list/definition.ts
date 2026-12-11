import type { Interaction } from "@/content/interactions/types";
import { componentCode, tailwindCode } from "./source";

export const definition = {
  id: "drag-reorder-list",
  name: "Drag Reorder List",
  category: "Inputs",
  framework: "React",
  type: "Drag",
  description:
    "A task list you reorder by its grip: the picked item lifts with an orange edge and follows your finger or pointer while its neighbours slide aside to open the gap, then settles into place without a jump; Space, the arrow keys and Escape do the same from the keyboard.",
  new: true,
  dependency: "lucide-react",
  code: componentCode,
  tailwindCode,
} satisfies Interaction;
