import { getSettings } from "@/lib/settings";
import { googleCalendarConfigured } from "@/lib/google-calendar";
import { Card, Button, Input, Label, Badge } from "@/components/ui";
import { IconGoogle, IconCheck } from "@/components/icons";
import { saveSettingsAction, disconnectGoogleAction } from "./actions";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ google?: string }>;
}) {
  const [settings, { google }] = await Promise.all([getSettings(), searchParams]);
  const connected = Boolean(settings.googleRefreshToken);

  return (
    <div className="mx-auto max-w-2xl p-8">
      <h1 className="font-display text-2xl font-bold">Settings</h1>

      {google === "connected" ? (
        <p className="mt-4 rounded-xl bg-success/10 px-4 py-2.5 text-sm font-medium text-success">
          Google Calendar connected.
        </p>
      ) : google === "denied" || google === "error" ? (
        <p className="mt-4 rounded-xl bg-accent-2-soft px-4 py-2.5 text-sm font-medium text-accent-2">
          Couldn&apos;t connect Google Calendar. Try again.
        </p>
      ) : null}

      <Card className="mt-6">
        <h2 className="font-display text-lg font-bold">Google Calendar</h2>
        <p className="mt-1 text-sm text-muted">
          Two-way sync: your real calendar&apos;s busy times block HykeCal slots, and
          confirmed bookings show up on your calendar too.
        </p>

        <div className="mt-4">
          {!googleCalendarConfigured() ? (
            <p className="text-sm text-muted">
              Not set up on this deployment yet — needs <code>GOOGLE_CLIENT_ID</code> and{" "}
              <code>GOOGLE_CLIENT_SECRET</code>.
            </p>
          ) : connected ? (
            <div className="flex items-center justify-between rounded-xl bg-surface-muted px-4 py-3">
              <span className="flex items-center gap-2 text-sm font-medium">
                <IconCheck className="h-4 w-4 text-success" />
                Connected
              </span>
              <form action={disconnectGoogleAction}>
                <Button type="submit" variant="secondary" size="sm">
                  Disconnect
                </Button>
              </form>
            </div>
          ) : (
            <a href="/api/auth/google" className="inline-block">
              <span className="inline-flex items-center gap-2.5 rounded-pill border border-line bg-surface px-5 py-2.5 text-sm font-semibold shadow-card transition hover:-translate-y-px hover:shadow-lifted">
                <IconGoogle className="h-4 w-4" />
                Connect Google Calendar
              </span>
            </a>
          )}
        </div>
      </Card>

      <Card className="mt-6">
        <h2 className="font-display text-lg font-bold">General</h2>
        <form action={saveSettingsAction} className="mt-4 flex flex-col gap-4">
          <div>
            <Label htmlFor="ownerName">Your name</Label>
            <Input id="ownerName" name="ownerName" defaultValue={settings.ownerName} />
          </div>
          <div>
            <Label htmlFor="ownerEmail">Notification email</Label>
            <Input id="ownerEmail" name="ownerEmail" type="email" defaultValue={settings.ownerEmail} />
          </div>
          <div>
            <Label htmlFor="timezone">Time zone (IANA name)</Label>
            <Input id="timezone" name="timezone" placeholder="Europe/London" defaultValue={settings.timezone} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="minNoticeMinutes">Minimum notice (minutes)</Label>
              <Input id="minNoticeMinutes" name="minNoticeMinutes" type="number" min={0} defaultValue={settings.minNoticeMinutes} />
            </div>
            <div>
              <Label htmlFor="maxAdvanceDays">Max advance booking (days)</Label>
              <Input id="maxAdvanceDays" name="maxAdvanceDays" type="number" min={1} defaultValue={settings.maxAdvanceDays} />
            </div>
          </div>
          <Button type="submit" className="self-start">
            Save
          </Button>
        </form>
      </Card>

      {connected ? (
        <Badge tone="muted" className="mt-4">
          Heads up: while this integration is in Google&apos;s &quot;Testing&quot; mode, the connection can expire after
          7 days and need reconnecting.
        </Badge>
      ) : null}
    </div>
  );
}
