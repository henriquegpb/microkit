import type { Interaction } from "@/content/interactions/types";
import { componentCode, tailwindCode } from "./source";

export const definition = {
  id: "verification-code-field",
  name: "Verification Code Field",
  category: "Inputs",
  framework: "React",
  type: "Typing",
  description:
    "Six boxes for a one-time code, backed by one real input so paste and the browser's code autofill still fill all six at once. Each digit flips up into its box and flips back down when deleted, the next empty box lights up with a caret, and on the sixth digit the whole row checks the code as one: borders go quiet, then green, or red with a small shake and an empty row to try again.",
  new: true,
  code: componentCode,
  tailwindCode,
} satisfies Interaction;
