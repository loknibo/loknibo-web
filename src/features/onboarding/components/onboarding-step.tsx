import { type FormEventHandler, type ReactNode, useEffect, useId, useRef } from "react";

type OnboardingStepProps = {
  title: string;
  description: string;
  children: ReactNode;
  onSubmit: FormEventHandler<HTMLFormElement>;
};

export function OnboardingStep({ title, description, children, onSubmit }: OnboardingStepProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const headingId = useId();
  const descriptionId = useId();

  // Each step is remounted on change (keyed by step in the page), so moving
  // focus to the heading here announces the new step to assistive technology.
  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <form aria-labelledby={headingId} noValidate onSubmit={onSubmit}>
      <div className="mb-8">
        <h2
          aria-describedby={descriptionId}
          className="scroll-mt-24 text-[1.75rem] leading-9 font-semibold tracking-tight text-balance outline-none sm:text-[2rem] sm:leading-10 [&:lang(bn)]:leading-normal [&:lang(bn)]:tracking-normal"
          id={headingId}
          ref={headingRef}
          tabIndex={-1}
        >
          {title}
        </h2>
        <p className="mt-2 leading-7 text-pretty text-muted-foreground" id={descriptionId}>
          {description}
        </p>
      </div>
      <div className="flex flex-col gap-6">{children}</div>
    </form>
  );
}
