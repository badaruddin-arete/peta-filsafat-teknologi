# Laporan keadaan peta

Audit atas `src/data/peta.json` dan `src/data/pertanyaan.json` pada rilis 1.0.0. Seluruh angka dihitung dari kedua berkas itu dan ditulis tangan ke laporan ini; belum ada program yang membangkitkannya, sehingga angka dapat menyimpang bila data berubah (lihat rekomendasi 7).

Laporan ini menilai mutu data. Ia tidak menilai kebenaran tafsiran: validator memeriksa kelengkapan dan konsistensi, bukan apakah sebuah pembacaan atas pemikir sudah tepat.

## Ringkasan

| Hal | Jumlah |
|---|---|
| Pemikir (simpul) | 12 |
| Kelompok tradisi | 6 |
| Relasi | 14 |
| Relasi tekstual | 11 |
| Relasi tematik (tafsiran penyusun) | 3 |
| Pertanyaan | 6 |
| Posisi | 18 |
| Posisi tekstual | 13 |
| Posisi tafsiran | 5 |
| Pandangan pembanding | 2 |
| Kutipan pendek | 11 (paling panjang 128 karakter) |
| Simpul dan relasi berstatus `terverifikasi` | 12 dari 12 dan 14 dari 14 |
| Uji validasi data (pytest) | 32 |
| Uji antarmuka (vitest) | 11 dalam 3 berkas |

Status `terverifikasi` berarti halaman sumber sudah dibuka dan dicocokkan oleh penyusun. Itu bukan telaah pihak lain.

## Sebaran tradisi

| Kelompok | Pemikir | Jumlah |
|---|---|---|
| Klasik dan modern awal | Aristoteles, Plato, Francis Bacon | 3 |
| Fenomenologi | Heidegger, Ihde, Verbeek | 3 |
| Teknologi dan kekuasaan | Winner, Feenberg | 2 |
| Manajemen teknologi | Rogers, Davis | 2 |
| Jejaring relasional | Latour | 1 |
| Filsafat informasi | Floridi | 1 |

Kelompok terbesar memuat 3 pemikir (25%), kelompok terkecil 1 (8%).

Sebaran relasi:

- 6 dari 14 relasi menghubungkan pemikir dalam kelompok yang sama; 8 menghubungkan kelompok berbeda, dan 5 dari kedelapan itu tekstual.
- Heidegger terlibat dalam 6 dari 14 relasi (43%). Bacon, Latour, Winner, Floridi, Rogers, dan Davis masing-masing hanya terlibat dalam 1 relasi.
- Jenis relasi: mengkritik 4, membangun di atas 3, kaitan tematik 3, menafsirkan ulang 2, merujuk 2.
- Semua simpul punya sedikitnya satu relasi, dan semua pemikir punya sedikitnya satu posisi.

Sebaran waktu (tahun karya rujukan, bukan tahun hidup):

- 3 karya rujukan terbit sebelum tahun 1900 (Plato dan Aristoteles, keduanya tahun perkiraan, serta Bacon 1620).
- 9 karya rujukan terbit sejak 1954 (Heidegger) sampai 2014 (Floridi).
- Tidak ada karya rujukan antara 1620 dan 1954 (334 tahun) dan tidak ada yang terbit sesudah 2014.

Sebaran posisi per pertanyaan:

| Pertanyaan | Posisi | Sikap berbeda di antara posisi | Pembanding |
|---|---|---|---|
| Netralitas teknologi | 4 | 1 (keempatnya `tidak_netral`) | 1 |
| Teknologi dan alam | 3 | 3 | 0 |
| Agensi | 3 | 2 | 1 |
| Arah perkembangan teknologi | 2 | 2 | 0 |
| Adopsi teknologi | 4 | 4 | 0 |
| Teknologi dan pemahaman diri | 2 | 2 | 0 |

Pada pertanyaan netralitas, seluruh posisi di peta memihak satu sisi. Sisi lawan (`netral_alat`) hanya hadir lewat satu pembanding, Joseph Pitt menurut SEP, tanpa pemikir yang berada di peta.

## Audit kutipan

Dari 13 posisi tekstual, 8 berkutipan dan 5 tidak.

| Posisi tekstual berkutipan | Pemikir |
|---|---|
| Netralitas | Winner, Feenberg, Heidegger |
| Alam | Aristoteles, Bacon, Heidegger |
| Arah | Feenberg |
| Pemahaman diri | Floridi |

Posisi tekstual yang belum berkutipan (5):

| Pertanyaan | Pemikir | Sumber yang dipakai |
|---|---|---|
| Agensi | Latour | SEP |
| Agensi | Verbeek | SEP |
| Agensi | Ihde | SEP |
| Adopsi | Rogers | Britannica |
| Adopsi | Davis | Halaman katalog dengan abstrak |

Rincian lain:

- 3 dari 5 posisi tafsiran juga berkutipan (Heidegger pada arah, Feenberg pada adopsi, Plato pada pemahaman diri). Total kutipan adalah 8 + 3 = 11.
- Kutipan Bacon diambil dari halaman SEP, bukan dari teks *Novum Organum*. Jadi hanya 7 dari 13 posisi tekstual yang berkutipan langsung dari teks sumber pemikirnya.
- Semua kutipan memakai bahasa asli sumber (Inggris, dari terjemahan yang tertaut), sedangkan ringkasan dan alasan berbahasa Indonesia.
- 4 posisi (Feenberg pada netralitas, arah, dan adopsi; Heidegger pada arah) memakai nomor halaman yang ditandai perkiraan.
- 5 dari 11 relasi tekstual menyebut bab, bagian, atau halaman pada judul sumbernya (dihitung dari judul sumber).

## Audit rujukan

Klasifikasi dibuat dari judul dan URL tiap sumber; halaman tidak dibuka ulang untuk laporan ini. Sumber **primer** berarti halaman memuat teks karya yang dibahas (atau terjemahannya). Sumber **sekunder** berarti ulasan, ensiklopedia, deskripsi penerbit, atau halaman katalog yang hanya memuat abstrak.

| Hal | Jumlah |
|---|---|
| Kemunculan sumber di seluruh entri (relasi, posisi, pembanding) | 45 |
| Kemunculan primer | 17 (38%) |
| Kemunculan sekunder | 28 (62%) |
| URL unik | 14 |
| URL primer | 6 |
| URL sekunder | 8 |
| Rata-rata sumber per entri (34 entri) | 1,3 |
| Entri yang bersandar pada satu sumber | 23 dari 34 |

Daftar URL primer:

| Sumber | Dipakai untuk |
|---|---|
| Heidegger, *The Question Concerning Technology* (cs.gettysburg.edu) | Heidegger |
| Feenberg, *Critical Theory of Technology* (PDF di sfu.ca) | Feenberg dan relasinya |
| Winner, *Do Artifacts Have Politics?* (amacad.org) | Winner |
| Plato, *Phaedrus* (users.pfw.edu) | Plato |
| Aristoteles, *Physics* (ellopos.net) | Aristoteles |
| Floridi, *The Fourth Revolution* (issc.al.uw.edu.pl) | Floridi |

Daftar URL sekunder: tiga halaman Stanford Encyclopedia of Philosophy (Philosophy of Technology, Francis Bacon, Aristotle on Causality), esai Feenberg tentang Heidegger dan Aristoteles di sfu.ca, ulasan Notre Dame Philosophical Reviews, deskripsi Penn State University Press, halaman katalog abstrak Davis (ucl.ac.uk), dan Britannica.

Entri dengan satu sumber primer atau lebih, dibanding entri yang hanya bersandar pada sumber sekunder:

| Jenis entri | Jumlah | Ada sumber primer | Hanya sekunder |
|---|---|---|---|
| Relasi tekstual | 11 | 4 | 7 |
| Posisi tekstual | 13 | 7 | 6 |
| Relasi tematik | 3 | 1 | 2 |
| Posisi tafsiran | 5 | 3 | 2 |
| Pembanding | 2 | 0 | 2 |
| **Relasi dan posisi (tanpa pembanding)** | **32** | **15** | **17** |

Artinya 17 dari 32 relasi dan posisi (53%) tidak punya satu pun sumber primer di antara rujukannya. Klaim "setiap hubungan dan posisi bersumber" tetap benar, tetapi sumbernya banyak yang berupa pembacaan pihak lain.

Entri tekstual yang hanya bersandar pada sumber sekunder (13):

- Relasi: Heidegger ke Aristoteles; Bacon ke Aristoteles; Ihde ke Heidegger (membangun di atas); Ihde ke Heidegger (mengkritik); Verbeek ke Ihde; Verbeek ke Latour; Verbeek ke Heidegger.
- Posisi: Bacon (alam); Latour, Verbeek, dan Ihde (agensi); Rogers dan Davis (adopsi).

Dua relasi tematik yang hanya bersandar pada sumber sekunder adalah Davis ke Verbeek dan Rogers ke Feenberg.

## Evaluasi cakupan

Dominasi satu tradisi. Seluruh 12 pemikir berasal dari tradisi filsafat Eropa dan Amerika Utara. Peta tidak memuat pemikir dari tradisi Islam, Asia, Afrika, maupun Nusantara, dan tidak memuat suara feminis. Karena batasan 12 simpul ditetapkan sejak awal, ini keputusan lingkup, tetapi pembaca perlu tahu bahwa "filsafat teknologi" pada peta ini sebenarnya berarti satu tradisi.

Ketimpangan antarkelompok. Dua kelompok (klasik dan fenomenologi) memuat separuh simpul. Dua kelompok lain memuat satu simpul masing-masing, sehingga garis "tradisi" untuk Latour dan Floridi tidak menunjukkan perbandingan di dalam tradisinya sendiri.

Celah waktu. Tidak ada simpul antara 1620 dan 1954. Pemikiran tentang industrialisasi, mesin, dan kritik masyarakat teknologis abad ke-19 dan awal abad ke-20 tidak terwakili.

Satu pusat. Heidegger terlibat dalam 43% relasi. Peta dengan demikian terbaca sebagai "semuanya berbicara dengan Heidegger", padahal itu sebagian disebabkan pilihan simpul, bukan struktur bidangnya.

Netralitas satu sisi. Lihat tabel posisi per pertanyaan di atas.

Belum ditelaah sejawat. Tidak ada pembaca independen yang memeriksa pemilihan simpul, 3 relasi tematik, atau 5 posisi tafsiran. Alasan tiap tafsiran ditulis di berkas data, tetapi belum diuji oleh orang lain.

Label versi data. `peta.json` masih berlabel versi 0.3 dan `pertanyaan.json` versi 0.1 dengan catatan "Tahap A" dan "Tahap B", padahal rilis berada pada 1.0.0.

## Yang tidak dapat dikatakan dari peta ini

- Peta tidak membuktikan pewarisan sejarah. Relasi tekstual berarti sebuah teks menyebut atau menanggapi teks lain; relasi tematik hanya tafsiran penyusun.
- Jumlah relasi per pemikir mengukur seberapa banyak penyusun menaruh garis, bukan seberapa penting pemikir itu.
- Satu posisi per pemikir pada satu pertanyaan adalah penyederhanaan. Heidegger, Feenberg, dan Verbeek dipetakan pada tiga pertanyaan, sedangkan sembilan pemikir lain hanya pada satu.

## Rekomendasi untuk v1.1.0 dan v2.0.0

Daftar berikut bukan pekerjaan yang sudah dilakukan.

| No. | Rekomendasi | Ukuran selesai |
|---|---|---|
| 1 | Lengkapi kutipan 5 posisi tekstual (Latour, Verbeek, Ihde, Rogers, Davis) dari teks primer, lalu cocokkan ke halaman | 13 dari 13 posisi tekstual berkutipan |
| 2 | Ganti atau tambahkan sumber primer pada 13 entri tekstual yang kini hanya bersandar pada sumber sekunder, dan pada kutipan Bacon | 0 entri tekstual tanpa sumber primer |
| 3 | Tambahkan pemikir dari tradisi lain dan dari rentang 1620 sampai 1954; usulan awal untuk dipertimbangkan dan diverifikasi ke teks resmi: Mumford, Ellul, Marcuse, Simondon, Jonas, serta pemikir dari tradisi Islam, Asia Timur, dan Nusantara | Setiap kelompok memuat sedikitnya 2 pemikir; tidak ada celah waktu lebih dari 150 tahun |
| 4 | Tambahkan pemikir yang memegang sikap `netral_alat` pada pertanyaan netralitas, dengan sumber primer | Pertanyaan netralitas punya posisi di kedua sisi |
| 5 | Minta sedikitnya dua pembaca independen memeriksa 3 relasi tematik dan 5 posisi tafsiran, lalu catat keberatan mereka di `docs/` | Catatan telaah sejawat tersimpan |
| 6 | Ganti nomor halaman perkiraan (4 posisi Feenberg dan Heidegger) dengan nomor halaman yang dicocokkan ke terbitan | 0 posisi bernomor halaman perkiraan |
| 7 | Bangkitkan laporan ini dari data oleh program dan tambahkan uji yang gagal bila angka laporan berbeda dari data; sinkronkan label versi di kedua berkas data dengan rilis | Uji gagal bila laporan dan data tidak sama |
