import { fail, ok } from "../../../lib/api-response";
import { writeActivityLog } from "../../../lib/activity-log";
import { defaultSettings } from "../../../lib/default-settings";
import { getAppSettings } from "../../../lib/settings";
import { getSupabaseAdmin } from "../../../lib/supabase-admin";

export async function GET() {
  try {
    return ok(await getAppSettings());
  } catch (error) {
    return fail(error);
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const settings = {
      schoolName: String(body.schoolName || defaultSettings.schoolName).trim(),
      appName: String(body.appName || defaultSettings.appName).trim(),
    };

    if (!settings.schoolName || !settings.appName) {
      return fail("Nama sekolah dan nama aplikasi wajib diisi.", 400);
    }

    const supabase = getSupabaseAdmin();
    const { error } = await supabase
      .from("app_settings")
      .upsert([
        { key: "school_name", value: settings.schoolName, updated_at: new Date().toISOString() },
        { key: "app_name", value: settings.appName, updated_at: new Date().toISOString() },
      ], { onConflict: "key" });

    if (error) throw error;
    await writeActivityLog(supabase, "Mengubah pengaturan aplikasi", `${settings.appName} - ${settings.schoolName}`);
    return ok(settings);
  } catch (error) {
    return fail(error, 400);
  }
}
