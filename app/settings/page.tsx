import { SettingsWorkspace } from "@/components/settings/settings-workspace";
import { getSettings } from "@/lib/data/settings";

export default async function SettingsPage() {
  const { profile, settings } = await getSettings();

  return (
    <main className="p-5 sm:p-7">
      <SettingsWorkspace
        profile={profile}
        settings={settings}
      />
    </main>
  );
}
