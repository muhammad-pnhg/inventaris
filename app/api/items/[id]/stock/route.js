import { fail, ok } from "../../../../../lib/api-response";
import { getSupabaseAdmin } from "../../../../../lib/supabase-admin";
import { getAvailableStock } from "../../../../../lib/stock";

export async function GET(request, { params }) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const ignoredLoanId = searchParams.get("ignoredLoanId");
    const supabase = getSupabaseAdmin();
    const stock = await getAvailableStock(supabase, id, ignoredLoanId);
    return ok(stock);
  } catch (error) {
    return fail(error, 400);
  }
}
