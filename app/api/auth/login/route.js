import bcrypt from "bcryptjs";
import { fail, ok } from "../../../../lib/api-response";
import { writeActivityLog } from "../../../../lib/activity-log";
import { setSessionCookie } from "../../../../lib/session";
import { getSupabaseAdmin } from "../../../../lib/supabase-admin";

export async function POST(request) {
  try {
    const body = await request.json();
    const username = String(body.username || "").trim();
    const password = String(body.password || "");

    if (!username || !password) {
      return fail("Username dan password wajib diisi.", 400);
    }

    const supabase = getSupabaseAdmin();
    const { data: user, error } = await supabase
      .from("app_users")
      .select("id, name, username, role, status, password_hash")
      .eq("username", username)
      .eq("role", "Admin")
      .single();

    if (error?.message?.includes("password_hash")) {
      return fail("Kolom password_hash belum ada. Jalankan database/admin-password.sql di Supabase SQL Editor.", 500);
    }
    if (error || !user) return fail("Username atau password salah.", 401);
    if (user.status !== "Aktif") return fail("Akun admin tidak aktif.", 403);
    if (!user.password_hash) return fail("Password admin belum disetel. Jalankan database/admin-password.sql di Supabase SQL Editor.", 403);

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) return fail("Username atau password salah.", 401);

    await setSessionCookie(user);
    await writeActivityLog(supabase, "Login admin", `${user.name} masuk ke sistem`);

    return ok({
      id: user.id,
      name: user.name,
      username: user.username,
      role: user.role,
    });
  } catch (error) {
    return fail(error, 500);
  }
}
