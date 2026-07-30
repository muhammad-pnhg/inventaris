import { fail, ok } from "../../../lib/api-response";
import { writeActivityLog } from "../../../lib/activity-log";
import { getSupabaseAdmin } from "../../../lib/supabase-admin";

function totalRoomItems(room) {
  return room.items?.reduce((total, item) => total + Number(item.quantity ?? 0), 0) ?? 0;
}

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("rooms")
      .select("id, name, person_in_charge, items(quantity)")
      .order("name");

    if (error) throw error;
    return ok(data.map((room) => ({
      id: room.id,
      name: room.name,
      pic: room.person_in_charge,
      total: totalRoomItems(room),
    })));
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("rooms")
      .insert({ name: body.name, person_in_charge: body.personInCharge })
      .select("id, name, person_in_charge, items(quantity)")
      .single();

    if (error) throw error;
    await writeActivityLog(supabase, "Menambah data ruangan", data.name);
    return ok({
      id: data.id,
      name: data.name,
      total: totalRoomItems(data),
      pic: data.person_in_charge,
    }, { status: 201 });
  } catch (error) {
    return fail(error, 400);
  }
}
