"use client";

import { useRouter } from "next/navigation";
import {
  Activity,
  Bell,
  Boxes,
  CheckCircle2,
  ClipboardCheck,
  ClipboardList,
  DoorOpen,
  Download,
  Edit3,
  Eye,
  FileDown,
  FileSpreadsheet,
  Gauge,
  LogOut,
  Menu,
  Plus,
  RefreshCcw,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  Wrench,
  X,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { isValidElement, useEffect, useMemo, useRef, useState } from "react";
import { defaultSettings } from "../lib/default-settings";

const categories = ["Komputer", "Jaringan", "Periferal", "Furniture", "Software"];
const conditions = ["Baik", "Rusak Ringan", "Rusak Berat"];

const items = [
  { code: "LAB-PC-001", name: "PC Client Lenovo", category: "Komputer", room: "Lab Komputer 1", qty: 24, condition: "Baik", status: "Tersedia" },
  { code: "LAB-SRV-001", name: "Server Lokal", category: "Komputer", room: "Ruang Server", qty: 1, condition: "Baik", status: "Digunakan" },
  { code: "NET-RTR-002", name: "Router MikroTik", category: "Jaringan", room: "Ruang Server", qty: 2, condition: "Baik", status: "Tersedia" },
  { code: "PRJ-EP-004", name: "Proyektor Epson", category: "Periferal", room: "Lab Komputer 2", qty: 2, condition: "Rusak Ringan", status: "Perawatan" },
  { code: "KBD-USB-038", name: "Keyboard USB", category: "Periferal", room: "Gudang Lab", qty: 38, condition: "Baik", status: "Tersedia" },
  { code: "CHR-LAB-030", name: "Kursi Laboratorium", category: "Furniture", room: "Lab Komputer 1", qty: 30, condition: "Rusak Berat", status: "Tidak Aktif" },
];

const rooms = [
  { name: "Lab Komputer 1", total: 58, pic: "Ibu Siti Aminah" },
  { name: "Lab Komputer 2", total: 36, pic: "Bapak Ahmad Fauzi" },
  { name: "Ruang Server", total: 9, pic: "Administrator" },
  { name: "Gudang Lab", total: 71, pic: "Bapak Nur Hidayat" },
];

const loans = [
  { borrower: "Rahma Kelas VI", item: "Proyektor Epson", qty: 1, date: "2026-06-03", returnDate: "2026-06-05", status: "Dikembalikan" },
  { borrower: "Pak Dimas", item: "Laptop Guru", qty: 1, date: "2026-06-07", returnDate: "2026-06-14", status: "Dipinjam" },
  { borrower: "OSIS MI", item: "Speaker Aktif", qty: 2, date: "2026-06-10", returnDate: "2026-06-12", status: "Proses" },
];

const activities = [
  { user: "Administrator", role: "Admin", activity: "Menambah data barang", time: "13 Jun 2026, 08.15", note: "PC Client Lenovo ditambahkan" },
  { user: "Administrator", role: "Admin", activity: "Memproses peminjaman", time: "13 Jun 2026, 09.30", note: "Laptop Guru dipinjam" },
  { user: "Administrator", role: "Admin", activity: "Update kondisi barang", time: "12 Jun 2026, 14.05", note: "Proyektor masuk perawatan" },
  { user: "Administrator", role: "Admin", activity: "Export laporan", time: "11 Jun 2026, 10.40", note: "Laporan inventaris bulanan" },
];

const categoryChart = [
  { name: "Komputer", total: 25 },
  { name: "Jaringan", total: 12 },
  { name: "Periferal", total: 46 },
  { name: "Furniture", total: 30 },
  { name: "Software", total: 18 },
];

const loanTrend = [
  { month: "Jan", total: 8 },
  { month: "Feb", total: 12 },
  { month: "Mar", total: 10 },
  { month: "Apr", total: 17 },
  { month: "Mei", total: 14 },
  { month: "Jun", total: 21 },
];

const navigation = [
  { label: "Dashboard", icon: Gauge },
  { label: "Data Barang", icon: Boxes },
  { label: "Data Ruangan", icon: DoorOpen },
  { label: "Peminjaman", icon: ClipboardList },
  { label: "Pengembalian", icon: ClipboardCheck },
  { label: "Perawatan", icon: Wrench },
  { label: "Laporan", icon: FileSpreadsheet },
  { label: "Log Aktivitas", icon: Activity },
  { label: "Pengaturan", icon: Settings },
];

function Badge({ children, tone = "neutral" }) {
  return <span className={`badge ${tone}`}>{children}</span>;
}

function IconButton({ icon: Icon, label, onClick }) {
  return (
    <button className="icon-button" aria-label={label} title={label} onClick={onClick} type="button">
      <Icon size={18} />
    </button>
  );
}

function SectionTitle({ title, subtitle, action }) {
  return (
    <div className="section-title">
      <div>
        <h2>{title}</h2>
        {subtitle ? <p>{subtitle}</p> : null}
      </div>
      {action}
    </div>
  );
}

function SearchFilter({ search, setSearch, filters = [] }) {
  return (
    <div className="table-tools">
      <label className="search-box">
        <Search size={18} />
        <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari data..." />
      </label>
      {filters.map((filter) => (
        <label className="select-box" key={filter.label}>
          <SlidersHorizontal size={17} />
          <select value={filter.value} onChange={(event) => filter.onChange(event.target.value)}>
            <option value="">Semua {filter.label}</option>
            {filter.options.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
      ))}
    </div>
  );
}

const indonesianMonths = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const indonesianWeekdays = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

function formatDateInput(value) {
  if (!value) return "";
  const str = String(value).trim();
  if (str.includes("/")) return str;
  const datePart = str.split("T")[0];
  const parts = datePart.split("-");
  if (parts.length === 3 && parts[0].length === 4) {
    const [year, month, day] = parts;
    return `${day}/${month}/${year}`;
  }
  return str;
}

function toDateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function IndonesianDatePicker({ value, onChange, label }) {
  const selectedDate = value ? new Date(`${value}T00:00:00`) : null;
  const [open, setOpen] = useState(false);
  const [viewDate, setViewDate] = useState(selectedDate || new Date());
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const previousMonthDays = new Date(year, month, 0).getDate();
  const cells = [];

  for (let index = 0; index < 42; index += 1) {
    const dayNumber = index - firstDay + 1;
    const isCurrentMonth = dayNumber >= 1 && dayNumber <= daysInMonth;
    const displayDay = isCurrentMonth
      ? dayNumber
      : dayNumber < 1
        ? previousMonthDays + dayNumber
        : dayNumber - daysInMonth;
    const cellDate = new Date(year, month, dayNumber);
    const dateValue = toDateInputValue(cellDate);

    cells.push({
      day: displayDay,
      value: dateValue,
      current: isCurrentMonth,
      selected: value === dateValue,
    });
  }

  const moveMonth = (step) => {
    setViewDate((current) => new Date(current.getFullYear(), current.getMonth() + step, 1));
  };

  const chooseDate = (dateValue) => {
    onChange(dateValue);
    setOpen(false);
  };

  return (
    <div className="id-date-picker">
      <button type="button" className="date-trigger" onClick={() => setOpen((current) => !current)} aria-label={label}>
        <span>{value ? formatDateInput(value) : "dd/mm/yyyy"}</span>
        <CalendarIcon />
      </button>
      {open ? (
        <div className="id-calendar">
          <div className="calendar-head">
            <button type="button" onClick={() => moveMonth(-1)} aria-label="Bulan sebelumnya">‹</button>
            <strong>{indonesianMonths[month]} {year}</strong>
            <button type="button" onClick={() => moveMonth(1)} aria-label="Bulan berikutnya">›</button>
          </div>
          <div className="calendar-grid weekdays">
            {indonesianWeekdays.map((day) => <span key={day}>{day}</span>)}
          </div>
          <div className="calendar-grid">
            {cells.map((cell) => (
              <button
                type="button"
                key={cell.value}
                className={`${cell.current ? "" : "muted-day"} ${cell.selected ? "selected-day" : ""}`}
                onClick={() => chooseDate(cell.value)}
              >
                {cell.day}
              </button>
            ))}
          </div>
          <div className="calendar-actions">
            <button type="button" onClick={() => { onChange(""); setOpen(false); }}>Bersihkan</button>
            <button type="button" onClick={() => chooseDate(toDateInputValue(new Date()))}>Hari ini</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function CalendarIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
      <path fill="currentColor" d="M7 2a1 1 0 0 1 1 1v1h8V3a1 1 0 1 1 2 0v1h1.5A2.5 2.5 0 0 1 22 6.5v13A2.5 2.5 0 0 1 19.5 22h-15A2.5 2.5 0 0 1 2 19.5v-13A2.5 2.5 0 0 1 4.5 4H6V3a1 1 0 0 1 1-1Zm12.5 8h-15v9.5a.5.5 0 0 0 .5.5h14a.5.5 0 0 0 .5-.5V10ZM5 6a.5.5 0 0 0-.5.5V8h15V6.5A.5.5 0 0 0 19 6H5Z" />
    </svg>
  );
}

function StatusBadge({ value }) {
  const tone = value.includes("Baik") || value.includes("Tersedia") || value.includes("Aktif") || value.includes("Dikembalikan")
    ? "success"
    : value.includes("Rusak") || value.includes("Tidak")
      ? "danger"
      : "warning";
  return <Badge tone={tone}>{value}</Badge>;
}

function SuccessToast({ message, onClose }) {
  if (!message) return null;

  return (
    <div className="success-toast" role="status" aria-live="polite">
      <CheckCircle2 size={18} />
      <span>{message}</span>
      <button type="button" onClick={onClose} aria-label="Tutup notifikasi">×</button>
    </div>
  );
}

export function LoginPanel({ onLogin }) {
  const router = useRouter();
  const [settings, setSettings] = useState(defaultSettings);
  const [username, setUsername] = useState("admin");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const submitLogin = async (event) => {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Login gagal.");

      if (onLogin) {
        onLogin();
      } else {
        router.replace("/");
        router.refresh();
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch("/api/settings")
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((payload) => setSettings(payload.data))
      .catch(() => setSettings(defaultSettings));
  }, []);

  return (
    <section className="login-page">
      <div className="login-brand">
        <div className="school-logo">
          <img src="/logo-ya-bakii.png" alt="Logo SD N 02 Tegalpingen" />
        </div>
        <h1>{settings.appName}</h1>
        <p>{settings.schoolName}</p>
      </div>
      <form className="login-form" onSubmit={submitLogin}>
        <h2>Login Pengguna</h2>
        {message ? <div className="notice-panel error-notice">{message}</div> : null}
        <label>
          Username
          <input placeholder="Masukkan username" value={username} onChange={(event) => setUsername(event.target.value)} />
        </label>
        <label>
          Password
          <input placeholder="Masukkan password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
        </label>
        <button type="submit" disabled={loading}>{loading ? "Memeriksa..." : "Login"}</button>
      </form>
    </section>
  );
}

function LogoutButton() {
  const router = useRouter();
  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.replace("/login");
    router.refresh();
  };

  return <button className="logout" onClick={logout} type="button"><LogOut size={19} />Logout</button>;
}

function ChartFrame({ children }) {
  const frameRef = useRef(null);
  const [size, setSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return undefined;

    const updateSize = () => {
      const rect = frame.getBoundingClientRect();
      setSize({
        width: Math.max(0, Math.floor(rect.width)),
        height: Math.max(0, Math.floor(rect.height)),
      });
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(frame);

    return () => observer.disconnect();
  }, []);

  return <div className="chart" ref={frameRef}>{size.width > 0 && size.height > 0 ? children(size) : null}</div>;
}

function Dashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  useEffect(() => {
    let active = true;
    fetch("/api/dashboard")
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((payload) => {
        if (active) setDashboardData(payload.data);
      })
      .catch(() => {
        if (active) setDashboardData(null);
      });
    return () => {
      active = false;
    };
  }, []);

  const dashboardStats = dashboardData?.stats;
  const dashboardCategoryChart = dashboardData?.categoryChart ?? [];
  const dashboardLoanTrend = dashboardData?.loanTrend ?? [];

  const stats = [
    { label: "Total Barang", value: String(dashboardStats?.totalItems ?? 0), icon: Boxes, tone: "dark" },
    { label: "Barang Baik", value: String(dashboardStats?.goodItems ?? 0), icon: CheckCircle2, tone: "green" },
    { label: "Barang Rusak", value: String(dashboardStats?.damagedItems ?? 0), icon: Wrench, tone: "amber" },
    { label: "Total Peminjaman", value: String(dashboardStats?.totalLoans ?? 0), icon: ClipboardList, tone: "blue" },
  ];

  return (
    <div className="page-stack">
      <SectionTitle title="Dashboard" subtitle="Ringkasan inventaris laboratorium komputer sekolah." />
      <div className="stats-grid">
        {stats.map((stat) => (
          <article className="stat-card" key={stat.label}>
            <div className={`stat-icon ${stat.tone}`}>
              <stat.icon size={22} />
            </div>
            <div>
              <p>{stat.label}</p>
              <strong>{stat.value}</strong>
            </div>
          </article>
        ))}
      </div>
      <div className="charts-grid">
        <article className="panel">
          <h3>Jumlah Barang per Kategori</h3>
          <ChartFrame>
            {({ width, height }) => (
              <BarChart data={dashboardCategoryChart} width={width} height={height}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" tickLine={false} axisLine={false} />
                  <YAxis tickLine={false} axisLine={false} />
                  <Tooltip />
                  <Bar dataKey="total" fill="#991b1b" radius={[6, 6, 0, 0]} />
                </BarChart>
            )}
          </ChartFrame>
        </article>
        <article className="panel">
          <h3>Tren Peminjaman</h3>
          <ChartFrame>
            {({ width, height }) => (
              <LineChart data={dashboardLoanTrend} width={width} height={height}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="total" stroke="#dc2626" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            )}
          </ChartFrame>
        </article>
      </div>
      <ActivityTable data={dashboardData?.activities} />
    </div>
  );
}

function ItemTable() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [condition, setCondition] = useState("");
  const [remoteItems, setRemoteItems] = useState(null);
  const [localItems, setLocalItems] = useState([]);
  const [roomOptions, setRoomOptions] = useState([]);
  const [formMode, setFormMode] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [detailItem, setDetailItem] = useState(null);
  const [itemMessage, setItemMessage] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([
      fetch("/api/items").then((response) => (response.ok ? response.json() : Promise.reject(new Error("Data barang gagal dimuat.")))),
      fetch("/api/rooms").then((response) => (response.ok ? response.json() : Promise.reject(new Error("Data ruangan gagal dimuat.")))),
    ])
      .then(([itemsPayload, roomsPayload]) => {
        if (active) {
          setRemoteItems(itemsPayload.data);
          setLocalItems(itemsPayload.data ?? []);
          setRoomOptions(roomsPayload.data ?? []);
        }
      })
      .catch((error) => {
        if (active) {
          setRemoteItems(null);
          setItemMessage(error.message);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const itemSource = localItems;
  const filtered = useMemo(() => {
    return itemSource.filter((item) => {
      const text = `${item.code} ${item.name} ${item.room}`.toLowerCase();
      return text.includes(search.toLowerCase()) && (!category || item.category === category) && (!condition || item.condition === condition);
    });
  }, [search, category, condition, itemSource]);

  const openCreateForm = () => {
    setSelectedItem(null);
    setDetailItem(null);
    setItemMessage("");
    setFormMode("create");
  };

  const openEditForm = (item) => {
    setSelectedItem(item);
    setDetailItem(null);
    setItemMessage("");
    setFormMode("edit");
  };

  const showDetail = (item) => {
    setDetailItem(item);
    setItemMessage("");
    setFormMode(null);
  };

  const closePanels = () => {
    setFormMode(null);
    setSelectedItem(null);
    setDetailItem(null);
  };

  const saveItem = async (payload) => {
    const isEdit = formMode === "edit" && selectedItem;
    setItemMessage("");

    try {
      const response = await fetch(isEdit && selectedItem.id ? `/api/items/${selectedItem.id}` : "/api/items", {
        method: isEdit && selectedItem.id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: payload.code,
          name: payload.name,
          category: payload.category,
          room: payload.room,
          quantity: payload.qty,
          condition: payload.condition,
          status: payload.status,
          entryDate: payload.entryDate,
          description: payload.description,
        }),
      });

      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Data gagal disimpan.");
      const savedItem = result.data;

      setLocalItems((current) => (
        isEdit
          ? current.map((item) => (item.id === selectedItem.id || item.code === selectedItem.code ? savedItem : item))
          : [savedItem, ...current]
      ));
      setItemMessage(isEdit ? "Data barang berhasil diperbarui." : "Data barang berhasil disimpan.");
      closePanels();
    } catch (error) {
      setItemMessage(error.message || "Data belum tersimpan. Periksa koneksi Supabase dan isi .env.local dengan key asli.");
    }
  };

  const deleteItem = async (item) => {
    const confirmed = window.confirm(`Hapus ${item.code} - ${item.name}? Jika barang memiliki riwayat, sistem akan meminta konfirmasi hapus permanen.`);
    if (!confirmed) return;

    setItemMessage("");
    try {
      if (!item.id) throw new Error("ID barang tidak ditemukan. Refresh halaman lalu coba lagi.");

      const response = await fetch(`/api/items/${item.id}`, { method: "DELETE" });
      const result = await response.json();

      if (response.status === 409) {
        const forceConfirmed = window.confirm(`${result.error}\n\nTetap hapus permanen barang ini beserta seluruh riwayat terkait?`);
        if (!forceConfirmed) {
          setItemMessage("Penghapusan dibatalkan. Untuk barang yang sudah punya riwayat, gunakan status Tidak Aktif agar arsip tetap aman.");
          return;
        }

        const forceResponse = await fetch(`/api/items/${item.id}?force=true`, { method: "DELETE" });
        const forceResult = await forceResponse.json();
        if (!forceResponse.ok) throw new Error(forceResult.error || "Data barang gagal dihapus paksa.");
      } else if (!response.ok) {
        throw new Error(result.error || "Data barang gagal dihapus.");
      }

      setLocalItems((current) => current.filter((currentItem) => currentItem.id !== item.id));
      if (selectedItem?.id === item.id || detailItem?.id === item.id) closePanels();
      setItemMessage("Data barang berhasil dihapus.");
    } catch (error) {
      setItemMessage(error.message);
    }
  };

  return (
    <div className="page-stack">
      <SectionTitle
        title="Data Barang"
        subtitle="Kelola aset laboratorium komputer, kondisi, dan status penggunaan."
        action={<button className="primary-action" onClick={openCreateForm} type="button"><Plus size={18} />Tambah Barang</button>}
      />
      {itemMessage ? <div className={`notice-panel ${itemMessage.toLowerCase().includes("gagal") || itemMessage.toLowerCase().includes("tidak") ? "error-notice" : ""}`}>{itemMessage}</div> : null}
      {detailItem ? (
        <div className="panel detail-panel">
          <SectionTitle
            title="Detail Barang"
            subtitle={`${detailItem.code} - ${detailItem.name}`}
            action={<button className="secondary-action compact-action" onClick={closePanels} type="button">Tutup</button>}
          />
          <div className="detail-grid">
            <span>Kategori<strong>{detailItem.category}</strong></span>
            <span>Ruangan<strong>{detailItem.room}</strong></span>
            <span>Jumlah<strong>{detailItem.qty}</strong></span>
            <span>Kondisi<strong><StatusBadge value={detailItem.condition} /></strong></span>
            <span>Status<strong><StatusBadge value={detailItem.status} /></strong></span>
            <span>Tanggal masuk<strong>{detailItem.entryDate || "-"}</strong></span>
          </div>
          {detailItem.description ? <p className="detail-note">{detailItem.description}</p> : null}
        </div>
      ) : null}
      {formMode ? <ItemForm mode={formMode} initialItem={selectedItem} roomOptions={roomOptions} onCancel={closePanels} onSave={saveItem} /> : null}
      <div className="panel">
        <SearchFilter
          search={search}
          setSearch={setSearch}
          filters={[
            { label: "Kategori", value: category, onChange: setCategory, options: categories },
            { label: "Kondisi", value: condition, onChange: setCondition, options: conditions },
          ]}
        />
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Kode Barang</th>
                <th>Nama Barang</th>
                <th>Kategori</th>
                <th>Ruangan</th>
                <th>Jumlah</th>
                <th>Kondisi</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.code}>
                  <td>{item.code}</td>
                  <td>{item.name}</td>
                  <td>{item.category}</td>
                  <td>{item.room}</td>
                  <td>{item.qty}</td>
                  <td><StatusBadge value={item.condition} /></td>
                  <td><StatusBadge value={item.status} /></td>
                  <td className="actions">
                    <IconButton icon={Eye} label="Detail" onClick={() => showDetail(item)} />
                    <IconButton icon={Edit3} label="Edit" onClick={() => openEditForm(item)} />
                    <IconButton icon={Trash2} label="Hapus" onClick={() => deleteItem(item)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ItemForm({ mode = "create", initialItem, roomOptions = rooms, onCancel, onSave }) {
  const initialRoom = initialItem?.room && initialItem.room !== "-" ? initialItem.room : "";
  const [form, setForm] = useState(() => ({
    code: initialItem?.code ?? "",
    name: initialItem?.name ?? "",
    category: initialItem?.category ?? "Komputer",
    room: initialRoom,
    qty: initialItem?.qty ?? 1,
    condition: initialItem?.condition ?? "Baik",
    status: initialItem?.status ?? "Tersedia",
    entryDate: initialItem?.entryDate ?? "",
    description: initialItem?.description ?? "",
  }));

  useEffect(() => {
    const nextRoom = initialItem?.room && initialItem.room !== "-" ? initialItem.room : "";
    setForm({
      code: initialItem?.code ?? "",
      name: initialItem?.name ?? "",
      category: initialItem?.category ?? "Komputer",
      room: nextRoom,
      qty: initialItem?.qty ?? 1,
      condition: initialItem?.condition ?? "Baik",
      status: initialItem?.status ?? "Tersedia",
      entryDate: initialItem?.entryDate ?? "",
      description: initialItem?.description ?? "",
    });
  }, [initialItem]);

  const updateField = (field, value) => setForm((current) => ({ ...current, [field]: value }));
  const submitForm = (event) => {
    event.preventDefault();
    onSave(form);
  };

  return (
    <div className="panel">
      <SectionTitle title={mode === "edit" ? "Edit Barang" : "Tambah Barang"} subtitle="Lengkapi data barang dengan detail inventaris yang valid." />
      <form className="form-grid" onSubmit={submitForm}>
        <label>Kode barang<input required value={form.code} onChange={(event) => updateField("code", event.target.value)} placeholder="LAB-PC-001" /></label>
        <label>Nama barang<input required value={form.name} onChange={(event) => updateField("name", event.target.value)} placeholder="Nama barang" /></label>
        <label>Kategori<select value={form.category} onChange={(event) => updateField("category", event.target.value)}>{categories.map((option) => <option key={option}>{option}</option>)}</select></label>
        <label>Ruangan<select value={form.room} onChange={(event) => updateField("room", event.target.value)}><option value="">Belum ditentukan</option>{roomOptions.map((room) => <option key={room.id ?? room.name} value={room.name}>{room.name}</option>)}</select></label>
        <label>Jumlah<input required value={form.qty} onChange={(event) => updateField("qty", event.target.value)} min="0" type="number" /></label>
        <label>Kondisi<select value={form.condition} onChange={(event) => updateField("condition", event.target.value)}>{conditions.map((option) => <option key={option}>{option}</option>)}</select></label>
        <label>Status<select value={form.status} onChange={(event) => updateField("status", event.target.value)}><option>Tersedia</option><option>Digunakan</option><option>Perawatan</option><option>Tidak Aktif</option></select></label>
        <label>Tanggal masuk<IndonesianDatePicker label="Tanggal masuk" value={form.entryDate} onChange={(value) => updateField("entryDate", value)} /></label>
        <label className="span-2">Keterangan<textarea value={form.description} onChange={(event) => updateField("description", event.target.value)} placeholder="Catatan tambahan barang" /></label>
        <div className="form-actions span-2">
          <button type="button" className="secondary-action" onClick={onCancel}>Batal</button>
          <button type="submit" className="primary-action">Simpan</button>
        </div>
      </form>
    </div>
  );
}

function RoomPage() {
  const [roomRows, setRoomRows] = useState([]);
  const [message, setMessage] = useState("");

  const loadRooms = async () => {
    try {
      const response = await fetch("/api/rooms");
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Data ruangan gagal dimuat.");
      setRoomRows(result.data);
    } catch (error) {
      setMessage(error.message);
    }
  };

  useEffect(() => {
    loadRooms();
  }, []);

  const saveRoomToDatabase = async (row) => {
    const response = await fetch("/api/rooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: row[0],
        personInCharge: row[1] || "Administrator",
      }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Ruangan gagal disimpan.");
    return result.data;
  };

  const updateRoomToDatabase = async (row, original) => {
    const response = await fetch(`/api/rooms/${original.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: row[0],
        personInCharge: row[1] || "Administrator",
      }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Ruangan gagal diperbarui.");
    return result.data;
  };

  const deleteRoomFromDatabase = async (original) => {
    const response = await fetch(`/api/rooms/${original.id}`, { method: "DELETE" });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Ruangan gagal dihapus.");
    return result.data;
  };

  return (
    <div className="page-stack">
      {message ? <div className="notice-panel error-notice">{message}</div> : null}
      <DataPanel
        title="Data Ruangan"
        subtitle="Daftar ruangan laboratorium dan penanggung jawab."
        action="Tambah Ruangan"
        headers={["Nama Ruangan", "Jumlah Barang", "Penanggung Jawab", "Aksi"]}
        formHeaders={["Nama Ruangan", "Penanggung Jawab"]}
        rows={roomRows.map((room) => [room.name, room.total, room.pic])}
        records={roomRows}
        onCreateRow={saveRoomToDatabase}
        onUpdateRow={updateRoomToDatabase}
        onDeleteRow={deleteRoomFromDatabase}
      />
    </div>
  );
}

function LoanPage() {
  const today = new Date().toISOString().slice(0, 10);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loanRows, setLoanRows] = useState([]);
  const [itemOptions, setItemOptions] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingLoan, setEditingLoan] = useState(null);
  const [detailLoan, setDetailLoan] = useState(null);
  const [returnLoan, setReturnLoan] = useState(null);
  const [selectedStock, setSelectedStock] = useState(null);
  const [message, setMessage] = useState("");
  const [notification, setNotification] = useState("");
  const [form, setForm] = useState({
    borrowerName: "",
    borrowerPhone: "",
    itemId: "",
    quantity: 1,
    loanDate: today,
    expectedReturnDate: "",
    purpose: "",
  });

  const loadLoans = async () => {
    try {
      const response = await fetch("/api/loans");
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Data peminjaman gagal dimuat.");
      setLoanRows(result.data.length ? result.data : []);
    } catch (error) {
      setMessage(error.message);
    }
  };

  const loadItems = async () => {
    try {
      const response = await fetch("/api/items");
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Data barang gagal dimuat.");
      const list = result.data && result.data.length > 0 ? result.data : items;
      setItemOptions(list);
      if (list[0]) setForm((current) => ({ ...current, itemId: current.itemId || list[0].id || list[0].code }));
    } catch (error) {
      setItemOptions(items);
      if (items[0]) setForm((current) => ({ ...current, itemId: current.itemId || items[0].code }));
    }
  };

  useEffect(() => {
    loadLoans();
    loadItems();
  }, []);

  const updateForm = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const loadSelectedStock = async (itemId, ignoredLoanId) => {
    if (!itemId) {
      setSelectedStock(null);
      return;
    }

    try {
      const params = ignoredLoanId ? `?ignoredLoanId=${ignoredLoanId}` : "";
      const response = await fetch(`/api/items/${itemId}/stock${params}`);
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Stok barang gagal dimuat.");
      setSelectedStock(result.data);
    } catch (error) {
      setSelectedStock(null);
    }
  };

  useEffect(() => {
    if (showForm && form.itemId) loadSelectedStock(form.itemId, editingLoan?.id);
  }, [showForm, form.itemId, editingLoan?.id]);

  const resetForm = () => {
    setEditingLoan(null);
    setShowForm(false);
    const defaultId = itemOptions[0]?.id || itemOptions[0]?.code || "";
    setForm({ borrowerName: "", borrowerPhone: "", itemId: defaultId, quantity: 1, loanDate: today, expectedReturnDate: "", purpose: "" });
  };

  const openCreateLoan = () => {
    setMessage("");
    setDetailLoan(null);
    setReturnLoan(null);
    setEditingLoan(null);
    loadItems();
    const defaultId = itemOptions[0]?.id || itemOptions[0]?.code || "";
    setForm({ borrowerName: "", borrowerPhone: "", itemId: defaultId, quantity: 1, loanDate: today, expectedReturnDate: "", purpose: "" });
    setShowForm(true);
  };

  const openEditLoan = (loan) => {
    if (loan.status !== "Dipinjam") {
      setMessage("Peminjaman yang sudah selesai atau dibatalkan tidak dapat diedit.");
      return;
    }
    setMessage("");
    setDetailLoan(null);
    setReturnLoan(null);
    setEditingLoan(loan);
    setForm({
      borrowerName: loan.borrower,
      borrowerPhone: loan.phone ?? "",
      itemId: loan.itemId ?? itemOptions.find((item) => item.name === loan.item)?.id ?? "",
      quantity: loan.qty,
      loanDate: loan.date,
      expectedReturnDate: loan.returnDate ?? "",
      purpose: loan.purpose ?? "",
    });
    setShowForm(true);
  };

  const saveLoan = async (event) => {
    event.preventDefault();
    setMessage("");
    if (selectedStock && Number(form.quantity) > selectedStock.available) {
      setMessage(`Stok tidak cukup. Tersedia ${selectedStock.available}, diminta ${form.quantity}.`);
      return;
    }
    try {
      const response = await fetch(editingLoan ? `/api/loans/${editingLoan.id}` : "/api/loans", {
        method: editingLoan ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Peminjaman gagal disimpan.");
      setMessage(editingLoan ? "Peminjaman berhasil diperbarui." : "Peminjaman berhasil disimpan.");
      resetForm();
      await loadLoans();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const cancelLoan = async (loan) => {
    if (loan.status !== "Dipinjam") {
      setMessage("Hanya peminjaman berstatus Dipinjam yang dapat dibatalkan.");
      return;
    }
    const confirmed = window.confirm(`Batalkan peminjaman ${loan.borrower} - ${loan.item}?`);
    if (!confirmed) return;
    setMessage("");
    try {
      const response = await fetch(`/api/loans/${loan.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "cancel" }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Peminjaman gagal dibatalkan.");
      setMessage("Peminjaman berhasil dibatalkan.");
      setShowForm(false);
      setEditingLoan(null);
      setDetailLoan(null);
      setReturnLoan(null);
      await loadLoans();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const openReturnLoan = (loan) => {
    if (loan.status !== "Dipinjam") {
      setMessage("Hanya peminjaman aktif yang dapat diproses pengembalian.");
      return;
    }
    setMessage("");
    setShowForm(false);
    setDetailLoan(null);
    setReturnLoan({ loan, condition: "Baik", quantity: loan.qty, notes: "" });
  };

  const saveInlineReturn = async (event) => {
    event.preventDefault();
    setMessage("");
    try {
      const response = await fetch("/api/returns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          loanId: returnLoan.loan.id,
          returnedQuantity: returnLoan.quantity,
          returnCondition: returnLoan.condition,
          notes: returnLoan.notes,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Pengembalian gagal diproses.");
      setMessage("Pengembalian berhasil diproses.");
      setNotification(`Pengembalian ${returnLoan.loan.item} dari ${returnLoan.loan.borrower} berhasil diproses.`);
      setReturnLoan(null);
      await loadLoans();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const filteredLoans = loanRows.filter((loan) => {
    const text = `${loan.borrower} ${loan.item} ${loan.status}`.toLowerCase();
    return text.includes(search.toLowerCase()) && (!statusFilter || loan.status === statusFilter);
  });

  return (
    <div className="page-stack">
      <SuccessToast message={notification} onClose={() => setNotification("")} />
      <div className="panel">
        <SectionTitle
          title="Peminjaman Barang"
          subtitle="Pantau transaksi peminjaman dan proses pengembalian barang."
          action={<button className="primary-action" type="button" onClick={openCreateLoan}><Plus size={18} />Tambah Peminjaman</button>}
        />
        {message ? <div className={`notice-panel ${message.includes("gagal") || message.includes("failed") ? "error-notice" : ""}`}>{message}</div> : null}
        {showForm ? (
          <form className="inline-panel form-grid" onSubmit={saveLoan}>
            <div className="span-2">
              <SectionTitle title={editingLoan ? "Edit Peminjaman" : "Form Peminjaman"} subtitle="Input peminjaman barang laboratorium." />
            </div>
            <label>Nama peminjam<input required value={form.borrowerName} onChange={(event) => updateForm("borrowerName", event.target.value)} placeholder="Nama lengkap peminjam" /></label>
            <label>Nomor HP<input value={form.borrowerPhone} onChange={(event) => updateForm("borrowerPhone", event.target.value)} placeholder="08xxxxxxxxxx" /></label>
            <label className="span-2">
              Pilih barang
              <select required value={form.itemId} onChange={(event) => updateForm("itemId", event.target.value)}>
                <option value="">-- Pilih Barang --</option>
                {itemOptions.map((item) => (
                  <option key={item.id || item.code} value={item.id || item.code}>
                    {item.code} - {item.name} {item.room ? `(${item.room})` : ""} (Stok: {item.qty ?? "-"})
                  </option>
                ))}
              </select>
            </label>
            {selectedStock ? (
              <div className="stock-info span-2">
                <span>Total: <strong>{selectedStock.total}</strong></span>
                <span>Sedang dipinjam: <strong>{selectedStock.borrowed}</strong></span>
                <span>Tersedia: <strong>{selectedStock.available}</strong></span>
              </div>
            ) : null}
            <label>Jumlah pinjam<input required type="number" min="1" value={form.quantity} onChange={(event) => updateForm("quantity", event.target.value)} /></label>
            <label>Tanggal pinjam<IndonesianDatePicker label="Tanggal pinjam" value={form.loanDate} onChange={(value) => updateForm("loanDate", value)} /></label>
            <label>Tanggal kembali<IndonesianDatePicker label="Tanggal kembali" value={form.expectedReturnDate} onChange={(value) => updateForm("expectedReturnDate", value)} /></label>
            <label className="span-2">Keperluan<textarea value={form.purpose} onChange={(event) => updateForm("purpose", event.target.value)} placeholder="Keperluan peminjaman" /></label>
            <div className="form-actions span-2">
              <button type="button" className="secondary-action" onClick={resetForm}>Batal</button>
              <button type="submit" className="primary-action">Simpan</button>
            </div>
          </form>
        ) : null}
        {detailLoan ? (
          <div className="inline-panel">
            <SectionTitle title="Detail Peminjaman" subtitle={`${detailLoan.borrower} - ${detailLoan.item}`} action={<button type="button" className="secondary-action compact-action" onClick={() => setDetailLoan(null)}>Tutup</button>} />
            <div className="detail-grid">
              <span>Nomor HP<strong>{detailLoan.phone || "-"}</strong></span>
              <span>Jumlah<strong>{detailLoan.qty}</strong></span>
              <span>Status<strong><StatusBadge value={detailLoan.status} /></strong></span>
              <span>Tanggal Pinjam<strong>{detailLoan.date}</strong></span>
              <span>Tanggal Kembali<strong>{detailLoan.returnDate || "-"}</strong></span>
              <span>Keperluan<strong>{detailLoan.purpose || "-"}</strong></span>
            </div>
          </div>
        ) : null}
        {returnLoan ? (
          <form className="inline-panel form-grid" onSubmit={saveInlineReturn}>
            <div className="span-2">
              <SectionTitle title="Proses Pengembalian" subtitle={`${returnLoan.loan.borrower} - ${returnLoan.loan.item}`} />
            </div>
            <label>Kondisi saat kembali<select value={returnLoan.condition} onChange={(event) => setReturnLoan((current) => ({ ...current, condition: event.target.value }))}><option>Baik</option><option>Rusak Ringan</option><option>Rusak Berat</option></select></label>
            <label>Jumlah dikembalikan<input type="number" min="1" max={returnLoan.loan.qty} value={returnLoan.quantity} onChange={(event) => setReturnLoan((current) => ({ ...current, quantity: event.target.value }))} /></label>
            <label className="span-2">Keterangan<textarea value={returnLoan.notes} onChange={(event) => setReturnLoan((current) => ({ ...current, notes: event.target.value }))} placeholder="Catatan pengembalian" /></label>
            <div className="form-actions span-2">
              <button type="button" className="secondary-action" onClick={() => setReturnLoan(null)}>Batal</button>
              <button type="submit" className="primary-action">Simpan Pengembalian</button>
            </div>
          </form>
        ) : null}
        <SearchFilter
          search={search}
          setSearch={setSearch}
          filters={[{ label: "Status", value: statusFilter, onChange: setStatusFilter, options: ["Dipinjam", "Dikembalikan", "Dibatalkan"] }]}
        />
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nama Peminjam</th>
                <th>Barang Dipinjam</th>
                <th>Jumlah</th>
                <th>Tanggal Pinjam</th>
                <th>Tanggal Kembali</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredLoans.map((loan) => (
                <tr key={loan.id ?? `${loan.borrower}-${loan.item}`}>
                  <td>{loan.borrower}</td>
                  <td>{loan.item}</td>
                  <td>{loan.qty}</td>
                  <td>{loan.date}</td>
                  <td>{loan.returnDate || "-"}</td>
                  <td><StatusBadge value={loan.status} /></td>
                  <td className="actions">
                    <IconButton icon={Eye} label="Detail" onClick={() => setDetailLoan(loan)} />
                    {loan.status === "Dipinjam" ? (
                      <>
                        <IconButton icon={Edit3} label="Edit" onClick={() => openEditLoan(loan)} />
                        <button className="small-action" type="button" onClick={() => openReturnLoan(loan)}><RefreshCcw size={16} />Pengembalian</button>
                        <button className="small-action danger-action" type="button" onClick={() => cancelLoan(loan)}>Batalkan</button>
                      </>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ReturnPage() {
  const [activeLoans, setActiveLoans] = useState([]);
  const [message, setMessage] = useState("");
  const [notification, setNotification] = useState("");
  const [form, setForm] = useState({ loanId: "", returnCondition: "Baik", returnedQuantity: 1, notes: "" });

  const loadActiveLoans = async () => {
    setMessage("");
    try {
      const response = await fetch("/api/loans");
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Data peminjaman gagal dimuat.");
      const active = result.data.filter((loan) => loan.status === "Dipinjam");
      setActiveLoans(active);
      setForm((current) => ({
        ...current,
        loanId: current.loanId && active.some((loan) => loan.id === current.loanId) ? current.loanId : active[0]?.id ?? "",
        returnedQuantity: active[0]?.qty ?? 1,
      }));
    } catch (error) {
      setMessage(error.message);
    }
  };

  useEffect(() => {
    loadActiveLoans();
  }, []);

  const selectedLoan = activeLoans.find((loan) => loan.id === form.loanId);
  const updateReturnForm = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const saveReturn = async (event) => {
    event.preventDefault();
    setMessage("");
    try {
      const response = await fetch("/api/returns", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Pengembalian gagal disimpan.");
      setMessage("Pengembalian berhasil disimpan dan status peminjaman diperbarui.");
      setNotification(`Pengembalian ${selectedLoan?.item ?? "barang"} dari ${selectedLoan?.borrower ?? "peminjam"} berhasil disimpan.`);
      setForm({ loanId: "", returnCondition: "Baik", returnedQuantity: 1, notes: "" });
      await loadActiveLoans();
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="page-stack">
      <SuccessToast message={notification} onClose={() => setNotification("")} />
      <div className="panel">
        <SectionTitle title="Pengembalian Barang" subtitle="Catat kondisi dan jumlah barang yang kembali." />
        {message ? <div className={`notice-panel ${message.includes("gagal") ? "error-notice" : ""}`}>{message}</div> : null}
        <form className="form-grid" onSubmit={saveReturn}>
          <label className="span-2">Pilih data peminjaman<select required value={form.loanId} onChange={(event) => updateReturnForm("loanId", event.target.value)}>{activeLoans.map((loan) => <option key={loan.id} value={loan.id}>{loan.borrower} - {loan.item}</option>)}</select></label>
          <label>Kondisi saat kembali<select value={form.returnCondition} onChange={(event) => updateReturnForm("returnCondition", event.target.value)}><option>Baik</option><option>Rusak Ringan</option><option>Rusak Berat</option></select></label>
          <label>Jumlah dikembalikan<input required type="number" min="1" max={selectedLoan?.qty ?? undefined} value={form.returnedQuantity} onChange={(event) => updateReturnForm("returnedQuantity", event.target.value)} /></label>
          <label className="span-2">Keterangan<textarea value={form.notes} onChange={(event) => updateReturnForm("notes", event.target.value)} placeholder="Catatan pengembalian" /></label>
          <div className="form-actions span-2">
            <button type="button" className="secondary-action" onClick={loadActiveLoans}>Refresh</button>
            <button type="submit" className="primary-action" disabled={!form.loanId}>Simpan Pengembalian</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ReportsPage() {
  const [reportMessage, setReportMessage] = useState("");
  const [filters, setFilters] = useState({});
  const reports = [
    { key: "inventaris", title: "Laporan inventaris" },
    { key: "peminjaman", title: "Laporan peminjaman" },
    { key: "pengembalian", title: "Laporan pengembalian" },
    { key: "barang-rusak", title: "Laporan barang rusak" },
    { key: "riwayat", title: "Laporan riwayat aktivitas" },
  ];
  const handleReport = (report, type) => {
    setReportMessage(`${report.title} berhasil disiapkan untuk ${type}.`);
  };
  const updateFilter = (key, field, value) => {
    setFilters((current) => ({ ...current, [key]: { ...current[key], [field]: value } }));
  };
  const printPdf = (report) => {
    const filter = filters[report.key] || {};
    const params = new URLSearchParams({ type: report.key });
    if (filter.start) params.set("start", filter.start);
    if (filter.end) params.set("end", filter.end);
    window.open(`/laporan/cetak?${params.toString()}`, "_blank", "noopener,noreferrer");
  };
  const exportExcel = (report) => {
    const filter = filters[report.key] || {};
    const params = new URLSearchParams({ type: report.key });
    if (filter.start) params.set("start", filter.start);
    if (filter.end) params.set("end", filter.end);
    window.location.href = `/api/reports/export?${params.toString()}`;
    handleReport(report, "Excel");
  };

  return (
    <div className="page-stack">
      <SectionTitle title="Laporan" subtitle="Cetak dan export laporan inventaris laboratorium." />
      {reportMessage ? <div className="notice-panel">{reportMessage}</div> : null}
      <div className="report-grid">
        {reports.map((report) => (
          <article className="report-card" key={report.key}>
            <FileDown size={24} />
            <h3>{report.title}</h3>
            <div className="date-filter">
              <IndonesianDatePicker label="Tanggal mulai" value={filters[report.key]?.start ?? ""} onChange={(value) => updateFilter(report.key, "start", value)} />
              <IndonesianDatePicker label="Tanggal akhir" value={filters[report.key]?.end ?? ""} onChange={(value) => updateFilter(report.key, "end", value)} />
            </div>
            <div className="report-actions">
              <button type="button" onClick={() => printPdf(report)}><Download size={16} />Cetak PDF</button>
              <button type="button" onClick={() => exportExcel(report)}><FileSpreadsheet size={16} />Export Excel</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function ActivityTable({ data }) {
  const [search, setSearch] = useState("");
  const [logs, setLogs] = useState(data ?? []);
  const [message, setMessage] = useState("");

  const loadLogs = async () => {
    setMessage("");
    try {
      const response = await fetch("/api/activity-logs");
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Log aktivitas gagal dimuat.");
      setLogs(result.data);
    } catch (error) {
      setMessage(error.message);
    }
  };

  useEffect(() => {
    if (data?.length) {
      setLogs(data);
      return;
    }
    loadLogs();
  }, [data]);

  const filteredLogs = logs.filter((activity) => (
    `${activity.user} ${activity.role} ${activity.activity} ${activity.time} ${activity.note}`.toLowerCase().includes(search.toLowerCase())
  ));

  return (
    <div className="panel">
      <SectionTitle
        title="Log Aktivitas"
        subtitle="Riwayat aktivitas sistem tanpa tombol hapus."
        action={<button className="secondary-action compact-action" type="button" onClick={loadLogs}><RefreshCcw size={16} />Refresh</button>}
      />
      {message ? <div className="notice-panel error-notice">{message}</div> : null}
      <SearchFilter search={search} setSearch={setSearch} />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Nama Pengguna</th>
              <th>Role</th>
              <th>Aktivitas</th>
              <th>Waktu</th>
              <th>Keterangan</th>
            </tr>
          </thead>
          <tbody>
            {filteredLogs.map((activity, index) => (
              <tr key={activity.id ?? `${activity.user}-${activity.time}-${index}`}>
                <td>{activity.user}</td>
                <td>{activity.role}</td>
                <td>{activity.activity}</td>
                <td>{activity.time}</td>
                <td>{activity.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function DataPanel({ title, subtitle, action, headers, rows, records, formHeaders, noActions = false, extraAction, onCreateRow, onUpdateRow, onDeleteRow }) {
  const [search, setSearch] = useState("");
  const [localRows, setLocalRows] = useState(rows);
  const [localRecords, setLocalRecords] = useState(records ?? rows.map((row, index) => ({ id: index, row })));
  const [formState, setFormState] = useState(null);
  const [detailState, setDetailState] = useState(null);
  const [returnState, setReturnState] = useState(null);
  const [message, setMessage] = useState("");
  const textFromCell = (cell) => {
    if (typeof cell === "string" || typeof cell === "number") return String(cell);
    if (isValidElement(cell)) return textFromCell(cell.props.children);
    if (Array.isArray(cell)) return cell.map(textFromCell).join(" ");
    return "";
  };
  const dataHeaders = noActions ? headers : headers.filter((header) => header !== "Aksi");
  const editableHeaders = formHeaders ?? dataHeaders;
  const filtered = localRows
    .map((row, index) => ({ row, index }))
    .filter(({ row }) => row.map(textFromCell).join(" ").toLowerCase().includes(search.toLowerCase()));

  useEffect(() => {
    setLocalRows(rows);
    setLocalRecords(records ?? rows.map((row, index) => ({ id: index, row })));
  }, [JSON.stringify(rows.map((row) => row.map(textFromCell)))]);

  const openCreate = () => {
    setDetailState(null);
    setReturnState(null);
    setMessage("");
    setFormState({ mode: "create", index: null, values: editableHeaders.map(() => "") });
  };

  const openEdit = (row, index) => {
    setDetailState(null);
    setReturnState(null);
    setMessage("");
    setFormState({
      mode: "edit",
      index,
      values: editableHeaders.map((header) => {
        const cellIndex = dataHeaders.indexOf(header);
        return cellIndex >= 0 ? textFromCell(row[cellIndex]) : "";
      }),
    });
  };

  const openDetail = (row) => {
    setFormState(null);
    setReturnState(null);
    setMessage("");
    setDetailState(dataHeaders.map((header, index) => ({ label: header, value: row[index] })));
  };

  const openReturn = (row, index) => {
    setFormState(null);
    setDetailState(null);
    setMessage("");
    setReturnState({
      index,
      borrower: textFromCell(row[0]),
      item: textFromCell(row[1]),
      quantity: textFromCell(row[2]) || "1",
      condition: "Baik",
      notes: "",
    });
  };

  const closeInteractivePanel = () => {
    setFormState(null);
    setDetailState(null);
    setReturnState(null);
  };

  const updateFormValue = (index, value) => {
    setFormState((current) => ({
      ...current,
      values: current.values.map((item, itemIndex) => (itemIndex === index ? value : item)),
    }));
  };

  const saveGenericForm = async (event) => {
    event.preventDefault();
    let nextRow = formState.values;

    try {
      if (formState.mode === "create" && onCreateRow) {
        const created = await onCreateRow(formState.values);
        nextRow = Array.isArray(created) ? created : [created.name, created.total ?? 0, created.pic ?? "Administrator"];
        setLocalRecords((current) => [created, ...current]);
      }

      if (formState.mode === "edit" && onUpdateRow) {
        const updated = await onUpdateRow(formState.values, localRecords[formState.index]);
        nextRow = Array.isArray(updated) ? updated : [updated.name, updated.total ?? formState.values[1], updated.pic ?? "Administrator"];
        setLocalRecords((current) => current.map((record, index) => (index === formState.index ? updated : record)));
      }

      setLocalRows((current) => (
        formState.mode === "edit"
          ? current.map((row, index) => (index === formState.index ? nextRow : row))
          : [nextRow, ...current]
      ));
      setMessage((formState.mode === "create" && onCreateRow) || (formState.mode === "edit" && onUpdateRow) ? `${title} berhasil disimpan.` : `${title} berhasil diperbarui di layar.`);
      setFormState(null);
    } catch (error) {
      setMessage(error.message);
    }
  };

  const saveReturn = (event) => {
    event.preventDefault();
    setLocalRows((current) => current.map((row, index) => {
      if (index !== returnState.index) return row;
      return row.map((cell, cellIndex) => (dataHeaders[cellIndex] === "Status" ? <StatusBadge key={`${title}-${index}-returned`} value="Dikembalikan" /> : cell));
    }));
    setMessage(`Pengembalian ${returnState.item} dari ${returnState.borrower} berhasil diproses.`);
    setReturnState(null);
  };

  const deleteRow = async (row, index) => {
    const original = localRecords[index];
    const name = textFromCell(row[0]);
    const confirmed = window.confirm(`Hapus ${name}? Data barang di ruangan ini tidak ikut terhapus, tetapi ruangan barang akan menjadi kosong.`);
    if (!confirmed) return;

    setMessage("");
    try {
      if (!original?.id) throw new Error("ID ruangan tidak ditemukan. Refresh halaman lalu coba hapus lagi.");
      if (onDeleteRow) await onDeleteRow(original);
      setLocalRows((current) => current.filter((_, rowIndex) => rowIndex !== index));
      setLocalRecords((current) => current.filter((_, rowIndex) => rowIndex !== index));
      setMessage(`${title} berhasil dihapus.`);
      setFormState(null);
      setDetailState(null);
      setReturnState(null);
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <div className="panel">
      <SectionTitle
        title={title}
        subtitle={subtitle}
        action={action ? <button className="primary-action" onClick={openCreate} type="button"><Plus size={18} />{action}</button> : null}
      />
      {message ? <div className="notice-panel">{message}</div> : null}
      {detailState ? (
        <div className="inline-panel">
          <SectionTitle
            title={`Detail ${title}`}
            subtitle="Informasi data yang dipilih."
            action={<button className="secondary-action compact-action" type="button" onClick={closeInteractivePanel}>Tutup</button>}
          />
          <div className="detail-grid">
            {detailState.map((item) => (
              <span key={item.label}>{item.label}<strong>{item.value}</strong></span>
            ))}
          </div>
        </div>
      ) : null}
      {formState ? (
        <form className="inline-panel form-grid" onSubmit={saveGenericForm}>
          <div className="span-2">
            <SectionTitle title={formState.mode === "edit" ? `Edit ${title}` : action} subtitle="Ubah data lalu klik simpan." />
          </div>
          {editableHeaders.map((header, index) => (
            <label key={header}>
              {header}
              <input required={index === 0} value={formState.values[index]} onChange={(event) => updateFormValue(index, event.target.value)} placeholder={header} />
            </label>
          ))}
          <div className="form-actions span-2">
            <button type="button" className="secondary-action" onClick={closeInteractivePanel}>Batal</button>
            <button type="submit" className="primary-action">Simpan</button>
          </div>
        </form>
      ) : null}
      {returnState ? (
        <form className="inline-panel form-grid" onSubmit={saveReturn}>
          <div className="span-2">
            <SectionTitle title="Proses Pengembalian" subtitle={`${returnState.borrower} - ${returnState.item}`} />
          </div>
          <label>Kondisi saat kembali<select value={returnState.condition} onChange={(event) => setReturnState((current) => ({ ...current, condition: event.target.value }))}><option>Baik</option><option>Rusak Ringan</option><option>Rusak Berat</option></select></label>
          <label>Jumlah dikembalikan<input type="number" min="1" value={returnState.quantity} onChange={(event) => setReturnState((current) => ({ ...current, quantity: event.target.value }))} /></label>
          <label className="span-2">Keterangan<textarea value={returnState.notes} onChange={(event) => setReturnState((current) => ({ ...current, notes: event.target.value }))} placeholder="Catatan pengembalian" /></label>
          <div className="form-actions span-2">
            <button type="button" className="secondary-action" onClick={closeInteractivePanel}>Batal</button>
            <button type="submit" className="primary-action">Simpan Pengembalian</button>
          </div>
        </form>
      ) : null}
      <SearchFilter search={search} setSearch={setSearch} />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>{headers.map((header) => <th key={header}>{header}</th>)}</tr>
          </thead>
          <tbody>
            {filtered.map(({ row, index }) => (
              <tr key={`${title}-${index}`}>
                {row.map((cell, cellIndex) => <td key={`${title}-${index}-${cellIndex}`}>{cell}</td>)}
                {!noActions && (
                  <td className="actions">
                    {extraAction ? (
                      <button className="small-action" type="button" onClick={() => openReturn(row, index)}><RefreshCcw size={16} />Proses Pengembalian</button>
                    ) : (
                      <>
                        <IconButton icon={Eye} label="Detail" onClick={() => openDetail(row)} />
                        <IconButton icon={Edit3} label="Edit" onClick={() => openEdit(row, index)} />
                        {onDeleteRow ? <IconButton icon={Trash2} label="Hapus" onClick={() => deleteRow(row, index)} /> : null}
                      </>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function MaintenancePage() {
  const today = new Date().toISOString().slice(0, 10);
  const [search, setSearch] = useState("");
  const [records, setRecords] = useState([]);
  const [itemOptions, setItemOptions] = useState([]);
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [detailRecord, setDetailRecord] = useState(null);
  const [form, setForm] = useState({
    itemId: "",
    scheduleDate: today,
    conditionBefore: "Rusak Ringan",
    status: "Terjadwal",
    notes: "",
  });

  const loadMaintenance = async () => {
    try {
      const response = await fetch("/api/maintenance");
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Data perawatan gagal dimuat.");
      setRecords(result.data);
    } catch (error) {
      setMessage(error.message);
    }
  };

  const loadMaintenanceItems = async () => {
    try {
      const response = await fetch("/api/items");
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Data barang gagal dimuat.");
      const list = result.data && result.data.length > 0 ? result.data : items;
      setItemOptions(list);
      if (list[0]) setForm((current) => ({ ...current, itemId: current.itemId || list[0].id || list[0].code }));
    } catch (error) {
      setItemOptions(items);
      if (items[0]) setForm((current) => ({ ...current, itemId: current.itemId || items[0].code }));
    }
  };

  useEffect(() => {
    loadMaintenance();
    loadMaintenanceItems();
  }, []);

  const updateMaintenanceForm = (field, value) => setForm((current) => ({ ...current, [field]: value }));

  const openCreateMaintenance = () => {
    setMessage("");
    setDetailRecord(null);
    setEditingRecord(null);
    loadMaintenanceItems();
    const defaultId = itemOptions[0]?.id || itemOptions[0]?.code || "";
    setForm({ itemId: defaultId, scheduleDate: today, conditionBefore: "Rusak Ringan", status: "Terjadwal", notes: "" });
    setShowForm(true);
  };

  const openEditMaintenance = (record) => {
    setMessage("");
    setDetailRecord(null);
    setEditingRecord(record);
    setForm({
      itemId: record.itemId,
      scheduleDate: record.scheduleDate,
      conditionBefore: record.condition,
      status: record.status,
      notes: record.notes ?? "",
    });
    setShowForm(true);
  };

  const closeMaintenanceForm = () => {
    setShowForm(false);
    setEditingRecord(null);
  };

  const saveMaintenance = async (event) => {
    event.preventDefault();
    setMessage("");
    try {
      const response = await fetch(editingRecord ? `/api/maintenance/${editingRecord.id}` : "/api/maintenance", {
        method: editingRecord ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Data perawatan gagal disimpan.");
      setMessage(editingRecord ? "Data perawatan berhasil diperbarui." : "Data perawatan berhasil disimpan.");
      closeMaintenanceForm();
      await loadMaintenance();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const deleteMaintenance = async (record) => {
    const confirmed = window.confirm(`Hapus data perawatan ${record.code} - ${record.itemName}?`);
    if (!confirmed) return;

    setMessage("");
    try {
      const response = await fetch(`/api/maintenance/${record.id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Data perawatan gagal dihapus.");

      setRecords((current) => current.filter((item) => item.id !== record.id));
      if (detailRecord?.id === record.id) setDetailRecord(null);
      if (editingRecord?.id === record.id) closeMaintenanceForm();
      setMessage("Data perawatan berhasil dihapus.");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const filteredRecords = records.filter((record) => (
    `${record.code} ${record.itemName} ${record.room} ${record.condition} ${record.status}`.toLowerCase().includes(search.toLowerCase())
  ));

  return (
    <div className="panel">
      <SectionTitle
        title="Perawatan"
        subtitle="Daftar barang yang memerlukan perbaikan atau pengecekan rutin."
        action={<button className="primary-action" type="button" onClick={openCreateMaintenance}><Plus size={18} />Tambah Perawatan</button>}
      />
      {message ? <div className={`notice-panel ${message.includes("gagal") ? "error-notice" : ""}`}>{message}</div> : null}
      {showForm ? (
        <form className="inline-panel form-grid" onSubmit={saveMaintenance}>
          <div className="span-2">
            <SectionTitle title={editingRecord ? "Edit Perawatan" : "Tambah Perawatan"} subtitle="Pilih barang dan jadwal perawatan." />
          </div>
          <label className="span-2">
            Barang
            <select required value={form.itemId} onChange={(event) => updateMaintenanceForm("itemId", event.target.value)}>
              <option value="">-- Pilih Barang --</option>
              {itemOptions.map((item) => (
                <option key={item.id || item.code} value={item.id || item.code}>
                  {item.code} - {item.name} {item.room ? `(${item.room})` : ""} | Kondisi: {item.condition}
                </option>
              ))}
            </select>
          </label>
          <label>Kondisi sebelum perawatan<select value={form.conditionBefore} onChange={(event) => updateMaintenanceForm("conditionBefore", event.target.value)}><option>Baik</option><option>Rusak Ringan</option><option>Rusak Berat</option></select></label>
          <label>Jadwal<IndonesianDatePicker label="Jadwal perawatan" value={form.scheduleDate} onChange={(value) => updateMaintenanceForm("scheduleDate", value)} /></label>
          <label>Status<select value={form.status} onChange={(event) => updateMaintenanceForm("status", event.target.value)}><option>Terjadwal</option><option>Proses</option><option>Selesai</option></select></label>
          <label className="span-2">Keterangan<textarea value={form.notes} onChange={(event) => updateMaintenanceForm("notes", event.target.value)} placeholder="Catatan perawatan" /></label>
          <div className="form-actions span-2">
            <button type="button" className="secondary-action" onClick={closeMaintenanceForm}>Batal</button>
            <button type="submit" className="primary-action">Simpan</button>
          </div>
        </form>
      ) : null}
      {detailRecord ? (
        <div className="inline-panel">
          <SectionTitle title="Detail Perawatan" subtitle={`${detailRecord.code} - ${detailRecord.itemName}`} action={<button className="secondary-action compact-action" type="button" onClick={() => setDetailRecord(null)}>Tutup</button>} />
          <div className="detail-grid">
            <span>Ruangan<strong>{detailRecord.room}</strong></span>
            <span>Kondisi<strong><StatusBadge value={detailRecord.condition} /></strong></span>
            <span>Jadwal<strong>{detailRecord.scheduleDate}</strong></span>
            <span>Status<strong><StatusBadge value={detailRecord.status} /></strong></span>
            <span>Keterangan<strong>{detailRecord.notes || "-"}</strong></span>
          </div>
        </div>
      ) : null}
      <SearchFilter search={search} setSearch={setSearch} />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Kode Barang</th>
              <th>Nama Barang</th>
              <th>Ruangan</th>
              <th>Kondisi</th>
              <th>Jadwal</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            {filteredRecords.map((record) => (
              <tr key={record.id}>
                <td>{record.code}</td>
                <td>{record.itemName}</td>
                <td>{record.room}</td>
                <td><StatusBadge value={record.condition} /></td>
                <td>{record.scheduleDate}</td>
                <td><StatusBadge value={record.status} /></td>
                <td className="actions">
                  <IconButton icon={Eye} label="Detail" onClick={() => setDetailRecord(record)} />
                  <IconButton icon={Edit3} label="Edit" onClick={() => openEditMaintenance(record)} />
                  <IconButton icon={Trash2} label="Hapus" onClick={() => deleteMaintenance(record)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SettingsPage({ settings, onSettingsSaved }) {
  const [settingsForm, setSettingsForm] = useState(settings);
  const [message, setMessage] = useState("");
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [savingPassword, setSavingPassword] = useState(false);

  const updatePasswordField = (field, value) => {
    setPasswordForm((current) => ({ ...current, [field]: value }));
  };

  useEffect(() => setSettingsForm(settings), [settings]);

  const updateSettingField = (field, value) => {
    setSettingsForm((current) => ({ ...current, [field]: value }));
  };

  const saveSettings = async (event) => {
    event.preventDefault();
    setMessage("");
    try {
      const response = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settingsForm),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Pengaturan gagal disimpan.");
      setSettingsForm(result.data);
      onSettingsSaved(result.data);
      setMessage("Pengaturan aplikasi berhasil disimpan.");
    } catch (error) {
      setMessage(error.message);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    setSavingPassword(true);
    setMessage("");

    try {
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(passwordForm),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Password gagal diganti.");
      setMessage("Password admin berhasil diganti.");
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="page-stack">
      <div className="panel">
        <SectionTitle title="Pengaturan" subtitle="Identitas sekolah dan preferensi tampilan sistem." />
        <form className="form-grid" onSubmit={saveSettings}>
          <label>Nama sekolah<input value={settingsForm.schoolName} onChange={(event) => updateSettingField("schoolName", event.target.value)} /></label>
          <label>Nama aplikasi<input value={settingsForm.appName} onChange={(event) => updateSettingField("appName", event.target.value)} /></label>
          <div className="form-actions span-2"><button type="submit" className="primary-action">Simpan Pengaturan</button></div>
        </form>
      </div>

      <div className="panel">
        <SectionTitle title="Ganti Password" subtitle="Perbarui password login admin." />
        {message ? <div className={`notice-panel ${message.includes("berhasil") ? "" : "error-notice"}`}>{message}</div> : null}
        <form className="form-grid" onSubmit={changePassword}>
          <label>Password lama<input required type="password" value={passwordForm.currentPassword} onChange={(event) => updatePasswordField("currentPassword", event.target.value)} placeholder="Masukkan password lama" /></label>
          <label>Password baru<input required type="password" minLength="6" value={passwordForm.newPassword} onChange={(event) => updatePasswordField("newPassword", event.target.value)} placeholder="Minimal 6 karakter" /></label>
          <label>Konfirmasi password baru<input required type="password" minLength="6" value={passwordForm.confirmPassword} onChange={(event) => updatePasswordField("confirmPassword", event.target.value)} placeholder="Ulangi password baru" /></label>
          <div className="form-actions">
            <button type="submit" className="primary-action" disabled={savingPassword}>{savingPassword ? "Menyimpan..." : "Simpan Password"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function PageContent({ activePage, settings, onSettingsSaved }) {
  if (activePage === "Dashboard") return <Dashboard />;
  if (activePage === "Data Barang") return <ItemTable />;
  if (activePage === "Data Ruangan") return <RoomPage />;
  if (activePage === "Peminjaman") return <LoanPage />;
  if (activePage === "Pengembalian") return <ReturnPage />;
  if (activePage === "Perawatan") return <MaintenancePage />;
  if (activePage === "Laporan") return <ReportsPage />;
  if (activePage === "Log Aktivitas") return <ActivityTable />;
  if (activePage === "Pengaturan") return <SettingsPage settings={settings} onSettingsSaved={onSettingsSaved} />;
  return <Dashboard />;
}

export default function HomePage() {
  const [activePage, setActivePage] = useState("Dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [settings, setSettings] = useState(defaultSettings);

  useEffect(() => {
    fetch("/api/settings")
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then((payload) => setSettings(payload.data))
      .catch(() => setSettings(defaultSettings));
  }, []);

  return (
    <main className="app-shell">
      <aside className={`sidebar ${mobileOpen ? "open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><img src="/logo-ya-bakii.png" alt="Logo SD N 02 Tegalpingen" /></div>
          <div>
            <strong>Inventaris Barang</strong>
            <span>{settings.schoolName}</span>
          </div>
        </div>
        <nav>
          {navigation.map((item) => (
            <button
              key={item.label}
              className={activePage === item.label ? "active" : ""}
              onClick={() => {
                setActivePage(item.label);
                setMobileOpen(false);
              }}
            >
              <item.icon size={19} />
              {item.label}
            </button>
          ))}
        </nav>
        <LogoutButton />
      </aside>
      <div className="content-shell">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Buka menu"><Menu size={22} /></button>
          <div>
            <p>{settings.appName}</p>
            <h1>{activePage}</h1>
          </div>
          <div className="topbar-actions">
            <button title="Notifikasi"><Bell size={19} /></button>
            <div className="profile">
              <ShieldCheck size={19} />
              <span>Admin</span>
            </div>
          </div>
        </header>
        <div className="mobile-overlay" hidden={!mobileOpen} onClick={() => setMobileOpen(false)}>
          <X size={20} />
        </div>
        <div className="page-area">
          <PageContent activePage={activePage} settings={settings} onSettingsSaved={setSettings} />
        </div>
      </div>
    </main>
  );
}
