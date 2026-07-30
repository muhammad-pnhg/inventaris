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

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const force = searchParams.get("force") === "true";
    const supabase = getSupabaseAdmin();

    const { data: item, error: findError } = await supabase
      .from("items")
      .select("code, name")
      .eq("id", id)
      .maybeSingle();

    if (findError) throw findError;
    if (!item) return fail("Barang tidak ditemukan atau sudah dihapus. Refresh halaman lalu coba lagi.", 404);

    if (force) {
      const { data: itemLoans, error: loanListError } = await supabase
        .from("loans")
        .select("id")
        .eq("item_id", id);

      if (loanListError) throw loanListError;
      const loanIds = itemLoans.map((loan) => loan.id);

      if (loanIds.length) {
        const { error: returnDeleteError } = await supabase
          .from("returns")
          .delete()
          .in("loan_id", loanIds);
        if (returnDeleteError) throw returnDeleteError;
      }

      const { error: loanDeleteError } = await supabase
        .from("loans")
        .delete()
        .eq("item_id", id);
      if (loanDeleteError) throw loanDeleteError;

      const { error: maintenanceDeleteError } = await supabase
        .from("maintenance_records")
        .delete()
        .eq("item_id", id);
      if (maintenanceDeleteError) throw maintenanceDeleteError;
    }

    const { error } = await supabase
      .from("items")
      .delete()
      .eq("id", id);

    if (error?.code === "23503") {
      return fail("Barang memiliki riwayat peminjaman. Jika tetap dihapus, riwayat peminjaman dan pengembalian barang ini juga akan ikut terhapus.", 409);
    }
    if (error) throw error;

    await writeActivityLog(supabase, force ? "Menghapus paksa data barang" : "Menghapus data barang", `${item.code} - ${item.name}`);
    return ok({ deleted: true, code: item.code, name: item.name });
  } catch (error) {
    return fail(error, 400);
  }
}
