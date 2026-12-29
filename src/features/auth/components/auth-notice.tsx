import type { IconSvgElement } from "@hugeicons/react";
import { cn } from "cn";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Icon } from "@/components/ui/icon";

type AuthNoticeProps = {
  announce?: boolean;
  children?: React.ReactNode;
  className?: string;
  icon: IconSvgElement;
  title?: string;
  tone?: "neutral" | "success";
};

export function AuthNotice({
  announce = false,
  children,
  className,
  icon,
  title,
  tone = "neutral",
}: AuthNoticeProps) {
  return (
    <Alert
      className={cn(
        "px-4 py-3.5",
        tone === "success"
          ? "border-primary/25 bg-secondary/60 text-primary"
          : "border-border bg-muted/50 text-foreground",
        className,
      )}
      role={announce ? "status" : undefined}
    >
      <Icon aria-hidden="true" icon={icon} strokeWidth={1.8} />
      {title && (
        <AlertTitle className="text-foreground">
          <h2 className="text-sm font-semibold">{title}</h2>
        </AlertTitle>
      )}
      {children && <AlertDescription className="leading-6">{children}</AlertDescription>}
    </Alert>
  );
}

export function AuthDevNote({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-lg border border-dashed border-border px-3 py-2 text-xs leading-5 text-muted-foreground">
      {children}
    </p>
  );
}
