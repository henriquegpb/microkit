import type { Interaction } from "@/content/interactions/types";
import { componentCode, tailwindCode } from "./source";

export const definition = {
  id: "autosave-status",
  name: "Autosave Status",
  category: "Status",
  framework: "React",
  type: "Typing",
  description:
    "A status pill beside a field that reads Editing while you type, waits for a pause to spin into Saving, draws an orange check on Saved and then settles into a muted Saved just now, its width gliding between each label so the field never moves.",
  new: true,
  dependency: "lucide and morphicons",
  code: componentCode,
  tailwindCode,
} satisfies Interaction;
