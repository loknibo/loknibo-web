import type { ComponentProps } from "react";

import { HugeiconsIcon } from "@hugeicons/react";

export type IconProps = ComponentProps<typeof HugeiconsIcon>;

// Hugeicons bake a stroke width of 1.5 into their path data and the component applies no
// default of its own. Loknibo renders icons at a stroke width of 2; this wrapper sets that
// default while still allowing a per-icon override.
export function Icon({ strokeWidth = 2, ...props }: IconProps) {
  return <HugeiconsIcon strokeWidth={strokeWidth} {...props} />;
}
