import { Card } from "@/components/ui";
import { IconCheck } from "@/components/icons";

export default async function BookingConfirmedPage({
  searchParams,
}: {
  searchParams: Promise<{ cancelUrl?: string }>;
}) {
  const { cancelUrl } = await searchParams;

  return (
    <main
      data-force-light
      className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_15%_0%,var(--accent-soft),transparent_45%)] p-6"
    >
      <Card className="w-full max-w-sm text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-success/10 text-success">
          <IconCheck className="h-6 w-6" />
        </div>
        <h1 className="font-display text-xl font-bold">You&apos;re booked</h1>
        <p className="mt-2 text-sm text-muted">You&apos;ll get a confirmation email shortly.</p>
        {cancelUrl ? (
          <p className="mt-4 text-sm">
            <a href={cancelUrl} className="font-medium text-accent underline underline-offset-4">
              Need to cancel?
            </a>
          </p>
        ) : null}
      </Card>
    </main>
  );
}
