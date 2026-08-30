import { getSettings } from "@/lib/settings";
import { saveSettingsAction } from "./actions";

export default async function SettingsPage() {
  const settings = await getSettings();

  return (
    <main className="mx-auto max-w-2xl p-6">
      <h1 className="text-xl font-semibold">Settings</h1>
      <form
        action={saveSettingsAction}
        className="mt-6 flex flex-col gap-3 rounded-xl border border-line p-4"
      >
        <label className="flex flex-col gap-1 text-sm">
          Your name
          <input
            name="ownerName"
            defaultValue={settings.ownerName}
            className="rounded-lg border border-line bg-transparent px-3 py-2 text-sm"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Notification email
          <input
            name="ownerEmail"
            type="email"
            defaultValue={settings.ownerEmail}
            className="rounded-lg border border-line bg-transparent px-3 py-2 text-sm"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm">
          Time zone (IANA name)
          <input
            name="timezone"
            placeholder="Europe/London"
            defaultValue={settings.timezone}
            className="rounded-lg border border-line bg-transparent px-3 py-2 text-sm"
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1 text-sm">
            Minimum notice (minutes)
            <input
              name="minNoticeMinutes"
              type="number"
              min={0}
              defaultValue={settings.minNoticeMinutes}
              className="rounded-lg border border-line bg-transparent px-3 py-2 text-sm"
            />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Max advance booking (days)
            <input
              name="maxAdvanceDays"
              type="number"
              min={1}
              defaultValue={settings.maxAdvanceDays}
              className="rounded-lg border border-line bg-transparent px-3 py-2 text-sm"
            />
          </label>
        </div>
        <button
          type="submit"
          className="mt-2 self-start rounded-full bg-accent px-4 py-2 text-sm font-medium text-white"
        >
          Save
        </button>
      </form>
    </main>
  );
}
