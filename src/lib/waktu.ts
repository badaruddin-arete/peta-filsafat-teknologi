import { simpul, type Simpul } from "@/lib/peta";

export const ZAMAN = [
  { id: "kuno", label: "Zaman Kuno", rentang: "abad ke-4 SM" },
  { id: "modern", label: "Modern Awal", rentang: "abad ke-17" },
  { id: "kontemporer", label: "Kontemporer", rentang: "abad ke-20 sampai 21" },
] as const;

export function zamanKarya(tahun: number) {
  return tahun < 0 ? "kuno" : tahun < 1900 ? "modern" : "kontemporer";
}

/** Karya rujukan urut tahun; `awalZaman` menandai baris pertama setiap era. */
export function susunWaktu(daftar: readonly Simpul[] = simpul) {
  const urut = [...daftar].sort((a, b) => a.karya_rujukan.tahun - b.karya_rujukan.tahun);
  return urut.map((s, baris) => {
    const zaman = zamanKarya(s.karya_rujukan.tahun);
    const sebelumnya = urut[baris - 1];
    return {
      simpul: s,
      baris,
      zaman,
      awalZaman: !sebelumnya || zamanKarya(sebelumnya.karya_rujukan.tahun) !== zaman,
    };
  });
}
