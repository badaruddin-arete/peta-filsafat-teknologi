import { useCallback, useState } from "react";
import { PanelInspeksi, PanelRelasi, PanelSimpul, type Pilihan } from "@/components/PanelInspeksi";
import { RelSaringan } from "@/components/Saringan";
import { useSaringan } from "@/hooks/use-saringan";
import { formatTahun, gayaRelasi, KELOMPOK, kalimatRelasi } from "@/lib/peta";
import { susunWaktu, ZAMAN } from "@/lib/waktu";

const DAFTAR = susunWaktu();
const barisDari = new Map(DAFTAR.map((d) => [d.simpul.id, d.baris]));

export function WaktuView() {
  const saringan = useSaringan();
  const { terlihat } = saringan;
  const [pilih, setPilih] = useState<Pilihan>(null);
  const tutup = useCallback(() => setPilih(null), []);

  const dipilih = pilih?.tipe === "simpul" ? pilih.id : undefined;
  const tetangga = new Set(dipilih ? [dipilih] : []);
  terlihat.forEach(({ r }) => {
    if (r.dari === dipilih) tetangga.add(r.ke);
    if (r.ke === dipilih) tetangga.add(r.dari);
  });

  // Busur digambar dalam satuan baris (viewBox 100 x jumlah baris) sehingga mengikuti tinggi baris.
  const busur = terlihat.flatMap(({ r, i }) => {
    const a = barisDari.get(r.dari);
    const b = barisDari.get(r.ke);
    if (a === undefined || b === undefined) return [];
    // Relasi yang bermuara pada karya yang sama digeser agar tetap terpisah.
    const sama = terlihat.filter((x) => x.r.ke === r.ke);
    const geser = (sama.findIndex((x) => x.i === i) - (sama.length - 1) / 2) * 0.11;
    const y1 = a + 0.5;
    const y2 = b + 0.5 + geser;
    const x = 100 - Math.min(96, 16 + Math.abs(a - b) * 11 + (i % 3) * 3);
    return [{ r, i, y2, d: `M 100 ${y1} C ${x} ${y1}, ${x} ${y2}, 100 ${y2}` }];
  });

  return (
    <main className="bidang">
      <RelSaringan saringan={saringan} />
      <div className="kanvas gulir">
        <p className="catatan-waktu">
          Tahun adalah tahun karya rujukan, bukan tahun hidup pemikir atau waktu pengaruhnya. Jarak
          antarbaris tidak berskala.
        </p>
        <div className="waktu">
          <div className="waktu-busur">
            <svg
              viewBox={`0 0 100 ${DAFTAR.length}`}
              preserveAspectRatio="none"
              role="group"
              aria-label="Relasi antar karya pada garis waktu"
            >
              {busur.map(({ r, i, d }) => {
                const { warna, putus } = gayaRelasi(r);
                const terkait = dipilih
                  ? r.dari === dipilih || r.ke === dipilih
                  : pilih?.tipe === "relasi" && pilih.idx === i;
                const pilihRelasi = () => setPilih({ tipe: "relasi", idx: i });
                return (
                  <g key={i} opacity={pilih && !terkait ? 0.14 : 1}>
                    <path
                      d={d}
                      className="busur"
                      stroke={warna}
                      strokeWidth={pilih && terkait ? 2.5 : 1.25}
                      strokeDasharray={putus ? "6 4" : undefined}
                    />
                    <path
                      d={d}
                      className="busur-sasaran"
                      role="button"
                      tabIndex={0}
                      aria-label={kalimatRelasi(r)}
                      onClick={pilihRelasi}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          pilihRelasi();
                        }
                      }}
                    />
                  </g>
                );
              })}
            </svg>
            {busur.map(({ r, i, y2 }) => (
              <span
                key={i}
                className="busur-ujung"
                style={{
                  top: `${(y2 / DAFTAR.length) * 100}%`,
                  borderLeftColor: gayaRelasi(r).warna,
                }}
              />
            ))}
          </div>
          <ol className="waktu-daftar">
            {DAFTAR.map(({ simpul: s, zaman, awalZaman }) => {
              const era = ZAMAN.find((z) => z.id === zaman);
              return (
                <li key={s.id} className={awalZaman ? "awal-zaman" : ""}>
                  {awalZaman && era && (
                    <span className="era">
                      {era.label}, {era.rentang}
                    </span>
                  )}
                  <button
                    className={`karya-waktu ${dipilih && !tetangga.has(s.id) ? "redupkan" : ""}`}
                    aria-pressed={dipilih === s.id}
                    onClick={() => setPilih({ tipe: "simpul", id: s.id })}
                  >
                    <span className="waktu-tahun angka">
                      {formatTahun(s.karya_rujukan.tahun, s.karya_rujukan.perkiraan)}
                    </span>
                    <span className="waktu-teks">
                      <span className="simpul-nama">{s.nama}</span>
                      <em className="simpul-karya">{s.karya_rujukan.judul}</em>
                      <span className="waktu-tradisi">{KELOMPOK[s.kelompok]}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      <PanelInspeksi onTutup={tutup}>
        {pilih?.tipe === "simpul" ? (
          <PanelSimpul id={pilih.id} onPilih={setPilih} />
        ) : pilih ? (
          <PanelRelasi idx={pilih.idx} />
        ) : null}
      </PanelInspeksi>
    </main>
  );
}
