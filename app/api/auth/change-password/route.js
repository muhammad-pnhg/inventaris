import bcrypt from "bcryptjs";
import { fail, ok } from "../../../../lib/api-response";
import { writeActivityLog } from "../../../../lib/activity-log";
import { getSessionUser } from "../../../../lib/session";
import { getSupabaseAdmin } from "../../../../lib/supabase-admin";

export async function POST(request) {
  try {
    const sessionUser = await getSessionUser();
    if (!sessionUser) return fail("Sesi login sudah habis. Silakan login ulang.", 401);

    const body = await request.json();
    const currentPassword = String(body.currentPassword || "");
    const newPassword = String(body.newPassword || "");
    const confirmPassword = String(body.confirmPassword || "");

    if (!currentPassword || !newPassword || !confirmPassword) {
      return fail("Semua kolom password wajib diisi.", 400);
    }

    if (newPassword.length < 6) {
      return fail("Password baru minimal 6 karakter.", 400);
    }

    if (newPassword !== confirmPassword) {
      return fail("Konfirmasi password baru tidak sama.", 400);
    }

    const supabase = getSupabaseAdmin();
    const { data: user, error } = await supabase
      .from("app_users")
      .select("id, name, username, role, status, password_hash")
      .eq("id", sessionUser.id)
      .eq("role", "Admin")
      .single();

    if (error?.message?.includes("password_hash")) {
      return fail("Kolom password_hash belum ada. Jalankan database/admin-password.sql di Supabase SQL Editor.", 500);
    }
    if (error || !user) return fail("Akun admin tidak ditemukan.", 404);
    if (!user.password_hash) return fail("Password admin belum disetel di database.", 403);

    const currentValid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!currentValid) return fail("Password lama salah.", 401);

    const passwordHash = await bcrypt.hash(newPassword, 10);
    const { error: updateError } = await supabase
      .from("app_users")
      .update({ password_hash: passwordHash, updated_at: new Date().toISOString() })
      .eq("id", user.id);

    if (updateError) throw updateError;

    await writeActivityLog(supabase, "Mengganti password admin", `${user.name} mengganti password login`);
    return ok({ changed: true });
  } catch (error) {
    return fail(error, 500);
  }
}
