"use client";

export default function PrintButton() {
  return (
    <div className="print-actions">
      <button type="button" onClick={() => window.print()}>Cetak / Simpan PDF</button>
      <button type="button" onClick={() => window.close()}>Tutup</button>
    </div>
  );
}
