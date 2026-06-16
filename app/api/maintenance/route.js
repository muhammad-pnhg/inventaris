import { fail, ok } from "../../../lib/api-response";
import { writeActivityLog } from "../../../lib/activity-log";
import { getSupabaseAdmin } from "../../../lib/supabase-admin";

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

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("maintenance_records")
      .select("id, item_id, schedule_date, condition_before, status, notes, items(code, name, rooms(name))")
      .order("schedule_date", { ascending: false });

    if (error) throw error;
    return ok(data.map(toMaintenance));
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("maintenance_records")
      .insert({
        item_id: body.itemId,
        schedule_date: body.scheduleDate || new Date().toISOString().slice(0, 10),
        condition_before: body.conditionBefore || "Rusak Ringan",
        status: body.status || "Terjadwal",
        notes: body.notes,
      })
      .select("id, item_id, schedule_date, condition_before, status, notes, items(code, name, rooms(name))")
      .single();

    if (error) throw error;
    await writeActivityLog(supabase, "Menambah data perawatan", `${data.items?.code ?? "-"} - ${data.items?.name ?? "barang"}`);
    return ok(toMaintenance(data), { status: 201 });
  } catch (error) {
    return fail(error, 400);
  }
}
