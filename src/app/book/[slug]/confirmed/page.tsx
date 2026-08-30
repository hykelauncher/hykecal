export default async function BookingConfirmedPage({
  searchParams,
}: {
  searchParams: Promise<{ cancelUrl?: string }>;
}) {
  const { cancelUrl } = await searchParams;

  return (
    <main className="mx-auto max-w-lg p-6 text-center">
      <h1 className="text-xl font-semibold">Booked</h1>
      <p className="mt-2 text-sm text-muted">
        You&apos;ll get a confirmation email shortly.
      </p>
      {cancelUrl ? (
        <p className="mt-4 text-sm">
          Need to cancel?{" "}
          <a href={cancelUrl} className="text-accent underline underline-offset-4">
            Use this link
          </a>
          .
        </p>
      ) : null}
    </main>
  );
}
