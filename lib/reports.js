import { getSupabaseAdmin } from "./supabase-admin";

export const reportTitles = {
  inventaris: "Laporan Inventaris",
  peminjaman: "Laporan Peminjaman",
  pengembalian: "Laporan Pengembalian",
  "barang-rusak": "Laporan Barang Rusak",
};

export function formatDate(value) {
  if (!value) return "-";
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(new Date(value));
}

function applyDateFilter(query, column, start, end) {
  let nextQuery = query;
  if (start) nextQuery = nextQuery.gte(column, start);
  if (end) nextQuery = nextQuery.lte(column, end);
  return nextQuery;
}

export async function getReportData(type, start, end) {
  const supabase = getSupabaseAdmin();

  if (type === "peminjaman") {
    const query = applyDateFilter(
      supabase.from("loans").select("borrower_name, quantity, loan_date, expected_return_date, status, purpose, items(name)").order("loan_date", { ascending: false }),
      "loan_date",
      start,
      end,
    );
    const { data, error } = await query;
    if (error) throw error;
    return {
      headers: ["Nama Peminjam", "Barang", "Jumlah", "Tanggal Pinjam", "Tanggal Kembali", "Status", "Keperluan"],
      rows: data.map((loan) => [loan.borrower_name, loan.items?.name ?? "-", loan.quantity, formatDate(loan.loan_date), formatDate(loan.expected_return_date), loan.status === "Proses" ? "Dibatalkan" : loan.status, loan.purpose ?? "-"]),
    };
  }

  if (type === "pengembalian") {
    const query = applyDateFilter(
      supabase.from("returns").select("return_date, returned_quantity, return_condition, notes, loans(borrower_name, items(name))").order("return_date", { ascending: false }),
      "return_date",
      start,
      end,
    );
    const { data, error } = await query;
    if (error) throw error;
    return {
      headers: ["Nama Peminjam", "Barang", "Jumlah Kembali", "Tanggal Kembali", "Kondisi", "Keterangan"],
      rows: data.map((item) => [item.loans?.borrower_name ?? "-", item.loans?.items?.name ?? "-", item.returned_quantity, formatDate(item.return_date), item.return_condition, item.notes ?? "-"]),
    };
  }

  const query = supabase
    .from("items")
    .select("code, name, quantity, condition, status, entry_date, categories(name), rooms(name)")
    .order("code");
  const { data, error } = await query;
  if (error) throw error;

  const filtered = type === "barang-rusak" ? data.filter((item) => item.condition !== "Baik") : data;
  return {
    headers: ["Kode Barang", "Nama Barang", "Kategori", "Ruangan", "Jumlah", "Kondisi", "Status", "Tanggal Masuk"],
    rows: filtered.map((item) => [item.code, item.name, item.categories?.name ?? "-", item.rooms?.name ?? "-", item.quantity, item.condition, item.status, formatDate(item.entry_date)]),
  };
}
