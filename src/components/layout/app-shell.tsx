import { Link } from "@tanstack/react-router";

import { ThemeToggle } from "@/components/common/theme-toggle";
import { buttonVariants } from "@/components/ui/button";

type AppShellProps = {
  children: React.ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <div className="min-h-svh bg-background text-foreground">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="border-b border-border/80 bg-background/95">
        <div className="site-container flex min-h-16 items-center justify-between gap-6">
          <Link className="flex items-center gap-2 font-semibold tracking-tight" to="/">
            <span
              aria-hidden="true"
              className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground"
            >
              L
            </span>
            <span>Loknibo</span>
          </Link>
          <nav aria-label="Primary navigation" className="flex items-center gap-2">
            <Link className="nav-link hidden sm:inline-flex" to="/workers">
              Find workers
            </Link>
            <Link className="nav-link hidden sm:inline-flex" to="/jobs">
              Find jobs
            </Link>
            <ThemeToggle />
            <Link className={buttonVariants({ size: "sm" })} to="/auth/login">
              Sign in
            </Link>
          </nav>
        </div>
      </header>
      <main id="main-content">{children}</main>
      <footer className="border-t border-border/80">
        <div className="site-container flex flex-col gap-4 py-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground">Local services and work, closer to home.</p>
          <nav aria-label="Legal navigation" className="flex gap-5 text-sm">
            <Link className="nav-link" to="/legal/privacy">
              Privacy
            </Link>
            <Link className="nav-link" to="/legal/terms">
              Terms
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
