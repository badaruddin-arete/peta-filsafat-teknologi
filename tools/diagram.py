"""Pembangkit diagram docs/ dari peta.json dan pertanyaan.json.

Jalankan dari folder tools:
    pip install -r requirements.txt -r requirements-diagram.txt
    python diagram.py

Seluruh angka dibaca dari data melalui validator, sehingga diagram hanya
terbentuk bila data lolos validasi.
"""

from __future__ import annotations

import re
from collections import Counter
from pathlib import Path

import matplotlib

matplotlib.use("Agg")

import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, Patch

from validasi import muat
from validasi_pertanyaan import muat as muat_pertanyaan

ALAT = Path(__file__).resolve().parent
DOCS = ALAT.parent / "docs"
DPI = 240

VELLUM = "#F8F6F1"
LINEN = "#EFECE4"
TINTA = "#16181D"
TEAL = "#0F4C5C"
SIENNA = "#9A3412"
OLIVE = "#4D5E2A"

TRADISI = {
    "klasik_modern_awal": "Klasik & Modern Awal",
    "fenomenologi": "Fenomenologi",
    "jejaring_relasional": "Jejaring Relasional",
    "filsafat_informasi": "Filsafat Informasi",
    "teknologi_dan_kekuasaan": "Teknologi & Kekuasaan",
    "manajemen_teknologi": "Manajemen Teknologi",
}

plt.rcParams.update(
    {
        "font.family": ["Archivo", "Segoe UI", "DejaVu Sans"],
        "text.color": TINTA,
        "axes.labelcolor": TINTA,
        "xtick.color": TINTA,
        "ytick.color": TINTA,
        "figure.facecolor": VELLUM,
        "axes.facecolor": VELLUM,
        "savefig.facecolor": VELLUM,
        "hatch.color": VELLUM,
        "hatch.linewidth": 1.4,
    }
)


def jumlah_uji() -> int:
    return sum(
        len(re.findall(r"^def test_", p.read_text(encoding="utf-8"), re.MULTILINE))
        for p in ALAT.glob("test_*.py")
    )


def kotak(ax, x, y, w, h, judul, baris, warna=TINTA, isi=VELLUM):
    """Kotak bergaris 1px dengan pita judul; koordinat dalam satuan kanvas 0-100."""
    ax.add_patch(
        FancyBboxPatch(
            (x, y), w, h, boxstyle="round,pad=0,rounding_size=0.3", fc=isi, ec=warna, lw=1
        )
    )
    ax.plot([x, x + w], [y + h - 4.6, y + h - 4.6], color=warna, lw=0.8)
    ax.text(x + 1.4, y + h - 2.4, judul, fontsize=10.5, fontweight="bold", color=warna, va="center")
    for i, teks in enumerate(baris):
        ax.text(x + 1.4, y + h - 7.6 - i * 3.15, teks, fontsize=8.8, va="center")


def panah(ax, awal, akhir):
    ax.annotate(
        "", xy=akhir, xytext=awal, arrowprops={"arrowstyle": "-|>", "color": TINTA, "lw": 1}
    )


def arsitektur(peta, data) -> None:
    kategori = Counter(r.kategori for r in peta.relasi)
    posisi = [p for q in data.pertanyaan for p in q.posisi]
    jenis_posisi = Counter(p.kategori for p in posisi)
    pembanding = sum(len(q.pandangan_pembanding) for q in data.pertanyaan)

    fig, ax = plt.subplots(figsize=(12, 8.4))
    ax.set_xlim(0, 100)
    ax.set_ylim(0, 100)
    ax.axis("off")
    fig.subplots_adjust(0.01, 0.01, 0.99, 0.99)

    ax.text(2, 96.5, "Arsitektur data dan aturan validasi epistemologis", fontsize=17, fontweight="bold")
    ax.plot([2, 98], [93.5, 93.5], color=TINTA, lw=1)

    for x, judul in ((2, "Data kurasi"), (33, "Pemeriksaan (tools/)"), (76, "Antarmuka")):
        ax.text(x, 90.5, judul, fontsize=10, color=OLIVE, fontweight="bold")

    kotak(
        ax, 2, 62, 25, 25, "src/data/peta.json",
        [
            f"{len(peta.simpul)} pemikir",
            f"{len(peta.relasi)} relasi",
            f"{kategori['tekstual']} tekstual",
            f"{kategori['tematik']} tematik (tafsiran)",
            "karya rujukan dan tahun",
        ],
        warna=TEAL, isi=LINEN,
    )
    kotak(
        ax, 2, 28, 25, 25, "src/data/pertanyaan.json",
        [
            f"{len(data.pertanyaan)} pertanyaan",
            f"{len(posisi)} posisi",
            f"{jenis_posisi['tekstual']} tekstual",
            f"{jenis_posisi['tafsiran']} tafsiran",
            f"{pembanding} pandangan pembanding",
        ],
        warna=TEAL, isi=LINEN,
    )
    kotak(
        ax, 33, 53, 37, 34, "validasi.py",
        [
            "setiap relasi memiliki sumber",
            "relasi terverifikasi: URL pada setiap sumber",
            "relasi tematik wajib memuat alasan",
            "anakronisme menurut tahun karya ditolak",
            "simpul tanpa relasi dan relasi kembar ditolak",
            "relasi menunjuk simpul yang dikenal",
            "tahun sebelum 1000 ditandai perkiraan",
            "tahun melewati 2026 ditolak",
        ],
    )
    kotak(
        ax, 33, 17, 37, 31, "validasi_pertanyaan.py",
        [
            "pemikir harus ada di peta.json",
            "posisi terverifikasi: URL pada setiap sumber",
            "pembanding wajib memiliki URL",
            "posisi tafsiran wajib memuat alasan",
            "minimal dua sikap pada setiap pertanyaan",
            "kutipan paling panjang 200 karakter",
            "sikap dan id harus sah dan unik",
        ],
    )
    kotak(
        ax, 33, 2.5, 37, 9.5, f"pytest: {jumlah_uji()} uji",
        ["data asli lolos, data cacat ditolak"],
        warna=SIENNA,
    )
    for y, judul, keterangan in (
        (70, "I. Per Tradisi", "graf relasi per tradisi"),
        (49, "II. Per Pertanyaan", "posisi menurut sikap"),
        (28, "III. Garis Waktu", "karya rujukan urut tahun"),
    ):
        kotak(ax, 76, y, 22, 15, judul, [keterangan, "panel inspeksi sumber"], warna=TEAL)

    panah(ax, (27, 74), (33, 72))
    panah(ax, (27, 38), (33, 34))
    panah(ax, (27, 66), (33, 46))
    panah(ax, (51.5, 17), (51.5, 12))
    # Satu jalur keluaran: hanya data lolos validasi yang ditayangkan.
    ax.plot([70, 73], [68, 68], color=TINTA, lw=1)
    ax.plot([70, 73], [33, 33], color=TINTA, lw=1)
    ax.plot([73, 73], [33, 77.5], color=TINTA, lw=1)
    for y in (77.5, 56.5, 35.5):
        panah(ax, (73, y), (76, y))

    fig.savefig(DOCS / "arsitektur-validasi-peta.png", dpi=DPI)
    plt.close(fig)


def rapikan(ax, judul: str, maks: int) -> None:
    ax.set_title(judul, loc="left", fontsize=12, fontweight="bold", pad=10)
    ax.set_xlim(0, maks * 1.14)
    ax.set_xticks([])
    ax.tick_params(length=0, labelsize=9.5)
    ax.invert_yaxis()
    for sisi in ("top", "right", "bottom"):
        ax.spines[sisi].set_visible(False)
    ax.spines["left"].set_color(TINTA)


def distribusi(peta, data) -> None:
    fig = plt.figure(figsize=(12, 8.4))
    grid = fig.add_gridspec(
        2, 2, height_ratios=[1, 1.15], left=0.19, right=0.97, top=0.84, bottom=0.07,
        hspace=0.42, wspace=0.62,
    )
    fig.text(0.02, 0.945, "Distribusi posisi epistemologis", fontsize=17, fontweight="bold")
    fig.add_artist(plt.Line2D([0.02, 0.98], [0.915, 0.915], color=TINTA, lw=1))

    # Pemikir per tradisi: satu deret, sehingga tidak memerlukan legenda.
    hitung = Counter(s.kelompok for s in peta.simpul)
    ax = fig.add_subplot(grid[0, 0])
    nilai = [hitung[k] for k in TRADISI]
    ax.barh(list(TRADISI.values()), nilai, height=0.6, color=OLIVE)
    for i, n in enumerate(nilai):
        ax.text(n + 0.06, i, str(n), va="center", fontsize=9.5)
    rapikan(ax, f"Pemikir per tradisi (n = {len(peta.simpul)})", max(nilai))

    # Relasi tekstual dibanding tematik, dirinci menurut jenis.
    jenis = Counter((r.jenis, r.kategori) for r in peta.relasi)
    urut = sorted(jenis.items(), key=lambda x: (x[0][1] == "tematik", -x[1]))
    kategori = Counter(r.kategori for r in peta.relasi)
    ax = fig.add_subplot(grid[0, 1])
    for i, ((_, kat), n) in enumerate(urut):
        tematik = kat == "tematik"
        ax.barh(i, n, height=0.6, color=SIENNA if tematik else TEAL, hatch="///" if tematik else None)
        ax.text(n + 0.08, i, str(n), va="center", fontsize=9.5)
    ax.set_yticks(range(len(urut)), [j.replace("_", " ") for (j, _), _ in urut])
    rapikan(
        ax,
        f"Relasi: {kategori['tekstual']} tekstual, {kategori['tematik']} tematik",
        max(jenis.values()),
    )

    # Proporsi posisi tekstual dan tafsiran pada setiap pertanyaan.
    ax = fig.add_subplot(grid[1, :])
    total = []
    for i, q in enumerate(data.pertanyaan):
        c = Counter(p.kategori for p in q.posisi)
        t, f = c["tekstual"], c["tafsiran"]
        total.append(t + f)
        ax.barh(i, t, height=0.62, color=TEAL, edgecolor=VELLUM, lw=1.5)
        ax.barh(i, f, left=t, height=0.62, color=SIENNA, edgecolor=VELLUM, lw=1.5, hatch="///")
        ax.text(t + f + 0.06, i, f"{t} + {f}", va="center", fontsize=9.5)
    ax.set_yticks(
        range(len(data.pertanyaan)),
        [f"{i + 1}. {q.id.replace('_', ' ')}" for i, q in enumerate(data.pertanyaan)],
    )
    posisi = Counter(p.kategori for q in data.pertanyaan for p in q.posisi)
    rapikan(
        ax,
        f"Posisi per pertanyaan: {posisi['tekstual']} tekstual, {posisi['tafsiran']} tafsiran"
        " (tanpa pandangan pembanding)",
        max(total),
    )
    fig.legend(
        handles=[
            Patch(facecolor=TEAL, label="Tekstual"),
            Patch(facecolor=SIENNA, hatch="///", label="Tematik atau tafsiran penyusun"),
        ],
        loc="upper right", bbox_to_anchor=(0.98, 0.975), ncols=2, frameon=False, fontsize=10,
    )
    fig.savefig(DOCS / "distribusi-posisi-epistemologis.png", dpi=DPI)
    plt.close(fig)


def main() -> None:
    peta = muat()
    data = muat_pertanyaan(peta=peta)
    DOCS.mkdir(exist_ok=True)
    arsitektur(peta, data)
    distribusi(peta, data)
    print(f"Diagram ditulis ke {DOCS}")


if __name__ == "__main__":
    main()
