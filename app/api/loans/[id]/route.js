import { fail, ok } from "../../../../lib/api-response";
import { writeActivityLog } from "../../../../lib/activity-log";
import { getSupabaseAdmin } from "../../../../lib/supabase-admin";
import { adjustItemQuantity, assertEnoughStock } from "../../../../lib/stock";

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
    const { data: existingLoan, error: existingError } = await supabase
      .from("loans")
      .select("item_id, quantity, status")
      .eq("id", id)
      .single();

    if (existingError) throw existingError;

    if (body.action === "cancel" && existingLoan.status === "Dipinjam") {
      await adjustItemQuantity(supabase, existingLoan.item_id, Number(existingLoan.quantity || 0));
    }

    if (body.action !== "cancel") {
      const nextQuantity = Number(body.quantity ?? 1);
      if (existingLoan.item_id === body.itemId) {
        const additionalQuantity = nextQuantity - Number(existingLoan.quantity || 0);
        if (additionalQuantity > 0) await assertEnoughStock(supabase, body.itemId, additionalQuantity);
        await adjustItemQuantity(supabase, body.itemId, -additionalQuantity);
      } else {
        await assertEnoughStock(supabase, body.itemId, nextQuantity);
        if (existingLoan.status === "Dipinjam") await adjustItemQuantity(supabase, existingLoan.item_id, Number(existingLoan.quantity || 0));
        await adjustItemQuantity(supabase, body.itemId, -nextQuantity);
      }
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
