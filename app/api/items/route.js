import { fail, ok } from "../../../lib/api-response";
import { writeActivityLog } from "../../../lib/activity-log";
import { getSupabaseAdmin } from "../../../lib/supabase-admin";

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

async function resolveRelationIds(supabase, body) {
  let categoryId = body.categoryId;
  let roomId = body.roomId ?? null;
  const roomName = body.room && body.room !== "-" ? body.room : "";

  if (!categoryId && body.category) {
    const { data, error } = await supabase.from("categories").select("id").eq("name", body.category).single();
    if (error) throw error;
    categoryId = data.id;
  }

  if (!roomId && roomName) {
    const { data, error } = await supabase.from("rooms").select("id").eq("name", roomName).maybeSingle();
    if (error) throw error;
    if (!data) throw new Error(`Ruangan "${roomName}" tidak ditemukan.`);
    roomId = data.id;
  }

  return { categoryId, roomId };
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search");
    const category = searchParams.get("category");
    const condition = searchParams.get("condition");
    const supabase = getSupabaseAdmin();

    let query = supabase
      .from("items")
      .select("id, code, name, quantity, condition, status, entry_date, description, categories(name), rooms(name)")
      .order("created_at", { ascending: false });

    if (search) query = query.or(`code.ilike.%${search}%,name.ilike.%${search}%`);
    if (condition) query = query.eq("condition", condition);
    if (category) query = query.eq("categories.name", category);

    const { data, error } = await query;
    if (error) throw error;

    return ok(data.map(toItem));
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const supabase = getSupabaseAdmin();
    const { categoryId, roomId } = await resolveRelationIds(supabase, body);
    const { data, error } = await supabase
      .from("items")
      .insert({
        code: body.code,
        name: body.name,
        category_id: categoryId,
        room_id: roomId,
        quantity: Number(body.quantity ?? 1),
        condition: body.condition ?? "Baik",
        status: body.status ?? "Tersedia",
        entry_date: body.entryDate,
        description: body.description,
      })
      .select("id, code, name, quantity, condition, status, entry_date, description, categories(name), rooms(name)")
      .single();

    if (error) throw error;
    await writeActivityLog(supabase, "Menambah data barang", `${data.code} - ${data.name}`);
    return ok(toItem(data), { status: 201 });
  } catch (error) {
    return fail(error, 400);
  }
}
