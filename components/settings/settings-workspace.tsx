"use client";

import { useState, useTransition } from "react";
import {
  Bell,
  CheckCircle2,
  Globe,
  Palette,
  Save,
  Settings,
  User,
} from "lucide-react";
import type { Database, Json } from "@/lib/supabase/database.types";
import {
  updateProfileAction,
  updateSettingsAction,
} from "@/app/settings/settings-actions";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];
type Setting = Database["public"]["Tables"]["settings"]["Row"];

type Props = {
  profile: Profile;
  settings: Setting[];
};

function settingValue(
  settings: Setting[],
  key: string,
  fallback: string,
) {
  const setting = settings.find((item) => item.key === key);

  if (typeof setting?.value === "string") {
    return setting.value;
  }

  if (typeof setting?.value === "number") {
    return String(setting.value);
  }

  return fallback;
}

function settingBoolean(
  settings: Setting[],
  key: string,
  fallback = true,
) {
  const setting = settings.find((item) => item.key === key);

  return typeof setting?.value === "boolean"
    ? setting.value
    : fallback;
}

export function SettingsWorkspace({ profile, settings }: Props) {
  const [displayName, setDisplayName] = useState(
    profile.display_name ?? "",
  );
  const [avatarUrl, setAvatarUrl] = useState(
    profile.avatar_url ?? "",
  );

  const [currency, setCurrency] = useState(
    settingValue(settings, "currency", "INR"),
  );
  const [timezone, setTimezone] = useState(
    settingValue(settings, "timezone", "Asia/Kolkata"),
  );
  const [locale, setLocale] = useState(
    settingValue(settings, "locale", "en-IN"),
  );
  const [theme, setTheme] = useState(
    settingValue(settings, "theme", "system"),
  );

  const [leadNotifications, setLeadNotifications] = useState(
    settingBoolean(settings, "notifications.leads"),
  );
  const [outreachNotifications, setOutreachNotifications] = useState(
    settingBoolean(settings, "notifications.outreach"),
  );
  const [automationNotifications, setAutomationNotifications] =
    useState(
      settingBoolean(settings, "notifications.automations"),
    );
  const [paymentNotifications, setPaymentNotifications] =
    useState(
      settingBoolean(settings, "notifications.payments"),
    );

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();

  function save() {
    setMessage("");
    setError("");

    startTransition(async () => {
      try {
        await updateProfileAction({
          display_name: displayName.trim() || null,
          avatar_url: avatarUrl.trim() || null,
        });

        const values: Record<string, Json> = {
          currency,
          timezone,
          locale,
          theme,
          "notifications.leads": leadNotifications,
          "notifications.outreach": outreachNotifications,
          "notifications.automations": automationNotifications,
          "notifications.payments": paymentNotifications,
        };

        await updateSettingsAction(values);

        setMessage("Settings saved successfully.");
      } catch (value) {
        setError(
          value instanceof Error
            ? value.message
            : "Failed to save settings.",
        );
      }
    });
  }

  const fieldClass =
    "mt-2 w-full rounded-lg border border-[var(--line)] bg-transparent px-3 py-2.5 text-sm outline-none focus:border-violet-500";

  return (
    <section className="space-y-6">
      <header>
        <div className="flex items-center gap-2">
          <Settings className="h-5 w-5 text-violet-400" />
          <h1 className="text-2xl font-semibold">Settings</h1>
        </div>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Manage your profile, workspace preferences, and notifications.
        </p>
      </header>

      {message ? (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-sm text-emerald-300">
          <CheckCircle2 className="h-4 w-4" />
          {message}
        </div>
      ) : null}

      {error ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
          {error}
        </div>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-2">
        <article className="rounded-xl border border-[var(--line)] p-5">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-violet-400" />
            <h2 className="font-medium">Profile</h2>
          </div>

          <div className="mt-5 space-y-4">
            <div>
              <label className="text-xs font-medium text-[var(--muted)]">
                Display name
              </label>
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                disabled={isPending}
                className={fieldClass}
                placeholder="Your name"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[var(--muted)]">
                Email
              </label>
              <input
                value={profile.email ?? ""}
                disabled
                className={`${fieldClass} opacity-60`}
              />
            </div>

            <div>
              <label className="text-xs font-medium text-[var(--muted)]">
                Avatar URL
              </label>
              <input
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                disabled={isPending}
                className={fieldClass}
                placeholder="https://..."
              />
            </div>
          </div>
        </article>

        <article className="rounded-xl border border-[var(--line)] p-5">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-cyan-400" />
            <h2 className="font-medium">Workspace preferences</h2>
          </div>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-[var(--muted)]">
                Currency
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                disabled={isPending}
                className={fieldClass}
              >
                <option value="INR">INR — ₹</option>
                <option value="USD">USD — $</option>
                <option value="EUR">EUR — €</option>
                <option value="GBP">GBP — £</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-[var(--muted)]">
                Locale
              </label>
              <select
                value={locale}
                onChange={(e) => setLocale(e.target.value)}
                disabled={isPending}
                className={fieldClass}
              >
                <option value="en-IN">English — India</option>
                <option value="en-US">English — US</option>
                <option value="en-GB">English — UK</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="text-xs font-medium text-[var(--muted)]">
                Timezone
              </label>
              <input
                value={timezone}
                onChange={(e) => setTimezone(e.target.value)}
                disabled={isPending}
                className={fieldClass}
                placeholder="Asia/Kolkata"
              />
            </div>
          </div>
        </article>

        <article className="rounded-xl border border-[var(--line)] p-5">
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-pink-400" />
            <h2 className="font-medium">Appearance</h2>
          </div>

          <div className="mt-5">
            <label className="text-xs font-medium text-[var(--muted)]">
              Theme
            </label>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              disabled={isPending}
              className={fieldClass}
            >
              <option value="system">System default</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </div>
        </article>

        <article className="rounded-xl border border-[var(--line)] p-5">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-amber-400" />
            <h2 className="font-medium">Notifications</h2>
          </div>

          <div className="mt-5 space-y-4">
            {[
              [
                "Lead notifications",
                leadNotifications,
                setLeadNotifications,
              ],
              [
                "Outreach notifications",
                outreachNotifications,
                setOutreachNotifications,
              ],
              [
                "Automation notifications",
                automationNotifications,
                setAutomationNotifications,
              ],
              [
                "Payment notifications",
                paymentNotifications,
                setPaymentNotifications,
              ],
            ].map(([label, checked, setter]) => (
              <label
                key={String(label)}
                className="flex cursor-pointer items-center justify-between gap-4 rounded-lg border border-[var(--line)] p-3"
              >
                <span className="text-sm">{String(label)}</span>
                <input
                  type="checkbox"
                  checked={Boolean(checked)}
                  onChange={(e) =>
                    (setter as (value: boolean) => void)(
                      e.target.checked,
                    )
                  }
                  disabled={isPending}
                  className="h-4 w-4 accent-violet-500"
                />
              </label>
            ))}
          </div>
        </article>
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={save}
          disabled={isPending}
          className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {isPending ? "Saving..." : "Save Settings"}
        </button>
      </div>
    </section>
  );
}
