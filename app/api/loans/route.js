import { fail, ok } from "../../../lib/api-response";
import { writeActivityLog } from "../../../lib/activity-log";
import { getSupabaseAdmin } from "../../../lib/supabase-admin";
import { adjustItemQuantity, assertEnoughStock } from "../../../lib/stock";

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("loans")
      .select("id, borrower_name, borrower_phone, item_id, quantity, loan_date, expected_return_date, purpose, status, items(name)")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return ok(data.map((loan) => ({
      id: loan.id,
      borrower: loan.borrower_name,
      phone: loan.borrower_phone,
      item: loan.items?.name ?? "-",
      itemId: loan.item_id,
      qty: loan.quantity,
      date: loan.loan_date,
      returnDate: loan.expected_return_date,
      purpose: loan.purpose,
      status: loan.status === "Proses" ? "Dibatalkan" : loan.status,
    })));
  } catch (error) {
    return fail(error);
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const supabase = getSupabaseAdmin();
    const quantity = Number(body.quantity ?? 1);
    await assertEnoughStock(supabase, body.itemId, quantity);
    const { data, error } = await supabase
      .from("loans")
      .insert({
        borrower_name: body.borrowerName,
        borrower_phone: body.borrowerPhone,
        item_id: body.itemId,
        quantity,
        loan_date: body.loanDate || new Date().toISOString().slice(0, 10),
        expected_return_date: body.expectedReturnDate || null,
        purpose: body.purpose,
        status: "Dipinjam",
      })
      .select()
      .single();

    if (error) throw error;
    await adjustItemQuantity(supabase, body.itemId, -quantity);
    await writeActivityLog(supabase, "Menambah peminjaman", `${body.borrowerName} meminjam ${quantity} barang`);
    return ok(data, { status: 201 });
  } catch (error) {
    return fail(error, 400);
  }
}
