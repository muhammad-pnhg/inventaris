export async function getAvailableStock(supabase, itemId, ignoredLoanId) {
  const { data: item, error: itemError } = await supabase
    .from("items")
    .select("quantity, name")
    .eq("id", itemId)
    .single();

  if (itemError) throw itemError;
  let ignoredQuantity = 0;

  if (ignoredLoanId) {
    const { data: ignoredLoan, error: ignoredLoanError } = await supabase
      .from("loans")
      .select("item_id, quantity, status")
      .eq("id", ignoredLoanId)
      .maybeSingle();

    if (ignoredLoanError) throw ignoredLoanError;
    if (ignoredLoan?.item_id === itemId && ignoredLoan.status === "Dipinjam") {
      ignoredQuantity = Number(ignoredLoan.quantity || 0);
    }
  }

  let activeLoansQuery = supabase
    .from("loans")
    .select("id, quantity")
    .eq("item_id", itemId)
    .eq("status", "Dipinjam");

  if (ignoredLoanId) activeLoansQuery = activeLoansQuery.neq("id", ignoredLoanId);

  const { data: activeLoans, error: loansError } = await activeLoansQuery;
  if (loansError) throw loansError;

  const borrowed = activeLoans.reduce((sum, loan) => sum + Number(loan.quantity || 0), 0);
  const available = Number(item.quantity || 0) + ignoredQuantity;
  return {
    itemName: item.name,
    total: available + borrowed,
    borrowed,
    available,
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

export async function adjustItemQuantity(supabase, itemId, delta) {
  const change = Number(delta || 0);
  if (!itemId || change === 0) return null;

  const { data: item, error: itemError } = await supabase
    .from("items")
    .select("quantity, name")
    .eq("id", itemId)
    .single();

  if (itemError) throw itemError;

  const nextQuantity = Number(item.quantity || 0) + change;
  if (nextQuantity < 0) {
    throw new Error(`Stok ${item.name} tidak cukup. Tersedia ${item.quantity}, diminta ${Math.abs(change)}.`);
  }

  const { error: updateError } = await supabase
    .from("items")
    .update({ quantity: nextQuantity, updated_at: new Date().toISOString() })
    .eq("id", itemId);

  if (updateError) throw updateError;
  return nextQuantity;
}
