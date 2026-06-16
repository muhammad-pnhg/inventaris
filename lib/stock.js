export async function getAvailableStock(supabase, itemId, ignoredLoanId) {
  const { data: item, error: itemError } = await supabase
    .from("items")
    .select("quantity, name")
    .eq("id", itemId)
    .single();

  if (itemError) throw itemError;

  let activeLoansQuery = supabase
    .from("loans")
    .select("id, quantity")
    .eq("item_id", itemId)
    .in("status", ["Dipinjam", "Proses"]);

  if (ignoredLoanId) activeLoansQuery = activeLoansQuery.neq("id", ignoredLoanId);

  const { data: activeLoans, error: loansError } = await activeLoansQuery;
  if (loansError) throw loansError;

  const borrowed = activeLoans.reduce((sum, loan) => sum + Number(loan.quantity || 0), 0);
  return {
    itemName: item.name,
    total: Number(item.quantity || 0),
    borrowed,
    available: Math.max(Number(item.quantity || 0) - borrowed, 0),
  };
}

export async function assertEnoughStock(supabase, itemId, requestedQuantity, ignoredLoanId) {
  const requested = Number(requestedQuantity || 0);
  if (requested <= 0) throw new Error("Jumlah pinjam harus lebih dari 0.");

  const stock = await getAvailableStock(supabase, itemId, ignoredLoanId);
  if (requested > stock.available) {
    throw new Error(`Stok ${stock.itemName} tidak cukup. Tersedia ${stock.available}, diminta ${requested}.`);
  }

  return stock;
}
