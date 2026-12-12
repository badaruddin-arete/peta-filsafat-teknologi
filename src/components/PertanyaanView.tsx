import { useCallback, useState } from "react";
import { PanelInspeksi, PanelPembanding, PanelPosisi } from "@/components/PanelInspeksi";
import { cariSimpul, formatTahun } from "@/lib/peta";
import { pertanyaan, type Pembanding, type Posisi } from "@/lib/pertanyaan";

type KartuProps = { aktif: boolean; onPilih: () => void };

function TombolPeriksa({ jumlah, aktif, onPilih }: KartuProps & { jumlah: number }) {
  return (
    <button className="tombol" aria-pressed={aktif} onClick={onPilih}>
      Periksa sumber <span className="angka">({jumlah})</span>
    </button>
  );
}

function KartuPosisi({ p, ...kartu }: KartuProps & { p: Posisi }) {
  const s = cariSimpul(p.pemikir);
  const tafsiran = p.kategori === "tafsiran";
  return (
    <article className={`kartu ${tafsiran ? "kartu-tafsiran" : ""} ${kartu.aktif ? "aktif" : ""}`}>
      <p className={`lencana ${tafsiran ? "lencana-tafsiran" : "lencana-tekstual"}`}>
        {tafsiran ? "Tafsiran penyusun" : "Tekstual"}
      </p>
      <h4 className="kartu-nama">{s?.nama ?? p.pemikir}</h4>
      {s && (
        <p className="karya redup">
          <em>{s.karya_rujukan.judul}</em>{" "}
          <span className="angka">
            ({formatTahun(s.karya_rujukan.tahun, s.karya_rujukan.perkiraan)})
          </span>
        </p>
      )}
      <p className="prosa">{p.ringkasan}</p>
      {tafsiran && p.alasan && (
        <div className="alasan">
          <h5>Alasan tafsiran</h5>
          <p>{p.alasan}</p>
        </div>
      )}
      <TombolPeriksa jumlah={p.sumber.length} {...kartu} />
    </article>
  );
}

function KartuPembanding({ b, ...kartu }: KartuProps & { b: Pembanding }) {
  return (
    <article className={`kartu kartu-pembanding ${kartu.aktif ? "aktif" : ""}`}>
      <p className="lencana">Di luar peta</p>
      <h4 className="kartu-nama">{b.nama}</h4>
      <p className="prosa">{b.ringkasan}</p>
      <TombolPeriksa jumlah={b.sumber.length} {...kartu} />
    </article>
  );
}

export function PertanyaanView() {
  const [aktifId, setAktifId] = useState(pertanyaan[0]?.id ?? "");
  const [pilih, setPilih] = useState<string | null>(null);
  const tutup = useCallback(() => setPilih(null), []);
  const q = pertanyaan.find((x) => x.id === aktifId) ?? pertanyaan[0];
  if (!q) return null;

  const kolom = q.pilihan_sikap
    .map((s) => ({
      sikap: s,
      posisi: q.posisi.filter((p) => p.sikap === s.id),
      pembanding: q.pandangan_pembanding.filter((b) => b.sikap === s.id),
    }))
    .filter((k) => k.posisi.length + k.pembanding.length > 0);

  const labelSikap = (id: string) => q.pilihan_sikap.find((s) => s.id === id)?.label ?? id;
  const posisi = q.posisi.find((p) => p.pemikir === pilih);
  const pembanding = q.pandangan_pembanding.find((b) => b.nama === pilih);

  return (
    <main className="bidang">
      <nav className="rel daftar-pertanyaan" aria-label="Daftar pertanyaan">
        <ol>
          {pertanyaan.map((p, i) => (
            <li key={p.id}>
              <button
                aria-current={p.id === q.id}
                onClick={() => {
                  setAktifId(p.id);
                  tutup();
                }}
              >
                <span className="angka">{i + 1}</span>
                <span>{p.teks}</span>
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div className="kanvas gulir">
        <header className="kepala-pertanyaan">
          <h2>{q.teks}</h2>
          <p className="prosa redup">{q.pengantar}</p>
          <p className="angka redup">
            {q.posisi.length} posisi pemikir dalam peta, {q.pandangan_pembanding.length} pembanding
          </p>
        </header>
        <div className="kolom-sikap">
          {kolom.map((k) => (
            <section key={k.sikap.id}>
              <h3>{k.sikap.label}</h3>
              {k.posisi.map((p) => (
                <KartuPosisi
                  key={p.pemikir}
                  p={p}
                  aktif={pilih === p.pemikir}
                  onPilih={() => setPilih(p.pemikir)}
                />
              ))}
              {k.pembanding.map((b) => (
                <KartuPembanding
                  key={b.nama}
                  b={b}
                  aktif={pilih === b.nama}
                  onPilih={() => setPilih(b.nama)}
                />
              ))}
            </section>
          ))}
        </div>
      </div>

      <PanelInspeksi onTutup={tutup}>
        {posisi ? (
          <PanelPosisi p={posisi} sikap={labelSikap(posisi.sikap)} />
        ) : pembanding ? (
          <PanelPembanding b={pembanding} sikap={labelSikap(pembanding.sikap)} />
        ) : null}
      </PanelInspeksi>
    </main>
  );
}
