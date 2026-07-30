import { defaultSettings } from "./default-settings";
import { getSupabaseAdmin } from "./supabase-admin";

export async function getAppSettings() {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("app_settings")
    .select("key, value");

  if (error) {
    if (error.message?.includes("app_settings")) return defaultSettings;
    throw error;
  }

  const settings = { ...defaultSettings };
  data.forEach((item) => {
    if (item.key === "school_name") settings.schoolName = item.value;
    if (item.key === "app_name") settings.appName = item.value;
    if (item.key === "school_address") settings.schoolAddress = item.value;
    if (item.key === "school_city") settings.schoolCity = item.value;
  });

  return settings;
}
