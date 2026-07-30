"use client";

import { useState, useEffect } from "react";

export default function PrintButton() {
  const [orientation, setOrientation] = useState("landscape");

  useEffect(() => {
    document.body.classList.remove("orientation-portrait", "orientation-landscape");
    document.body.classList.add(`orientation-${orientation}`);
  }, [orientation]);

  return (
    <div className="print-header-wrapper">
      <div className="print-hint-banner">
        💡 <strong>Petunjuk Cetak / Download PDF:</strong> Tinjau pratinjau laporan di bawah ini. Untuk menyimpan sebagai file PDF, klik tombol <strong>"🖨️ Cetak / Download PDF"</strong> lalu ganti tujuan printer menjadi <strong>"Simpan sebagai PDF"</strong>.
      </div>
      <div className="print-actions">
        <div className="orientation-selector">
          <span>Orientasi Kertas:</span>
          <button
            type="button"
            className={orientation === "portrait" ? "opt-btn active" : "opt-btn"}
            onClick={() => setOrientation("portrait")}
          >
            📄 Portrait (Tegak)
          </button>
          <button
            type="button"
            className={orientation === "landscape" ? "opt-btn active" : "opt-btn"}
            onClick={() => setOrientation("landscape")}
          >
            📜 Landscape (Mendatar)
          </button>
        </div>
        <div className="main-actions">
          <button type="button" className="btn-print" onClick={() => window.print()}>
            🖨️ Cetak / Download PDF
          </button>
          <button type="button" className="btn-close" onClick={() => window.close()}>
            ✖ Tutup
          </button>
        </div>
      </div>
    </div>
  );
}

