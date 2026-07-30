import { formatDate, getReportData, reportTitles } from "../../../lib/reports";
import { getAppSettings } from "../../../lib/settings";
import PrintButton from "./PrintButton";
import "./print.css";

function formatPeriod(start, end) {
  if (!start && !end) return "Semua periode";
  return `${start ? formatDate(start) : "Awal data"} s.d. ${end ? formatDate(end) : "Akhir data"}`;
}

export default async function PrintReportPage({ searchParams }) {
  const params = await searchParams;
  const type = reportTitles[params.type] ? params.type : "inventaris";
  const start = params.start || "";
  const end = params.end || "";
  const [report, settings] = await Promise.all([
    getReportData(type, start, end),
    getAppSettings(),
  ]);
  const printedAt = new Date();

  return (
    <main className="print-page">
      <PrintButton />
      <section className="report-sheet">
        <header className="letterhead">
          <div className="report-heading">
            <img src="/logo-ya-bakii.png" alt={`Logo ${settings.schoolName}`} />
            <div>
              <p>Kementerian Agama Republik Indonesia</p>
              <h1>{settings.schoolName}</h1>
              <h2>{settings.appName}</h2>
              <span>{settings.schoolAddress || "Tegalpingen, Kecamatan Pengadegan, Kabupaten Purbalingga"}</span>
            </div>
          </div>
        </header>
        <section className="report-title">
          <h3>{reportTitles[type]}</h3>
          <p>Dokumen laporan inventaris Barang Sekolah</p>
        </section>
        <section className="meta-box" aria-label="Informasi laporan">
          <div>
            <span>Periode</span>
            <strong>{formatPeriod(start, end)}</strong>
          </div>
          <div>
            <span>Tanggal Cetak</span>
            <strong>{formatDate(printedAt.toISOString())}</strong>
          </div>
          <div>
            <span>Jumlah Data</span>
            <strong>{report.rows.length} data</strong>
          </div>
        </section>
        <table>
          <thead>
            <tr>
              <th className="number-cell">No</th>
              {report.headers.map((header) => <th key={header}>{header}</th>)}
            </tr>
          </thead>
          <tbody>
            {report.rows.length ? report.rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                <td className="number-cell">{rowIndex + 1}</td>
                {row.map((cell, cellIndex) => {
                  const headerName = report.headers[cellIndex] || "";
                  const isCenter = ["Kode Barang", "Jumlah", "Jumlah Kembali", "Kondisi", "Status", "Tanggal Masuk", "Tanggal Pinjam", "Tanggal Kembali"].includes(headerName);
                  return (
                    <td key={`${rowIndex}-${cellIndex}`} className={isCenter ? "text-center" : ""}>
                      {cell}
                    </td>
                  );
                })}
              </tr>
            )) : (
              <tr><td colSpan={report.headers.length + 1} className="empty-row">Tidak ada data pada periode ini.</td></tr>
            )}
          </tbody>
        </table>
        <footer className="signature-area">
          <div className="signature-block">
            <p>Mengetahui,</p>
            <p>Kepala Sekolah</p>
            <strong>________________________</strong>
          </div>
          <div className="signature-block">
            <p>{settings.schoolCity || "Tegalpingen"}, {formatDate(printedAt.toISOString())}</p>
            <p>Admin Inventaris</p>
            <strong>________________________</strong>
          </div>
        </footer>
      </section>
    </main>
  );
}
