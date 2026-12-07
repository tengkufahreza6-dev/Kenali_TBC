# Kenali TBC: Tuberkulosis

Website edukasi kesehatan masyarakat mengenai penyakit **Tuberkulosis (TBC)** — dibangun menggunakan **HTML5 semantik, CSS3 murni, dan Vanilla JavaScript** tanpa framework atau library eksternal sehingga ringan, cepat, aksesibel, dan dapat dijalankan langsung secara offline maupun di-host di GitHub Pages.

## Link Pages
[klik Disini](https://tengkufahreza6-dev.github.io/Kenali_TBC/)

## Fitur Utama

- **Navigasi Sticky dengan Dropdown Kategori**: Mengelompokkan materi TBC, alat interaktif, statistik, dan layanan agar tetap ringkas di desktop maupun mobile.
- **Simulasi Interaktif Paru Sehat vs TBC**: Perbandingan visual SVG kondisi paru sehat, infeksi laten (granuloma), TBC paru aktif, hingga fase pemulihan pengobatan OAT (dengan slider bulan ke-1 s.d. ke-6).
- **Kalkulator Estimasi Jadwal Minum Obat 6 Bulan**: Menghitung estimasi tanggal kontrol dahak bulan ke-2, bulan ke-5, hingga target selesai pengobatan (mendukung salin ke clipboard & cetak/simpan PDF dengan `@media print`).
- **Skrining Risiko Gejala & Mini Kuis Pemahaman**: Kalkulator 7 pertanyaan gejala TBC + kuis 5 soal pilihan ganda dengan pembahasan langsung.
- **Timeline Sejarah Interaktif & Mitos vs Fakta 3D**: 11 tonggak sejarah penemuan TBC dan 6 kartu flip 3D untuk meluruskan stigma.
- **Glosarium & Tooltip Istilah Medis**: Penjelasan istilah medis (*TCM, BTA, OAT, PMO, MDR-TB, TPT, BCG*, dll.) langsung di dalam bacaan maupun di bagian glosarium yang dapat dicari.
- **FAQ dengan Pencarian & Filter Kategori**: Saring pertanyaan berdasarkan kata kunci dan kategori (*Penularan, Pengobatan, Pencegahan*).
- **Checklist Persiapan ke Puskesmas & Pelacak Progres Baca**: Tersimpan otomatis di `localStorage` browser lokal.
- **Aksesibilitas & Kenyamanan**: Mode Gelap/Terang (`localStorage`), pengatur ukuran teks (`A+` / `A-`), dukungan keyboard, dan kepatuhan `prefers-reduced-motion`.

## Cara Menjalankan Secara Lokal

Cukup pastikan ketiga file utama berada di folder yang sama:

- `index.html`
- `style.css`
- `script.js`

Lalu buka `index.html` langsung di browser, atau jalankan menggunakan ekstensi **Live Server** di VS Code.

## Deploy ke GitHub Pages

1. Unggah `index.html`, `style.css`, `script.js`, dan `README.md` ke repository GitHub Anda.
2. Buka **Settings → Pages** di repository GitHub.
3. Pada bagian **Build and deployment**, pilih **Deploy from a branch**, lalu pilih branch `main` dan folder `/ (root)`.
4. Klik **Save** — website akan aktif di `https://<username>.github.io/<nama-repo>/`.

## Sumber Referensi Medis

- [World Health Organization (WHO) — Tuberculosis](https://www.who.int/health-topics/tuberculosis)
- [Kementerian Kesehatan RI — Portal TBC Indonesia (TOSS TBC)](https://tbc.kemkes.go.id)
- [Stop TB Partnership](https://www.stoptb.org)
- [Perhimpunan Dokter Paru Indonesia (PDPI)](https://klikpdpi.com)

> **Disclaimer Medis:** Website ini bersifat edukatif dan informasi umum semata, bukan pengganti konsultasi, diagnosis, atau penanganan medis profesional.
