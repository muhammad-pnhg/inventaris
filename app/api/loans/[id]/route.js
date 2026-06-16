import { fail, ok } from "../../../../lib/api-response";
import { writeActivityLog } from "../../../../lib/activity-log";
import { getSupabaseAdmin } from "../../../../lib/supabase-admin";
import { assertEnoughStock } from "../../../../lib/stock";

function toLoan(row) {
  return {
    id: row.id,
    borrower: row.borrower_name,
    phone: row.borrower_phone,
    item: row.items?.name ?? "-",
    itemId: row.item_id,
    qty: row.quantity,
    date: row.loan_date,
    returnDate: row.expected_return_date,
    purpose: row.purpose,
    status: row.status === "Proses" ? "Dibatalkan" : row.status,
  };
}

export async function PATCH(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const supabase = getSupabaseAdmin();

    if (body.action !== "cancel") {
      await assertEnoughStock(supabase, body.itemId, body.quantity, id);
    }

    const updatePayload = body.action === "cancel"
      ? {
          status: "Proses",
          updated_at: new Date().toISOString(),
        }
      : {
          borrower_name: body.borrowerName,
          borrower_phone: body.borrowerPhone,
          item_id: body.itemId,
          quantity: Number(body.quantity ?? 1),
          loan_date: body.loanDate || new Date().toISOString().slice(0, 10),
          expected_return_date: body.expectedReturnDate || null,
          purpose: body.purpose,
          updated_at: new Date().toISOString(),
        };

    const { data, error } = await supabase
      .from("loans")
      .update(updatePayload)
      .eq("id", id)
      .select("id, borrower_name, borrower_phone, item_id, quantity, loan_date, expected_return_date, purpose, status, items(name)")
      .single();

    if (error) throw error;

    await writeActivityLog(
      supabase,
      body.action === "cancel" ? "Membatalkan peminjaman" : "Mengedit peminjaman",
      `${data.borrower_name} - ${data.items?.name ?? "barang"}`,
    );

    return ok(toLoan(data));
  } catch (error) {
    return fail(error, 400);
  }
}
