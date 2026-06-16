import { fail, ok } from "../../../../lib/api-response";
import { writeActivityLog } from "../../../../lib/activity-log";
import { getSupabaseAdmin } from "../../../../lib/supabase-admin";

function toMaintenance(row) {
  return {
    id: row.id,
    itemId: row.item_id,
    code: row.items?.code ?? "-",
    itemName: row.items?.name ?? "-",
    room: row.items?.rooms?.name ?? "-",
    condition: row.condition_before,
    scheduleDate: row.schedule_date,
    status: row.status,
    notes: row.notes,
  };
}

export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("maintenance_records")
      .update({
        item_id: body.itemId,
        schedule_date: body.scheduleDate,
        condition_before: body.conditionBefore,
        status: body.status,
        notes: body.notes,
        updated_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("id, item_id, schedule_date, condition_before, status, notes, items(code, name, rooms(name))")
      .single();

    if (error) throw error;
    await writeActivityLog(supabase, "Mengedit data perawatan", `${data.items?.code ?? "-"} - ${data.items?.name ?? "barang"}`);
    return ok(toMaintenance(data));
  } catch (error) {
    return fail(error, 400);
  }
}

export async function DELETE(_request, { params }) {
  try {
    const { id } = await params;
    const supabase = getSupabaseAdmin();

    const { data: record, error: findError } = await supabase
      .from("maintenance_records")
      .select("id, items(code, name)")
      .eq("id", id)
      .maybeSingle();

    if (findError) throw findError;
    if (!record) return fail("Data perawatan tidak ditemukan atau sudah dihapus. Refresh halaman lalu coba lagi.", 404);

    const { error } = await supabase
      .from("maintenance_records")
      .delete()
      .eq("id", id);

    if (error) throw error;

    const itemLabel = `${record.items?.code ?? "-"} - ${record.items?.name ?? "barang"}`;
    await writeActivityLog(supabase, "Menghapus data perawatan", itemLabel);
    return ok({ deleted: true, item: itemLabel });
  } catch (error) {
    return fail(error, 400);
  }
}
