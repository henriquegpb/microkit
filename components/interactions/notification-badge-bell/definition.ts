import type { Interaction } from "@/content/interactions/types";
import { componentCode, tailwindCode } from "./source";

export const definition = {
  id: "notification-badge-bell",
  name: "Notification Badge Bell",
  category: "Status",
  framework: "React",
  type: "Click",
  description:
    "A bell that rings when a notification lands: its orange badge pops in from nothing, rolls each new count up into place and caps at 99+, then shrinks away the moment you open it.",
  new: true,
  dependency: "lucide-react",
  code: componentCode,
  tailwindCode,
} satisfies Interaction;
