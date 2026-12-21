import { createFileRoute, Link } from "@tanstack/react-router";

import {
  ArrowRight01Icon,
  BriefcaseBusinessIcon,
  CircleCheckIcon,
  DeliveryTruck01Icon,
  Hammer01Icon,
  Home01Icon,
  Location01Icon,
  Wrench01Icon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";

import { AppShell } from "@/components/layout/app-shell";
import { buttonVariants } from "@/components/ui/button";

const serviceCategories = [
  {
    name: "Home services",
    detail: "Cleaning, repairs, and household support",
    icon: Home01Icon,
  },
  {
    name: "Skilled trades",
    detail: "Electrical, plumbing, AC, and appliance work",
    icon: Wrench01Icon,
  },
  {
    name: "Construction",
    detail: "Maintenance and construction workers",
    icon: Hammer01Icon,
  },
  {
    name: "Delivery",
    detail: "Local transport and delivery services",
    icon: DeliveryTruck01Icon,
  },
];

export const Route = createFileRoute("/")({
  component: HomePage,
  head: () => ({
    links: [{ rel: "canonical", href: "https://loknibo.com/" }],
  }),
});

function HomePage() {
  return (
    <AppShell>
      <section className="hero-grid site-container py-16 sm:py-24">
        <div className="flex max-w-2xl flex-col items-start gap-7">
          <p className="eyebrow">Bangladesh-first local marketplace</p>
          <h1 className="max-w-3xl text-4xl font-semibold tracking-[-0.04em] text-balance sm:text-6xl lg:text-7xl">
            Find the help you need, close to home.
          </h1>
          <p className="max-w-xl text-lg leading-8 text-muted-foreground">
            Discover local service professionals, post jobs, and build a dependable work network in
            your area.
          </p>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link className={buttonVariants({ size: "lg" })} to="/workers">
              Find a worker
              <HugeiconsIcon aria-hidden="true" data-icon="inline-end" icon={ArrowRight01Icon} />
            </Link>
            <Link className={buttonVariants({ variant: "outline", size: "lg" })} to="/jobs">
              Browse jobs
            </Link>
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <HugeiconsIcon aria-hidden="true" icon={Location01Icon} />
              Area-based discovery
            </span>
            <span className="flex items-center gap-2">
              <HugeiconsIcon aria-hidden="true" icon={BriefcaseBusinessIcon} />
              One account, two ways to work
            </span>
          </div>
        </div>
        <section aria-label="Loknibo marketplace preview" className="marketplace-preview">
          <div className="flex items-center justify-between border-b border-border px-5 py-4">
            <div>
              <p className="text-sm font-medium">Services near your area</p>
              <p className="text-xs text-muted-foreground">Explore by need and availability</p>
            </div>
            <span className="rounded-full bg-secondary px-3 py-1 text-xs font-medium">Dhaka</span>
          </div>
          <div className="grid gap-3 p-4 sm:grid-cols-2">
            {serviceCategories.map(({ name, detail, icon }) => (
              <article className="rounded-xl border border-border bg-card p-4" key={name}>
                <HugeiconsIcon aria-hidden="true" className="text-primary" icon={icon} />
                <h2 className="mt-5 font-medium">{name}</h2>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{detail}</p>
              </article>
            ))}
          </div>
          <div className="m-4 mt-0 flex items-center gap-3 rounded-xl bg-primary p-4 text-primary-foreground">
            <HugeiconsIcon aria-hidden="true" icon={CircleCheckIcon} />
            <p className="text-sm">Profiles, jobs, proposals, and messaging in one workspace.</p>
          </div>
        </section>
      </section>
      <section className="border-y border-border bg-muted/40 py-14">
        <div className="site-container">
          <p className="eyebrow">Built around everyday work</p>
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            <article>
              <span className="step-number">01</span>
              <h2 className="mt-4 text-xl font-medium">Describe the work</h2>
              <p className="mt-2 leading-7 text-muted-foreground">
                Search for a service or post a one-time or recurring job.
              </p>
            </article>
            <article>
              <span className="step-number">02</span>
              <h2 className="mt-4 text-xl font-medium">Connect locally</h2>
              <p className="mt-2 leading-7 text-muted-foreground">
                Review profiles, applications, proposals, and service areas.
              </p>
            </article>
            <article>
              <span className="step-number">03</span>
              <h2 className="mt-4 text-xl font-medium">Manage the job</h2>
              <p className="mt-2 leading-7 text-muted-foreground">
                Move from acceptance to hiring, messaging, and reviews.
              </p>
            </article>
          </div>
        </div>
      </section>
    </AppShell>
  );
}
