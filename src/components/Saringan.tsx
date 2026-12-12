import { useState } from "react";
import type { Saringan } from "@/hooks/use-saringan";
import { gayaRelasi, JENIS, relasi, simpul } from "@/lib/peta";

export function GarisContoh({ warna, putus }: { warna: string; putus: boolean }) {
  return (
    <svg className="garis-contoh" width="24" height="8" aria-hidden="true">
      <line
        x1="0"
        y1="4"
        x2="24"
        y2="4"
        stroke={warna}
        strokeWidth="2"
        strokeDasharray={putus ? "5 3" : undefined}
      />
    </svg>
  );
}

const KUNCI = [
  { warna: "var(--pine)", putus: false, teks: "Relasi tekstual" },
  { warna: "var(--sienna)", putus: false, teks: "Kritik tekstual" },
  { warna: "var(--sienna)", putus: true, teks: "Relasi tematik (tafsiran penyusun)" },
];

export function RelSaringan({ saringan }: { saringan: Saringan }) {
  const [buka, setBuka] = useState(false);
  const { aktif, toggle, tematik, setTematik, terlihat } = saringan;
  return (
    <section className="rel" aria-label="Cara membaca">
      <button className="rel-tombol" aria-expanded={buka} onClick={() => setBuka((v) => !v)}>
        Saringan relasi
        <span className="angka">
          {terlihat.length}/{relasi.length}
        </span>
      </button>
      <div className={`rel-isi ${buka ? "terbuka" : ""}`}>
        <p className="rel-hitung angka">
          {simpul.length} pemikir, {terlihat.length} dari {relasi.length} relasi
        </p>
        <h2 className="rel-judul">Jenis relasi</h2>
        <ul>
          {Object.entries(JENIS).map(([jenis, label]) => {
            const kategori = jenis === "kaitan_tematik" ? "tematik" : "tekstual";
            return (
              <li key={jenis}>
                <button
                  className="rel-jenis"
                  aria-pressed={aktif.has(jenis)}
                  onClick={() => toggle(jenis)}
                >
                  <GarisContoh {...gayaRelasi({ jenis, kategori })} />
                  <span>{label}</span>
                  <span className="angka">{relasi.filter((r) => r.jenis === jenis).length}</span>
                </button>
              </li>
            );
          })}
        </ul>
        <label className="rel-centang">
          <input type="checkbox" checked={tematik} onChange={(e) => setTematik(e.target.checked)} />
          Tampilkan relasi tematik
        </label>
        <h2 className="rel-judul">Keterangan garis</h2>
        <ul>
          {KUNCI.map((k) => (
            <li key={k.teks} className="rel-kunci">
              <GarisContoh warna={k.warna} putus={k.putus} />
              {k.teks}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
