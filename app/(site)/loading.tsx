import { Container } from "@/components/layout/Container";

export default function SiteLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex min-h-[60vh] items-center py-24"
    >
      <Container>
        <span className="sr-only">Loading page…</span>
        <div className="mx-auto max-w-3xl space-y-5" aria-hidden="true">
          <div className="bg-ash/30 h-3 w-24 animate-pulse rounded-full" />
          <div className="bg-ash/30 h-12 w-3/4 animate-pulse rounded-sm" />
          <div className="bg-ash/30 h-4 w-full animate-pulse rounded-full" />
          <div className="bg-ash/30 h-4 w-5/6 animate-pulse rounded-full" />
          <div className="bg-ash/30 h-4 w-2/3 animate-pulse rounded-full" />
        </div>
      </Container>
    </div>
  );
}
