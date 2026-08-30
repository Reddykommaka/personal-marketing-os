"use server";

import {
  updateProfile,
  updateSettings,
} from "@/lib/data/settings";
import type { Json } from "@/lib/supabase/database.types";

export async function updateProfileAction(input: {
  display_name: string | null;
  avatar_url: string | null;
}) {
  return updateProfile(input);
}

export async function updateSettingsAction(
  values: Record<string, Json>,
) {
  return updateSettings(values);
}
