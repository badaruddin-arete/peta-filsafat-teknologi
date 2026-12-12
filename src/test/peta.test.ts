import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { formatTahun, gayaRelasi, relasi, simpul } from "@/lib/peta";
import { susunWaktu } from "@/lib/waktu";

describe("formatTahun", () => {
  it("SM untuk tahun negatif dan sekitar untuk perkiraan", () => {
    expect(formatTahun(-350, true)).toBe("sekitar 350 SM");
    expect(formatTahun(1954, false)).toBe("1954");
  });
});

describe("gayaRelasi", () => {
  it("garis putus-putus hanya untuk relasi tematik", () => {
    for (const r of relasi) expect(gayaRelasi(r).putus).toBe(r.kategori === "tematik");
  });
});

describe("susunWaktu", () => {
  it("mengurutkan seluruh karya menurut tahun dan menandai awal tiap zaman", () => {
    const daftar = susunWaktu();
    const tahun = daftar.map((d) => d.simpul.karya_rujukan.tahun);
    expect(daftar).toHaveLength(simpul.length);
    expect(tahun).toEqual([...tahun].sort((a, b) => a - b));
    expect(daftar.filter((d) => d.awalZaman).map((d) => d.zaman)).toEqual([
      "kuno",
      "modern",
      "kontemporer",
    ]);
  });
});

describe("lembar gaya", () => {
  const css = readFileSync(path.resolve(process.cwd(), "src/styles.css"), "utf-8").toLowerCase();

  it("memuat seluruh token palet", () => {
    for (const warna of [
      "f8f6f1",
      "efece4",
      "16181d",
      "4a4e58",
      "d2cec2",
      "0f4c5c",
      "9a3412",
      "4d5e2a",
    ]) {
      expect(css).toContain(`#${warna}`);
    }
  });

  it("bebas dari gradasi, kaca buram, bayangan, dan animasi", () => {
    expect(css).not.toMatch(
      /gradient\(|backdrop-filter|box-shadow:(?!\s*none)|@keyframes|transition:/,
    );
  });
});
