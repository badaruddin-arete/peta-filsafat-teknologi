import { Link } from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";
import { GarisContoh } from "@/components/Saringan";
import {
  cariSimpul,
  formatTahun,
  gayaRelasi,
  JENIS,
  KELOMPOK,
  kalimatRelasi,
  namaSimpul,
  relasi,
} from "@/lib/peta";
import type { Pembanding, Posisi, Sumber } from "@/lib/pertanyaan";

export type Pilihan = { tipe: "simpul"; id: string } | { tipe: "relasi"; idx: number } | null;

/** Kolom tetap pada layar lebar; lembar di atas kanvas pada layar sempit, hanya saat ada isi. */
export function PanelInspeksi({ onTutup, children }: { onTutup: () => void; children: ReactNode }) {
  const terisi = Boolean(children);
  useEffect(() => {
    if (!terisi) return;
    const tekan = (e: KeyboardEvent) => {
      if (e.key === "Escape") onTutup();
    };
    window.addEventListener("keydown", tekan);
    return () => window.removeEventListener("keydown", tekan);
  }, [terisi, onTutup]);

  return (
    <aside className={`inspektor ${terisi ? "terisi" : ""}`} aria-label="Panel inspeksi">
      <div className="inspektor-kepala">
        <h2>Inspeksi sumber</h2>
        {terisi && (
          <button className="tombol" onClick={onTutup}>
            Tutup
          </button>
        )}
      </div>
      <div className="inspektor-isi">
        {children || (
          <p className="redup">
            Pilih pemikir, garis relasi, atau posisi untuk membaca ringkasan, rujukan sumber, dan
            alasan tafsiran.
          </p>
        )}
      </div>
    </aside>
  );
}

function DaftarSumber({ sumber }: { sumber: Sumber[] }) {
  return (
    <>
      <h4 className="subjudul">
        Sumber <span className="angka">({sumber.length})</span>
      </h4>
      <ol className="daftar-sumber">
        {sumber.map((s, i) => (
          <li key={s.url}>
            <span className="angka">{i + 1}</span>
            <span>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="link-sumber">
                {s.judul}
              </a>
              <span className="alamat">{new URL(s.url).hostname}</span>
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}

function Alasan({ children }: { children: ReactNode }) {
  return (
    <div className="alasan">
      <h4>Alasan tafsiran</h4>
      <p>{children}</p>
    </div>
  );
}

const labelStatus = (status: string) =>
  status === "terverifikasi" ? "terverifikasi" : "perlu verifikasi";

export function PanelSimpul({ id, onPilih }: { id: string; onPilih: (p: Pilihan) => void }) {
  const s = cariSimpul(id);
  if (!s) return null;
  return (
    <article>
      <p className="lencana lencana-tradisi">{KELOMPOK[s.kelompok]}</p>
      <h3 className="inspektor-judul">{s.nama}</h3>
      <p className="karya">
        <em>{s.karya_rujukan.judul}</em>{" "}
        <span className="angka">
          ({formatTahun(s.karya_rujukan.tahun, s.karya_rujukan.perkiraan)})
        </span>
      </p>
      <p className="prosa">{s.ringkasan}</p>
      {(["keluar", "masuk"] as const).map((arah) => {
        const daftar = relasi
          .map((r, i) => ({ r, i }))
          .filter(({ r }) => (arah === "keluar" ? r.dari : r.ke) === id);
        return (
          <div key={arah}>
            <h4 className="subjudul">
              Relasi {arah} <span className="angka">({daftar.length})</span>
            </h4>
            {daftar.length === 0 && <p className="redup">Tidak ada.</p>}
            <ul className="daftar-relasi">
              {daftar.map(({ r, i }) => (
                <li key={i}>
                  <button onClick={() => onPilih({ tipe: "relasi", idx: i })}>
                    <GarisContoh {...gayaRelasi(r)} />
                    <span>{kalimatRelasi(r)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </article>
  );
}

export function PanelRelasi({ idx }: { idx: number }) {
  const r = relasi[idx];
  if (!r) return null;
  const tematik = r.kategori === "tematik";
  return (
    <article>
      <p className="lencana-baris">
        <span className={`lencana ${tematik ? "lencana-tafsiran" : "lencana-tekstual"}`}>
          {tematik ? "Tematik: tafsiran penyusun" : "Tekstual"}
        </span>
        <span className="lencana">{labelStatus(r.status)}</span>
      </p>
      <h3 className="inspektor-judul">
        {namaSimpul(r.dari)} <span className="redup">{JENIS[r.jenis] ?? r.jenis}</span>{" "}
        {namaSimpul(r.ke)}
      </h3>
      <p className="prosa">{r.ringkasan}</p>
      {tematik && r.alasan && <Alasan>{r.alasan}</Alasan>}
      <DaftarSumber sumber={r.sumber} />
    </article>
  );
}

export function PanelPosisi({ p, sikap }: { p: Posisi; sikap: string }) {
  const tafsiran = p.kategori === "tafsiran";
  return (
    <article>
      <p className="lencana-baris">
        <span className={`lencana ${tafsiran ? "lencana-tafsiran" : "lencana-tekstual"}`}>
          {tafsiran ? "Tafsiran penyusun" : "Tekstual"}
        </span>
        <span className="lencana">{labelStatus(p.status)}</span>
      </p>
      <h3 className="inspektor-judul">{namaSimpul(p.pemikir)}</h3>
      <p className="redup">{sikap}</p>
      <p className="prosa">{p.ringkasan}</p>
      {p.kutipan && <blockquote className="kutipan">{p.kutipan}</blockquote>}
      {tafsiran && p.alasan && <Alasan>{p.alasan}</Alasan>}
      <DaftarSumber sumber={p.sumber} />
      <Link
        to="/"
        search={{ tampilan: "tradisi", simpul: p.pemikir }}
        className="link-sumber tautan-peta"
      >
        Lihat pada peta tradisi
      </Link>
    </article>
  );
}

export function PanelPembanding({ b, sikap }: { b: Pembanding; sikap: string }) {
  return (
    <article>
      <p className="lencana">Di luar peta</p>
      <h3 className="inspektor-judul">{b.nama}</h3>
      <p className="redup">{sikap}</p>
      <p className="prosa">{b.ringkasan}</p>
      <DaftarSumber sumber={b.sumber} />
    </article>
  );
}
