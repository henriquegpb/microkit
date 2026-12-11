import type { Interaction } from "@/content/interactions/types";
import { componentCode, tailwindCode } from "./source";

export const definition = {
  id: "copy-confirm-button",
  name: "Copy Confirm Button",
  category: "Click feedback",
  framework: "React",
  type: "Click",
  description:
    "A command pill whose copy button writes to the clipboard and answers in place: the button floods orange, the copy icon pops into a check and \"Copied\" rolls up over \"Copy\", then it all settles back, with every repeat click replaying the check and restarting the wait.",
  new: true,
  dependency: "lucide and morphicons",
  code: componentCode,
  tailwindCode,
} satisfies Interaction;
