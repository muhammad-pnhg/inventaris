import { fail, ok } from "../../../lib/api-response";
import { getSupabaseAdmin } from "../../../lib/supabase-admin";

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("activity_logs")
      .select("id, user_name, role, activity, description, created_at")
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) throw error;
    return ok(data.map((log) => ({
      id: log.id,
      user: log.user_name,
      role: log.role,
      activity: log.activity,
      note: log.description,
      time: new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(log.created_at)),
    })));
  } catch (error) {
    return fail(error);
  }
}
