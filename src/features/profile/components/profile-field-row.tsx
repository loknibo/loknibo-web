import type { ReactNode } from "react";

import { cn } from "cn";

type ProfileFieldRowProps = {
  label: string;
  description?: string;
  // Associates the label with a single form control when the row's content is
  // one. Rows that only display a value (email, phone) omit it and render a
  // non-interactive heading instead. When both this and a description are set,
  // the description is given the id `${htmlFor}-description` so the control can
  // reference it with aria-describedby.
  htmlFor?: string;
  // The control or value shown on the trailing edge of the row.
  children: ReactNode;
  // Optional full-width region rendered under the row, used for the inline
  // verification panels.
  footer?: ReactNode;
  className?: string;
};

export function ProfileFieldRow({
  children,
  className,
  description,
  footer,
  htmlFor,
  label,
}: ProfileFieldRowProps) {
  const descriptionId = htmlFor && description ? `${htmlFor}-description` : undefined;

  return (
    <div className={cn("px-5 py-5 sm:px-6", className)}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="flex min-w-0 flex-col gap-0.5">
          {htmlFor ? (
            <label className="text-sm font-medium text-foreground" htmlFor={htmlFor}>
              {label}
            </label>
          ) : (
            <span className="text-sm font-medium text-foreground">{label}</span>
          )}
          {description ? (
            <span className="text-sm leading-snug text-muted-foreground" id={descriptionId}>
              {description}
            </span>
          ) : null}
        </div>
        <div className="flex min-w-0 shrink-0 items-center gap-3 sm:justify-end">{children}</div>
      </div>
      {footer ? <div className="mt-4">{footer}</div> : null}
    </div>
  );
}
