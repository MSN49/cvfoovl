# FoovlCV AI

Buat sebuah web application modern bernama FoovlCV AI.

Website ini adalah platform untuk membuat CV profesional yang ATS Friendly menggunakan AI. Fokus utama website adalah membantu pencari kerja membuat CV yang mudah dibaca sistem ATS perusahaan.

Gunakan desain minimalis, modern, cepat, mobile responsive, dan profesional dengan dominan warna putih, biru, dan hijau.

SISTEM LOGIN

JANGAN ADA HALAMAN YANG BISA DIAKSES TANPA LOGIN.

Semua halaman harus berada di belakang sistem autentikasi.

Role User

Pending

Member

Admin

Flow:

User melakukan registrasi.

Setelah registrasi status otomatis menjadi Pending Approval.

User belum bisa membuka dashboard.

Muncul halaman:

Akun Anda sedang menunggu persetujuan Admin.

Kami akan mengirim akses setelah akun disetujui.

Admin dapat melihat daftar user.

Admin bisa:

Approve

Reject

Suspend

Hanya user dengan status Member yang dapat login ke dashboard.

Jika status bukan Member maka otomatis logout.

DASHBOARD

Dashboard memiliki menu:

Home

Buat CV Baru

Template CV

ATS Checker

CV Screening AI

Riwayat CV

Riwayat ATS

Profil

Bantuan

FITUR PEMBUAT CV AI

User dapat membuat CV dengan dua cara.

1. Isi Form

Data pribadi

Nama

Foto

Email

Nomor HP

LinkedIn

Portfolio

Website

Alamat

Ringkasan Profesional

Pengalaman Kerja

Posisi

Perusahaan

Lokasi

Tanggal

Deskripsi

Pendidikan

Skill

Bahasa

Sertifikat

Project

Achievement

Organisasi

Referensi

Semua dapat ditambah dan dihapus.

2. Upload CV Lama

User dapat upload:

PDF

DOCX

AI membaca isi CV kemudian mengisi otomatis seluruh form.

User hanya perlu melakukan edit jika diperlukan.

TEMPLATE CV

Minimal tersedia:

Modern

ATS Standard

Executive

Corporate

Professional

Clean

Elegant

Minimal

Harvard Style

Creative

Template dapat diganti kapan saja tanpa mengubah isi data.

Preview berubah secara real-time.

EXPORT

Export ke:

PDF kualitas tinggi

DOCX

Tidak ada watermark.

ATS CHECKER

User upload CV.

Sistem melakukan analisis ATS.

Analisis meliputi:

ATS Score

Skor:

0–100

Ditampilkan dalam bentuk:

Circular Progress

Progress Bar

Persentase

Contoh:

ATS Score

89%

Analisis ATS

Periksa:

Nama

Kontak

Email

Nomor HP

LinkedIn

Keyword

Section Heading

Font

Ukuran Font

Margin

Spacing

Table

Kolom

Icon

Header

Footer

Grafik

Gambar

Text Box

File Name

Panjang CV

Skill

Experience

Education

Grammar

Readability

Action Verb

Consistency

Formatting

Semua diberi status:

✅ Baik

⚠ Perlu Perbaikan

❌ Bermasalah

ATS DETAIL SCORE

Buat penilaian detail seperti:

Keyword Match

95

Formatting

82

Experience

91

Skills

97

Education

90

Readability

85

Grammar

89

Action Verbs

86

Overall

89

CV SCREENING AI

Tambahkan menu khusus:

CV Screening

Sistem melakukan simulasi seperti HRD.

AI membaca seluruh isi CV.

Kemudian memberikan:

Skor Screening

0–100

Contoh

Overall Score

91/100

Peluang Dipanggil Interview

Very High

High

Medium

Low

Very Low

Ringkasan HR

Contoh:

"CV ini memiliki pengalaman yang relevan dan format yang baik, namun masih kurang dalam penggunaan kata kunci yang sesuai dengan posisi yang dilamar."

Kelebihan CV

Contoh:

Pengalaman jelas

Pendidikan sesuai

Skill relevan

Mudah dibaca ATS

Format rapi

Kekurangan CV

Contoh:

Ringkasan profesional terlalu umum

Tidak ada pencapaian yang terukur

Action verb kurang kuat

Keyword industri masih sedikit

Skill teknis kurang lengkap

Saran Perbaikan

AI harus memberikan rekomendasi yang spesifik dan dapat langsung diterapkan, misalnya:

Tambahkan kata kunci seperti "Project Management", "Data Analysis", atau istilah lain yang sesuai dengan posisi yang dilamar.

Ubah kalimat pasif menjadi action verb, misalnya "Mengelola", "Meningkatkan", "Mengembangkan", "Mengoptimalkan".

Cantumkan pencapaian menggunakan angka, contoh: "Meningkatkan penjualan sebesar 25% dalam 6 bulan."

Tambahkan ringkasan profesional 3–5 kalimat yang relevan dengan posisi.

Susun pengalaman kerja dari yang paling baru ke yang paling lama.

Hilangkan penggunaan tabel, ikon, text box, dan elemen desain yang sulit dibaca ATS.

Gunakan heading standar seperti Work Experience, Education, Skills, dan Projects.

Pastikan panjang CV maksimal 2 halaman.

JOB MATCHING

User dapat memasukkan:

Nama posisi

atau

Paste Job Description

AI menghitung:

Job Match Score

0–100

Lalu menunjukkan:

Keyword yang sudah cocok

Keyword yang belum ada

Skill yang kurang

Pengalaman yang kurang

Rekomendasi kata kunci yang perlu ditambahkan.

AI REWRITE

Tombol:

Improve with AI

AI dapat memperbaiki:

Ringkasan Profesional

Pengalaman Kerja

Deskripsi Pekerjaan

Skills

Achievement

Project

Menggunakan bahasa profesional yang lebih kuat dan ramah ATS.

ADMIN PANEL

Menu Admin:

Dashboard

Data Member

Approve Member

Reject Member

Suspend Member

Daftar CV

Riwayat ATS Checker

Riwayat CV Screening

Statistik Pengguna

Feedback Pengguna

Log Aktivitas

DATABASE

Simpan:

Data User

Status Member

CV

Template yang dipilih

Hasil ATS Checker

Hasil CV Screening

Riwayat Analisis

Riwayat Export

Riwayat Job Matching

KEAMANAN

Semua halaman wajib login.

User Pending, Rejected, dan Suspended tidak dapat mengakses dashboard.

Semua endpoint dilindungi autentikasi dan otorisasi berbasis role.

Validasi upload hanya menerima file PDF dan DOCX dengan ukuran maksimal 10 MB.

Setiap data pengguna hanya dapat diakses oleh pemilik akun atau admin.

UI/UX

Modern dan profesional.

Mobile responsive.

Dark Mode dan Light Mode.

Animasi ringan.

Drag & Drop upload CV.

Auto Save saat mengisi data.

Preview CV real-time.

Wizard langkah demi langkah untuk pembuatan CV.

Dashboard menampilkan statistik seperti jumlah CV yang dibuat, rata-rata ATS Score, rata-rata CV Screening Score, dan persentase Job Match.

TEKNOLOGI YANG DIGUNAKAN

React + TypeScript

Tailwind CSS

Supabase Authentication

Supabase Database

Supabase Storage

Row Level Security (RLS)

AI Integration untuk parsing CV, ATS analysis, CV screening, dan penulisan ulang konten.

PDF Generator berkualitas tinggi.

DOCX Export.

OCR/Document Parsing untuk membaca CV yang diunggah.

Bangun aplikasi dengan arsitektur yang modular, scalable, dan siap dikembangkan ke versi SaaS (multi-user), sehingga mudah ditambahkan fitur seperti langganan (subscription), pembayaran, dan integrasi AI yang lebih canggih di masa mendatang.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://cvfoovl.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/53fd4dfc-e0db-491a-bd54-555774f900b4).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
