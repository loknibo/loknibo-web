import { useState } from "react";

import { EyeIcon, EyeOffIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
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
      <Button
        aria-label={label}
        aria-pressed={visible}
        className="absolute top-1/2 right-1.5 size-8 -translate-y-1/2 rounded-lg text-muted-foreground hover:text-foreground"
        disabled={toggleDisabled}
        onClick={() => setVisible((current) => !current)}
        size="icon-sm"
        type="button"
        variant="ghost"
      >
        <HugeiconsIcon
          aria-hidden="true"
          icon={visible ? EyeOffIcon : EyeIcon}
          size={18}
          strokeWidth={1.8}
        />
      </Button>
    </div>
  );
}
