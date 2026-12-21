import { PagePlaceholder } from "@/components/common/page-placeholder";

export function JobsPage() {
  return <PagePlaceholder page="jobs" />;
}

export function WorkersPage() {
  return <PagePlaceholder page="workers" />;
}

export function JobDetailsPage({ jobId }: { jobId: string }) {
  return <PagePlaceholder page="jobDetails" values={{ jobId }} />;
}
