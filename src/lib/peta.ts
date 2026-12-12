import data from "@/data/peta.json";

export type Simpul = (typeof data.simpul)[number];
export type Relasi = (typeof data.relasi)[number];
export type RelasiBernomor = { r: Relasi; i: number };

export const simpul: Simpul[] = data.simpul;
export const relasi: Relasi[] = data.relasi;

export const KELOMPOK: Record<string, string> = {
  klasik_modern_awal: "Klasik & Modern Awal",
  fenomenologi: "Fenomenologi",
  jejaring_relasional: "Jejaring Relasional",
  filsafat_informasi: "Filsafat Informasi",
  teknologi_dan_kekuasaan: "Teknologi & Kekuasaan",
  manajemen_teknologi: "Manajemen Teknologi",
};

export const JENIS: Record<string, string> = {
  memengaruhi: "memengaruhi",
  mengkritik: "mengkritik",
  membangun_di_atas: "membangun di atas",
  menafsirkan_ulang: "menafsirkan ulang",
  merujuk: "merujuk",
  kaitan_tematik: "kaitan tematik",
};

// Bentuk garis menandai kategori (utuh = tekstual, putus-putus = tematik).
// Warna sienna dipakai untuk kritik dan tafsiran penyusun, teal untuk relasi tekstual lain.
export function gayaRelasi(r: Pick<Relasi, "jenis" | "kategori">) {
  const tematik = r.kategori === "tematik";
  return {
    warna: tematik || r.jenis === "mengkritik" ? "var(--sienna)" : "var(--pine)",
    putus: tematik,
  };
}

export function formatTahun(tahun: number, perkiraan: boolean) {
  const t = tahun < 0 ? `${-tahun} SM` : `${tahun}`;
  return perkiraan ? `sekitar ${t}` : t;
}

export const cariSimpul = (id: string) => simpul.find((s) => s.id === id);
export const namaSimpul = (id: string) => cariSimpul(id)?.nama ?? id;
export const kalimatRelasi = (r: Relasi) =>
  `${namaSimpul(r.dari)} ${JENIS[r.jenis] ?? r.jenis} ${namaSimpul(r.ke)}`;
