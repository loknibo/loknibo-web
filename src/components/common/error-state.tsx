import { Alert02Icon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "cn";

import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

type ErrorStateAction = {
  disabled?: boolean;
  isLoading?: boolean;
  label: string;
  onClick: () => void;
};

type ErrorStateProps = {
  action?: ErrorStateAction;
  className?: string;
  dismissLabel: string;
  message: string;
  onDismiss: () => void;
  title?: string;
};

export function ErrorState({
  action,
  className,
  dismissLabel,
  message,
  onDismiss,
  title,
}: ErrorStateProps) {
  return (
    <Alert
      className={cn(
        "border-destructive-border bg-destructive-soft px-4 py-3 pr-11 text-destructive",
        className,
      )}
      variant="destructive"
    >
      <HugeiconsIcon aria-hidden="true" icon={Alert02Icon} strokeWidth={1.8} />
      {title && <AlertTitle>{title}</AlertTitle>}
      <AlertDescription className="text-destructive/90">{message}</AlertDescription>
      {action && (
        <AlertAction className="static col-start-2 mt-2 flex justify-start">
          <Button
            disabled={action.disabled}
            isLoading={action.isLoading}
            onClick={action.onClick}
            size="sm"
            type="button"
            variant="outline"
          >
            {action.label}
          </Button>
        </AlertAction>
      )}
      <button
        aria-label={dismissLabel}
        className="absolute top-1 right-1 grid size-(--control-height) place-items-center rounded-lg text-current opacity-70 transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:opacity-100 active:opacity-50 motion-reduce:transition-none"
        onClick={onDismiss}
        type="button"
      >
        <HugeiconsIcon aria-hidden="true" icon={Cancel01Icon} size={18} strokeWidth={1.8} />
      </button>
    </Alert>
  );
}
