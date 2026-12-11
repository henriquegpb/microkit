import type { Interaction } from "@/content/interactions/types";
import { componentCode, tailwindCode } from "./source";

export const definition = {
  id: "upload-dropzone",
  name: "Upload Dropzone",
  category: "Inputs",
  framework: "React",
  type: "Drag",
  description:
    "A dashed dropzone that lifts toward a dragged file, turning solid orange while its cloud icon bobs, then becomes a file row whose bar fills as the upload runs and lands on a check; tapping it opens the file picker, so it works the same on a phone.",
  new: true,
  dependency: "lucide and morphicons",
  code: componentCode,
  tailwindCode,
} satisfies Interaction;
