import { createClient } from "@/lib/supabase/server";
import type { Database, Json } from "@/lib/supabase/database.types";

type ProfileUpdate = Database["public"]["Tables"]["profiles"]["Update"];
type SettingInsert = Database["public"]["Tables"]["settings"]["Insert"];

async function getAuthenticatedUser() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    throw new Error("Unable to verify the current user.");
  }

  if (!user) {
    throw new Error("You must be signed in.");
  }

  return { supabase, user };
}

export async function getSettings() {
  const { supabase, user } = await getAuthenticatedUser();

  const [profileResult, settingsResult] = await Promise.all([
    supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle(),

    supabase
      .from("settings")
      .select("*")
      .eq("owner_id", user.id)
      .order("key", { ascending: true }),
  ]);

  if (profileResult.error) {
    throw new Error(
      `Failed to load profile: ${profileResult.error.message}`,
    );
  }

  if (settingsResult.error) {
    throw new Error(
      `Failed to load settings: ${settingsResult.error.message}`,
    );
  }

  return {
    profile:
      profileResult.data ?? {
        id: user.id,
        display_name: user.user_metadata?.display_name ?? "",
        email: user.email ?? "",
        avatar_url: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
    settings: settingsResult.data ?? [],
  };
}

export async function updateProfile(
  input: Pick<ProfileUpdate, "display_name" | "avatar_url">,
) {
  const { supabase, user } = await getAuthenticatedUser();

  const { data, error } = await supabase
    .from("profiles")
    .upsert(
      {
        id: user.id,
        email: user.email ?? null,
        display_name: input.display_name ?? null,
        avatar_url: input.avatar_url ?? null,
      },
      { onConflict: "id" },
    )
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update profile: ${error.message}`);
  }

  return data;
}

export async function updateSetting(key: string, value: Json) {
  const { supabase, user } = await getAuthenticatedUser();

  const payload: SettingInsert = {
    owner_id: user.id,
    key,
    value,
  };

  const { data, error } = await supabase
    .from("settings")
    .upsert(payload, { onConflict: "owner_id,key" })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to update setting: ${error.message}`);
  }

  return data;
}

export async function updateSettings(
  values: Record<string, Json>,
) {
  const { supabase, user } = await getAuthenticatedUser();

  const rows = Object.entries(values).map(([key, value]) => ({
    owner_id: user.id,
    key,
    value,
  }));

  if (rows.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from("settings")
    .upsert(rows, { onConflict: "owner_id,key" })
    .select();

  if (error) {
    throw new Error(`Failed to update settings: ${error.message}`);
  }

  return data;
}
