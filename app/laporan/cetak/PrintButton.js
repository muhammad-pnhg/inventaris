"use client";

import { useState, useEffect } from "react";

export default function PrintButton() {
  const [orientation, setOrientation] = useState("landscape");

  useEffect(() => {
    document.body.classList.remove("orientation-portrait", "orientation-landscape");
    document.body.classList.add(`orientation-${orientation}`);
  }, [orientation]);

  return (
    <div className="print-actions">
      <div className="orientation-selector">
        <span>Ukuran A4:</span>
        <button
          type="button"
          className={orientation === "portrait" ? "opt-btn active" : "opt-btn"}
          onClick={() => setOrientation("portrait")}
        >
          📄 Tegak (Portrait)
        </button>
        <button
          type="button"
          className={orientation === "landscape" ? "opt-btn active" : "opt-btn"}
          onClick={() => setOrientation("landscape")}
        >
          📜 Mendatar (Landscape)
        </button>
      </div>
      <div className="main-actions">
        <button type="button" className="btn-print" onClick={() => window.print()}>
          Cetak / Simpan PDF
        </button>
        <button type="button" className="btn-close" onClick={() => window.close()}>
          Tutup
        </button>
      </div>
    </div>
  );
}

