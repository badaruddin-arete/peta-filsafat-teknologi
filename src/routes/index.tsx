import { createFileRoute, Link } from "@tanstack/react-router";
import { fallback, zodValidator } from "@tanstack/zod-adapter";
import { z } from "zod";
import { PertanyaanView } from "@/components/PertanyaanView";
import { TradisiView } from "@/components/TradisiView";
import { WaktuView } from "@/components/WaktuView";
import { relasi, simpul } from "@/lib/peta";
import { pertanyaan } from "@/lib/pertanyaan";

const cariSchema = z.object({
  tampilan: fallback(z.string().optional(), undefined),
  simpul: fallback(z.string().optional(), undefined),
});

const RINGKASAN = "Relasi antar pemikir filsafat teknologi, setiap relasi disertai sumber.";

export const Route = createFileRoute("/")({
  validateSearch: zodValidator(cariSchema),
  head: () => ({
    meta: [
      { title: "Peta Pemikiran Filsafat Teknologi" },
      { name: "description", content: RINGKASAN },
      { property: "og:title", content: "Peta Pemikiran Filsafat Teknologi" },
      { property: "og:description", content: RINGKASAN },
      { property: "og:type", content: "website" },
    ],
  }),
  component: Index,
});

const TAMPILAN = [
  ["tradisi", "I. Per Tradisi"],
  ["pertanyaan", "II. Per Pertanyaan"],
  ["waktu", "III. Garis Waktu"],
] as const;

export function Index() {
  const { tampilan = "tradisi", simpul: simpulAwal = "" } = Route.useSearch();
  const aktif = TAMPILAN.some(([id]) => id === tampilan) ? tampilan : "tradisi";

  return (
    <div className="halaman">
      <header className="kepala">
        <div>
          <h1>Peta Pemikiran Filsafat Teknologi</h1>
          <p className="angka">
            {simpul.length} pemikir, {relasi.length} relasi, {pertanyaan.length} pertanyaan
          </p>
        </div>
        <figure className="epigraf">
          <blockquote>
            “The essence of technology is by no means anything technological.”
          </blockquote>
          <figcaption>
            Martin Heidegger, <em>The Question Concerning Technology</em> (1954)
          </figcaption>
        </figure>
      </header>

      <nav className="tab" aria-label="Tampilan">
        {TAMPILAN.map(([id, label]) => (
          <Link
            key={id}
            to="/"
            search={{ tampilan: id }}
            aria-current={aktif === id ? "page" : undefined}
          >
            {label}
          </Link>
        ))}
      </nav>

      {aktif === "pertanyaan" ? (
        <PertanyaanView />
      ) : aktif === "waktu" ? (
        <WaktuView />
      ) : (
        <TradisiView simpulAwal={simpulAwal} />
      )}

      <footer className="kaki">
        Data dikurasi secara manual dengan rujukan sumber primer dan sekunder; relasi tematik
        ditandai sebagai tafsiran penyusun dengan argumentasi eksplisit.
      </footer>
    </div>
  );
}
