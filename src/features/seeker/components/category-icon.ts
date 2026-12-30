import {
  CleaningBucketIcon,
  EnergyIcon,
  Hammer01Icon,
  PaintBrush01Icon,
  PipelineIcon,
  RefrigeratorIcon,
  ToolboxIcon,
  WashingMachineIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";

const categoryIcons: Record<string, IconSvgElement> = {
  electrical: EnergyIcon,
  plumbing: PipelineIcon,
  "ac-cooling": RefrigeratorIcon,
  "appliance-repair": WashingMachineIcon,
  carpentry: Hammer01Icon,
  painting: PaintBrush01Icon,
  cleaning: CleaningBucketIcon,
};

// Falls back to a generic toolkit icon for any category slug without a specific
// mapping, so new backend categories still render.
export function iconForCategory(slug: string): IconSvgElement {
  return categoryIcons[slug] ?? ToolboxIcon;
}
