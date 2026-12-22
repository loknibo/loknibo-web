import { useState } from "react";

import { ViewIcon, ViewOffIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "cn";

import { Input } from "@/components/ui/input";

type PasswordProps = Omit<React.ComponentProps<typeof Input>, "type"> & {
  hideLabel: string;
  showLabel: string;
  toggleDisabled?: boolean;
  wrapperClassName?: string;
};

export function Password({
  className,
  hideLabel,
  showLabel,
  toggleDisabled = false,
  wrapperClassName,
  ...props
}: PasswordProps) {
  const [visible, setVisible] = useState(false);
  const label = visible ? hideLabel : showLabel;

  return (
    <div className={cn("relative", wrapperClassName)}>
      <Input {...props} className={cn("pr-11", className)} type={visible ? "text" : "password"} />
      <button
        aria-label={label}
        aria-pressed={visible}
        className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 place-items-center rounded-lg text-muted-foreground transition-[color,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-foreground active:opacity-70 disabled:pointer-events-none disabled:opacity-50 motion-reduce:transition-none"
        disabled={toggleDisabled}
        onClick={() => setVisible((current) => !current)}
        type="button"
      >
        <span
          className={cn(
            "col-start-1 row-start-1 transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
            visible ? "opacity-0" : "opacity-100",
          )}
        >
          <HugeiconsIcon
            aria-hidden="true"
            icon={ViewIcon}
            size={18}
            className="text-muted-foreground"
          />
        </span>
        <span
          className={cn(
            "col-start-1 row-start-1 transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
            visible ? "opacity-100" : "opacity-0",
          )}
        >
          <HugeiconsIcon
            aria-hidden="true"
            icon={ViewOffIcon}
            size={18}
            className="text-muted-foreground"
          />
        </span>
      </button>
    </div>
  );
}
