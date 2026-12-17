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

Audit data berbasis angka, termasuk daftar rekomendasi perbaikan, ada di [docs/laporan.md](docs/laporan.md).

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

## Keputusan desain

| Keputusan | Alasan |
| --- | --- |
| Data disimpan sebagai dua berkas JSON (33 KB), bukan basis data | Setiap baris dapat dibaca, dibandingkan, dan diperiksa pembaca tanpa alat tambahan. |
| Setiap relasi dan posisi wajib bersumber; yang berstatus `terverifikasi` wajib memuat URL | Kesalahan atribusi ("A memengaruhi B" tanpa dasar) adalah kegagalan terburuk bagi peta semacam ini. |
| Relasi tekstual dipisahkan dari relasi tematik, dan posisi tekstual dari tafsiran | Pembaca dapat melihat mana yang bersumber dan mana kesimpulan penyusun. |
| Relasi tematik dan posisi tafsiran wajib memuat kolom `alasan` | Tafsiran harus dapat dibantah, jadi dasarnya harus tertulis. |
| Relasi tematik digambar putus-putus; warna sienna menandai kritik dan tafsiran penyusun | Perbedaan jenis klaim terbaca tanpa membuka panel. |
| Validator ditulis terpisah dalam Python (Pydantic) di `tools/`, di luar antarmuka | Data diperiksa tanpa menjalankan antarmuka, dan CI menolak data cacat sebelum terbit. |
| Pytest menguji dua arah: data asli harus lolos, data cacat harus ditolak | Aturan yang tidak pernah terlihat menolak sesuatu belum terbukti bekerja. |
| Tahun pada peta adalah tahun karya rujukan; tahun sebelum 1000 wajib ditandai perkiraan | Mencegah ketepatan palsu dan salah baca tahun hidup. |
| Relasi anakronistik ditolak (karya mengkritik karya yang terbit sesudahnya) | Menangkap salah arah atribusi secara otomatis. |
| Kutipan dibatasi 200 karakter oleh validator (kutipan terpanjang saat ini 128) dan memakai bahasa asli sumber | Kutipan berfungsi sebagai rujukan, bukan salinan; terjemahan tidak menggeser makna. |
| Setiap pertanyaan wajib memuat sedikitnya dua sikap, dan pandangan pembanding boleh mewakili sikap yang tidak punya wakil di peta | Satu sisi tidak tampil sendirian. Akibatnya, sisi lawan bisa hanya berupa satu pembanding (lihat Hasil dan temuan). |
| Tiga lensa (tradisi, pertanyaan, garis waktu) membaca data yang sama | Satu kurasi dapat dibaca dari tiga arah tanpa menggandakan data. |
| Graf digantikan daftar pada layar sempit (batas 768 piksel) | Graf interaktif sulit dipakai pada ponsel. |
| Antarmuka dibangun statis (prerender), dengan `404.html` berupa salinan `index.html` | Dapat disajikan GitHub Pages tanpa server, dan tautan langsung tetap memuat aplikasi. |
| Peta sengaja kecil: 12 pemikir | Setiap simpul dapat diperiksa satu per satu. Harganya cakupan sempit (lihat Keterbatasan). |

## Hasil dan temuan

Angka berikut dihitung dari `src/data/peta.json` dan `src/data/pertanyaan.json`. Rinciannya, termasuk daftar entri yang bersangkutan dan rekomendasi perbaikan, ada di [docs/laporan.md](docs/laporan.md).

| Hal | Hasil |
| --- | --- |
| Pemikir dan kelompok tradisi | 12 pemikir dalam 6 kelompok (terbesar 3 pemikir, terkecil 1) |
| Relasi | 14: 11 tekstual dan 3 tematik; 8 menghubungkan kelompok berbeda |
| Pertanyaan dan posisi | 6 pertanyaan, 18 posisi (13 tekstual, 5 tafsiran), 2 pandangan pembanding |
| Posisi tekstual berkutipan | 8 dari 13 (Latour, Verbeek, Ihde, Rogers, dan Davis belum) |
| Kemunculan sumber | 45 pada 14 URL unik: 17 primer (38%), 28 sekunder (62%) |
| Relasi dan posisi tanpa satu pun sumber primer | 17 dari 32 (53%) |
| Uji | 32 uji pytest dan 11 uji vitest |

Temuan utama:

- **Sumber primer belum menjadi pijakan utama.** Lebih dari separuh relasi dan posisi bersandar pada ensiklopedia, ulasan, atau deskripsi penerbit. Kutipan Bacon pun diambil dari Stanford Encyclopedia of Philosophy, bukan dari teks *Novum Organum*, sehingga hanya 7 dari 13 posisi tekstual yang berkutipan langsung dari teks pemikirnya.
- **Cakupan satu tradisi.** Seluruh 12 pemikir berasal dari tradisi Eropa dan Amerika Utara. Klasik dan fenomenologi memuat separuh simpul, sedangkan Jejaring Relasional dan Filsafat Informasi masing-masing satu.
- **Satu pemikir menjadi pusat.** Heidegger terlibat dalam 6 dari 14 relasi (43%), sedangkan enam pemikir lain masing-masing hanya dalam satu relasi.
- **Celah waktu.** Tidak ada karya rujukan antara 1620 dan 1954 (334 tahun), dan tidak ada yang terbit sesudah 2014.
- **Pertanyaan netralitas satu sisi.** Keempat posisi di peta menyatakan teknologi tidak netral. Sisi lawan hanya hadir lewat satu pembanding (Joseph Pitt, menurut SEP) yang tidak punya simpul di peta.

Validator memastikan data lengkap dan konsisten. Ia tidak membuka tautan sumber dan tidak menilai kebenaran tafsiran.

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

**Tafsiran.**

- 5 dari 18 posisi dan 3 dari 14 relasi merupakan kesimpulan penyusun dan dapat diperdebatkan. Alasannya dicantumkan pada setiap entri, tetapi belum diuji oleh pembaca lain.
- Relasi tematik bukan klaim pewarisan sejarah. Pembaca perlu menilainya secara mandiri.

**Sumber.**

- 28 dari 45 kemunculan sumber bersifat sekunder (Stanford Encyclopedia of Philosophy, Britannica, ulasan, deskripsi penerbit, halaman katalog). 17 dari 32 relasi dan posisi tidak memiliki satu pun sumber primer, sehingga peta ini tidak menggantikan pembacaan teks asli.
- Status `terverifikasi` berarti halaman sumber dibuka dan dicocokkan oleh penyusun. Itu bukan telaah pihak lain, dan validator tidak membuka tautan untuk memeriksa bahwa halaman masih ada atau memuat klaim yang dimaksud.
- 5 dari 13 posisi tekstual belum berkutipan. Pada 4 posisi, nomor halaman sumber ditandai perkiraan.
- Kutipan berbahasa Inggris (terjemahan Lovitt untuk Heidegger, Jowett untuk Plato, Hardie & Gaye untuk Aristoteles); belum ada padanan Indonesia.

**Cakupan.**

- Peta ini **sengaja dibuat kecil**: 12 pemikir dalam 6 kelompok. Seluruhnya berasal dari tradisi Eropa dan Amerika Utara, sehingga peta ini tidak mewakili filsafat teknologi secara umum, apalagi tradisi Islam, Asia, Afrika, atau Nusantara. Pemilihan simpul merupakan keputusan penyusun.
- Dua kelompok memuat satu pemikir saja, dan tidak ada karya rujukan antara 1620 dan 1954 maupun sesudah 2014.
- Heidegger terlibat dalam 43% relasi. Jumlah relasi mencerminkan pilihan penyusun menarik garis, bukan bobot pemikir.
- Pada pertanyaan netralitas, keempat posisi di peta berada pada satu sisi; sisi lawan hanya berupa satu pandangan pembanding.
- Tiga pemikir (Heidegger, Feenberg, Verbeek) dipetakan pada tiga pertanyaan, sembilan lainnya hanya pada satu. Satu posisi per pemikir per pertanyaan menyederhanakan pemikiran yang berubah dan berlapis.
- Ringkasan setiap pemikir hanya satu kalimat dan menyederhanakan banyak hal. Karya asli tetap menjadi rujukan utama.

**Proses.**

- Peta ini belum melalui telaah sejawat.
- Angka pada bagian Hasil dan temuan serta di `docs/laporan.md` ditulis tangan dari data rilis 1.0.0; belum ada program yang membangkitkannya, jadi angka dapat menyimpang bila data berubah.
- Berkas data masih berlabel versi 0.3 (`peta.json`) dan 0.1 (`pertanyaan.json`).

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
