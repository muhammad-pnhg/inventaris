import { fail, ok } from "../../../lib/api-response";
import { getSupabaseAdmin } from "../../../lib/supabase-admin";

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase.from("app_users").select("id, name, username, role, status").order("name");
    if (error) throw error;
    return ok(data);
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("app_users")
      .insert({
        name: body.name,
        username: body.username,
        role: body.role ?? "Petugas Inventaris",
        status: body.status ?? "Aktif",
      })
      .select()
      .single();
    if (error) throw error;
    return ok(data, { status: 201 });
  } catch (error) {
    return fail(error, 400);
  }
}
