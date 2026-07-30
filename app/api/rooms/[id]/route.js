import { fail, ok } from "../../../../lib/api-response";
import { writeActivityLog } from "../../../../lib/activity-log";
import { getSupabaseAdmin } from "../../../../lib/supabase-admin";

function totalRoomItems(row) {
  return row.items?.reduce((total, item) => total + Number(item.quantity ?? 0), 0) ?? 0;
}

function toRoom(row) {
  return {
    id: row.id,
    name: row.name,
    total: totalRoomItems(row),
    pic: row.person_in_charge,
  };
}

export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const supabase = getSupabaseAdmin();

    const { data, error } = await supabase
      .from("rooms")
      .update({
        name: body.name,
        person_in_charge: body.personInCharge,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("id, name, person_in_charge, items(quantity)")
      .maybeSingle();

    if (error) throw error;
    if (!data) return fail("Ruangan tidak ditemukan atau sudah dihapus. Refresh halaman lalu coba lagi.", 404);

    await writeActivityLog(supabase, "Mengedit data ruangan", data.name);
    return ok(toRoom(data));
  } catch (error) {
    return fail(error, 400);
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { id } = await params;
    const supabase = getSupabaseAdmin();
    const { data: room, error: findError } = await supabase
      .from("rooms")
      .select("name")
      .eq("id", id)
      .maybeSingle();

    if (findError) throw findError;
    if (!room) return fail("Ruangan tidak ditemukan atau sudah dihapus. Refresh halaman lalu coba lagi.", 404);

    const { error } = await supabase
      .from("rooms")
      .delete()
      .eq("id", id);

    if (error) throw error;
    await writeActivityLog(supabase, "Menghapus data ruangan", room.name);
    return ok({ deleted: true, name: room.name });
  } catch (error) {
    return fail(error, 400);
  }
}
