import { useMemo, useState } from "react";
import { JENIS, relasi, type RelasiBernomor } from "@/lib/peta";

export function useSaringan() {
  const [aktif, setAktif] = useState<Set<string>>(() => new Set(Object.keys(JENIS)));
  const [tematik, setTematik] = useState(true);
  const terlihat = useMemo<RelasiBernomor[]>(
    () =>
      relasi
        .map((r, i) => ({ r, i }))
        .filter(({ r }) => aktif.has(r.jenis) && (tematik || r.kategori !== "tematik")),
    [aktif, tematik],
  );
  const toggle = (jenis: string) =>
    setAktif((lama) => {
      const baru = new Set(lama);
      if (!baru.delete(jenis)) baru.add(jenis);
      return baru;
    });
  return { aktif, toggle, tematik, setTematik, terlihat };
}

export type Saringan = ReturnType<typeof useSaringan>;
