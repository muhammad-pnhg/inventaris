import { getSupabaseAdmin } from "./supabase-admin";

export const reportTitles = {
  inventaris: "Laporan Inventaris",
  peminjaman: "Laporan Peminjaman",
  pengembalian: "Laporan Pengembalian",
  "barang-rusak": "Laporan Barang Rusak",
  riwayat: "Laporan Riwayat Aktivitas",
};

export function formatDate(value, includeTime = false) {
  if (!value) return "-";

  if (value instanceof Date) {
    const day = String(value.getDate()).padStart(2, "0");
    const month = String(value.getMonth() + 1).padStart(2, "0");
    const year = value.getFullYear();
    if (includeTime) {
      const hours = String(value.getHours()).padStart(2, "0");
      const minutes = String(value.getMinutes()).padStart(2, "0");
      return `${day}/${month}/${year} ${hours}.${minutes}`;
    }
    return `${day}/${month}/${year}`;
  }
  
  const strVal = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(strVal)) {
    const [year, month, day] = strVal.split("-");
    return `${day}/${month}/${year}`;
  }

  const date = new Date(value);
  if (isNaN(date.getTime())) return strVal;

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();

  if (includeTime) {
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    return `${day}/${month}/${year} ${hours}.${minutes}`;
  }

  return `${day}/${month}/${year}`;
}

function applyDateFilter(query, column, start, end) {
  let nextQuery = query;
  if (start) nextQuery = nextQuery.gte(column, start);
  if (end) nextQuery = nextQuery.lte(column, end);
  return nextQuery;
}

export async function getReportData(type, start, end) {
  const supabase = getSupabaseAdmin();

  if (type === "riwayat" || type === "log-aktivitas" || type === "activity-logs") {
    let query = supabase
      .from("activity_logs")
      .select("created_at, user_name, role, activity, description")
      .order("created_at", { ascending: false });
    query = applyDateFilter(query, "created_at", start, end);
    const { data, error } = await query;
    if (error) throw error;
    return {
      headers: ["Waktu", "Nama Pengguna", "Role", "Aktivitas", "Keterangan"],
      rows: data.map((log) => [
        formatDate(log.created_at, true),
        log.user_name ?? "-",
        log.role ?? "-",
        log.activity ?? "-",
        log.description ?? "-",
      ]),
    };
  }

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
