import { fail, ok } from "../../../../lib/api-response";
import { writeActivityLog } from "../../../../lib/activity-log";
import { getSupabaseAdmin } from "../../../../lib/supabase-admin";

function toItem(row) {
  return {
    id: row.id,
    code: row.code,
    name: row.name,
    category: row.categories?.name ?? "-",
    room: row.rooms?.name ?? "-",
    qty: row.quantity,
    condition: row.condition,
    status: row.status,
    entryDate: row.entry_date,
    description: row.description,
  };
}

export async function GET(_request, { params }) {
  try {
    const { id } = await params;
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("items")
      .select("*, categories(name), rooms(name)")
      .eq("id", id)
      .single();

    if (error) throw error;
    await writeActivityLog(supabase, "Mengedit data barang", `${data.code} - ${data.name}`);
    return ok(toItem(data));
  } catch (error) {
    return fail(error, 404);
  }
}

export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const supabase = getSupabaseAdmin();
    let categoryId = body.categoryId;
    let roomId = body.roomId;

    if (!categoryId && body.category) {
      const { data, error } = await supabase.from("categories").select("id").eq("name", body.category).single();
      if (error) throw error;
      categoryId = data.id;
    }

    if (!roomId && body.room) {
      const { data, error } = await supabase.from("rooms").select("id").eq("name", body.room).single();
      if (error) throw error;
      roomId = data.id;
    }

    const { data, error } = await supabase
      .from("items")
      .update({
        code: body.code,
        name: body.name,
        category_id: categoryId,
        room_id: roomId,
        quantity: body.quantity === undefined ? undefined : Number(body.quantity),
        condition: body.condition,
        status: body.status,
        entry_date: body.entryDate,
        description: body.description,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("id, code, name, quantity, condition, status, entry_date, description, categories(name), rooms(name)")
      .single();

    if (error) throw error;
    return ok(toItem(data));
  } catch (error) {
    return fail(error, 400);
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { id } = await params;
    const supabase = getSupabaseAdmin();

    const { data: item, error: findError } = await supabase
      .from("items")
      .select("code, name")
      .eq("id", id)
      .maybeSingle();

    if (findError) throw findError;
    if (!item) return fail("Barang tidak ditemukan atau sudah dihapus. Refresh halaman lalu coba lagi.", 404);

    const { error } = await supabase
      .from("items")
      .delete()
      .eq("id", id);

    if (error?.code === "23503") {
      return fail("Barang tidak bisa dihapus karena sudah memiliki riwayat peminjaman. Ubah status barang menjadi Tidak Aktif jika barang sudah tidak digunakan.", 409);
    }
    if (error) throw error;

    await writeActivityLog(supabase, "Menghapus data barang", `${item.code} - ${item.name}`);
    return ok({ deleted: true, code: item.code, name: item.name });
  } catch (error) {
    return fail(error, 400);
  }
}
