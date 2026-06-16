import { fail, ok } from "../../../lib/api-response";
import { writeActivityLog } from "../../../lib/activity-log";
import { getSupabaseAdmin } from "../../../lib/supabase-admin";

export async function POST(request) {
  try {
    const body = await request.json();
    const supabase = getSupabaseAdmin();
    const { data: loan, error: loanError } = await supabase
      .from("loans")
      .select("borrower_name, items(name)")
      .eq("id", body.loanId)
      .single();

    if (loanError) throw loanError;

    const { data, error } = await supabase
      .from("returns")
      .insert({
        loan_id: body.loanId,
        returned_quantity: Number(body.returnedQuantity ?? 1),
        return_condition: body.returnCondition ?? "Baik",
        notes: body.notes,
      })
      .select()
      .single();

    if (error) throw error;

    const { error: updateError } = await supabase.from("loans").update({ status: "Dikembalikan", updated_at: new Date().toISOString() }).eq("id", body.loanId);
    if (updateError) throw updateError;

    await writeActivityLog(supabase, "Memproses pengembalian", `${loan.borrower_name} mengembalikan ${loan.items?.name ?? "barang"}`);

    return ok(data, { status: 201 });
  } catch (error) {
    return fail(error, 400);
  }
}
