# Peta Pemikiran Filsafat Teknologi

[![tests](https://github.com/badaruddin-arete/peta-filsafat-teknologi/actions/workflows/tests.yml/badge.svg)](https://github.com/badaruddin-arete/peta-filsafat-teknologi/actions/workflows/tests.yml)
[![DOI](https://zenodo.org/badge/DOI/10.5281/zenodo.25115927.svg)](https://doi.org/10.5281/zenodo.25115927)
[![pages](https://github.com/badaruddin-arete/peta-filsafat-teknologi/actions/workflows/pages.yml/badge.svg)](https://github.com/badaruddin-arete/peta-filsafat-teknologi/actions/workflows/pages.yml)

**Antarmuka Interaktif (GitHub Pages):** https://badaruddin-arete.github.io/peta-filsafat-teknologi/

**Dokumentasi Kurasi (Notion):** https://salt-pisces-192.notion.site/Peta-Pemikiran-Filsafat-Teknologi-Kartografi-Relasi-Pemikir-Pertanyaan-Epistemologis-dan-Garis-Wa-41395901f671812aa44ce8cdad5463d4

Kartografi interaktif hubungan antarpemikir filsafat teknologi, dari akar klasik (Aristoteles, Plato, Bacon) sampai teori adopsi teknologi dalam manajemen (Rogers, Davis). **Setiap hubungan dan setiap posisi wajib bersumber** dan dapat diperiksa melalui tautan.

Tiga lensa pembacaan:

- **I. Per Tradisi:** graf pemikir menurut tradisi dengan relasi bertipe (memengaruhi, mengkritik, membangun di atas, dan seterusnya). Pada layar sempit, graf digantikan oleh daftar.
- **II. Per Pertanyaan:** enam pertanyaan yang menjembatani filsafat dan teknologi (misalnya "Apakah teknologi bersifat netral?"), disertai posisi tiap pemikir, kutipan pendek, dan sumbernya.
- **III. Garis Waktu:** daftar kronologis karya rujukan menurut zaman, dengan busur relasi antarkarya. Tahun yang tercantum adalah tahun karya rujukan, bukan tahun hidup pemikir.

Setiap lensa memiliki panel inspeksi untuk rincian sumber dan alasan tafsiran. Relasi tekstual digambar sebagai garis utuh, sedangkan relasi tematik digambar sebagai garis putus-putus. Warna sienna menandai kritik dan tafsiran penyusun.

## Arsitektur

```mermaid
flowchart TD
    subgraph berkasPeta["src/data/peta.json"]
        simpul["simpul: id, nama, kelompok, karya rujukan, ringkasan, status"]
        relasi["relasi: dari, ke, jenis, kategori, sumber, alasan, status"]
    end

    subgraph berkasTanya["src/data/pertanyaan.json"]
        tanya["pertanyaan: teks, pengantar, pilihan sikap"]
        posisi["posisi: pemikir, sikap, kategori, kutipan, sumber, alasan, status"]
        banding["pandangan pembanding"]
    end

    relasi -->|dari dan ke| simpul
    tanya --> posisi
    tanya --> banding
    posisi -->|pemikir| simpul

    subgraph validasi["Jalur validasi Python di tools/"]
        v1["validasi.py"]
        v2["validasi_pertanyaan.py"]
        uji["pytest: 32 uji"]
    end

    berkasPeta --> v1
    berkasPeta --> v2
    berkasTanya --> v2
    v1 --> uji
    v2 --> uji

    subgraph lensa["Tiga lensa antarmuka"]
        l1["I. Per Tradisi"]
        l2["II. Per Pertanyaan"]
        l3["III. Garis Waktu"]
    end

    uji -->|data lolos| lensa
```

Diagram statis beresolusi 240 DPI:

- [Arsitektur data dan aturan validasi](docs/arsitektur-validasi-peta.png)
- [Distribusi posisi epistemologis](docs/distribusi-posisi-epistemologis.png)

## Prinsip data

Kesalahan atribusi ("A memengaruhi B" tanpa dasar) merupakan kegagalan terburuk bagi peta semacam ini. Karena itu, aturan berikut ditegakkan oleh kode.

- **12 pemikir dan 14 relasi**, dikurasi secara manual. Data tersimpan di [`src/data/peta.json`](src/data/peta.json).
- **6 pertanyaan dan 18 posisi** tersimpan di [`src/data/pertanyaan.json`](src/data/pertanyaan.json). Posisi berkategori *tekstual* dapat dikutip dari sumber, sedangkan posisi berkategori *tafsiran* merupakan kesimpulan penyusun dan wajib menyertakan alasan. Pandangan yang tidak memiliki wakil di peta, misalnya "teknologi netral", dicantumkan sebagai pembanding agar satu sisi tidak tampil sendirian.
- **Relasi tekstual** (11): klaim yang bersumber, misalnya kritik Feenberg terhadap Heidegger dengan rujukan bab dan halaman.
- **Relasi tematik** (3): *tafsiran penyusun*, bukan klaim pewarisan sejarah. Kolom `alasan` wajib diisi.
- Setiap relasi memiliki sumber. Relasi berstatus `terverifikasi` wajib memuat URL pada setiap sumbernya.
- Tahun sebelum 1000 wajib ditandai sebagai perkiraan.

Aturan tersebut diperiksa oleh [`tools/validasi.py`](tools/validasi.py) dan [`tools/validasi_pertanyaan.py`](tools/validasi_pertanyaan.py) melalui 32 uji. Data tanpa sumber, simpul yatim, relasi kembar, relasi anakronistik (misalnya karya yang mengkritik karya yang terbit sesudahnya), tafsiran tanpa alasan, pemikir yang tidak tercantum di peta, kutipan terlalu panjang, dan pertanyaan yang hanya memuat satu sisi ditolak.

```bash
cd tools
pip install -r requirements.txt
python validasi.py              # ringkasan data peta
python validasi_pertanyaan.py   # ringkasan data pertanyaan
python -m pytest -q             # 32 uji
```

Kedua diagram di `docs/` dibangkitkan ulang dari data JSON:

```bash
cd tools
pip install -r requirements.txt -r requirements-diagram.txt
python diagram.py
```

## Menjalankan antarmuka

Diperlukan [Bun](https://bun.sh) dan Node.js 22.12 atau lebih baru.

```bash
bun install
bun run dev      # server pengembangan
bun run test     # uji antarmuka
bun run build    # hasil statis di dist/client
```

Untuk GitHub Pages, variabel `VITE_BASE_PATH` diisi `/peta-filsafat-teknologi/` saat proses build. Penerbitan berlangsung otomatis melalui [`pages.yml`](.github/workflows/pages.yml) pada setiap push ke cabang `main`, dengan sumber Pages pada pengaturan repositori diatur ke *GitHub Actions*.

## Keterbatasan

- Posisi berkategori tafsiran (5 dari 18) merupakan kesimpulan penyusun dan dapat diperdebatkan. Alasannya dicantumkan pada setiap posisi.
- Peta ini **sengaja dibuat kecil** dan tidak mewakili seluruh filsafat teknologi. Banyak tokoh penting tidak tercantum, dan pemilihan simpul merupakan keputusan penyusun.
- Relasi tematik adalah tafsiran yang perlu dinilai secara mandiri oleh pembaca.
- Ringkasan setiap pemikir hanya satu kalimat dan menyederhanakan banyak hal. Karya asli tetap menjadi rujukan utama.
- Peta ini belum melalui telaah sejawat.

## Lisensi

Repositori ini menerapkan lisensi ganda.

| Cakupan | Lisensi |
| --- | --- |
| Kode sumber (antarmuka, validator, skrip) | [MIT](LICENSE) |
| Kurasi data, taksonomi konseptual, diagram kartografi, dan dokumentasi | [CC BY 4.0](LICENSE-CONTENT) |

Kutipan dari karya pihak ketiga tetap menjadi hak pemegang hak cipta masing-masing dan tidak tercakup dalam kedua lisensi tersebut.

## Sitasi

Metadata sitasi tersedia di [`CITATION.cff`](CITATION.cff) dan [`codemeta.json`](codemeta.json).

> Badaruddin, M. (2026). *Peta Pemikiran Filsafat Teknologi: Kartografi Relasi Pemikir, Pertanyaan Epistemologis, dan Garis Waktu Karya Rujukan* (Versi 1.0.0) [Perangkat lunak]. https://github.com/badaruddin-arete/peta-filsafat-teknologi

```bibtex
@software{badaruddin_peta_filsafat_teknologi_2026,
  author  = {Badaruddin, M.},
  title   = {Peta Pemikiran Filsafat Teknologi: Kartografi Relasi Pemikir, Pertanyaan Epistemologis, dan Garis Waktu Karya Rujukan},
  year    = {2026},
  version = {1.0.0},
  url     = {https://github.com/badaruddin-arete/peta-filsafat-teknologi}
}
```
