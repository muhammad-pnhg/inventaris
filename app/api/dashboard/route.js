import { fail, ok } from "../../../lib/api-response";
import { getSupabaseAdmin } from "../../../lib/supabase-admin";

export async function GET() {
  try {
    const supabase = getSupabaseAdmin();

    const [itemsResult, loansResult, categoriesResult, logsResult] = await Promise.all([
      supabase.from("items").select("condition, quantity"),
      supabase.from("loans").select("loan_date"),
      supabase.from("items").select("quantity, categories(name)"),
      supabase.from("activity_logs").select("user_name, role, activity, description, created_at").order("created_at", { ascending: false }).limit(5),
    ]);

    for (const result of [itemsResult, loansResult, categoriesResult, logsResult]) {
      if (result.error) throw result.error;
    }

    const totalItems = itemsResult.data.reduce((sum, item) => sum + item.quantity, 0);
    const goodItems = itemsResult.data.filter((item) => item.condition === "Baik").reduce((sum, item) => sum + item.quantity, 0);
    const damagedItems = totalItems - goodItems;
    const categoryTotals = new Map();

    categoriesResult.data.forEach((item) => {
      const name = item.categories?.name ?? "Tanpa Kategori";
      categoryTotals.set(name, (categoryTotals.get(name) ?? 0) + item.quantity);
    });

    const monthTotals = new Map();
    loansResult.data.forEach((loan) => {
      const month = new Intl.DateTimeFormat("id-ID", { month: "short" }).format(new Date(loan.loan_date));
      monthTotals.set(month, (monthTotals.get(month) ?? 0) + 1);
    });

    return ok({
      stats: {
        totalItems,
        goodItems,
        damagedItems,
        totalLoans: loansResult.data.length,
      },
      categoryChart: Array.from(categoryTotals, ([name, total]) => ({ name, total })),
      loanTrend: Array.from(monthTotals, ([month, total]) => ({ month, total })),
      activities: logsResult.data.map((log) => ({
        user: log.user_name,
        role: log.role,
        activity: log.activity,
        note: log.description,
        time: new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(new Date(log.created_at)),
      })),
    });
  } catch (error) {
    return fail(error);
  }
}
