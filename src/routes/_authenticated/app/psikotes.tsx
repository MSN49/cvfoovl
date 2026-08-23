import { createFileRoute, Link } from "@tanstack/react-router";
import { Calculator, Clock, ListChecks, Sparkles, BookOpen, Brain, Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/app/psikotes")({
  head: () => ({
    meta: [
      { title: "Latihan Psikotes Kerja — FoovlCV AI" },
      {
        name: "description",
        content: "Simulasi psikotes kerja online: tes kemampuan numerik 50 soal dengan timer, penilaian otomatis, dan pembahasan.",
      },
      { property: "og:title", content: "Latihan Psikotes Kerja — FoovlCV AI" },
      { property: "og:description", content: "Berlatih tes kemampuan numerik seperti psikotes kerja sungguhan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PsikotesPage,
});

const VERBAL_INFO = [
  { icon: ListChecks, label: "Jumlah soal", value: "50 Soal" },
  { icon: Clock, label: "Waktu pengerjaan", value: "30 Menit" },
  { icon: Sparkles, label: "Tingkat kesulitan", value: "Mudah – Menengah" },
  { icon: BookOpen, label: "Pembahasan", value: "Tersedia setelah tes" },
];

const INFO = [
  { icon: ListChecks, label: "Jumlah soal", value: "50 Soal" },
  { icon: Clock, label: "Waktu pengerjaan", value: "50 Menit" },
  { icon: Sparkles, label: "Tingkat kesulitan", value: "Mudah – Menengah" },
  { icon: BookOpen, label: "Pembahasan", value: "Tersedia setelah tes" },
];

function PsikotesPage() {
  return (
    <div className="mx-auto max-w-5xl animate-rise">
      <header className="mb-6">
        <h1 className="text-2xl font-extrabold">Latihan Psikotes Kerja</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Berlatih menghadapi psikotes kerja sebelum mengikuti proses seleksi atau interview.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <section className="card-soft p-6">
            <div className="flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <Calculator className="size-6" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold">🔢 Tes Kemampuan Numerik</h2>
                  <Badge className="bg-success/15 text-success hover:bg-success/15">Tersedia</Badge>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  Latih kemampuan berhitung, analisis angka, deret angka, persentase, perbandingan, rata-rata,
                  kecepatan, laba rugi, dan logika numerik yang sering muncul dalam tes psikotes kerja.
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {INFO.map((i) => {
                const Icon = i.icon;
                return (
                  <div key={i.label} className="flex items-center gap-3 rounded-lg bg-muted p-3">
                    <Icon className="size-4 shrink-0 text-primary" />
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">{i.label}</p>
                      <p className="truncate text-sm font-semibold">{i.value}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
              <li>• Sistem penilaian otomatis</li>
              <li>• Progress dan jawaban tersimpan otomatis</li>
              <li>• Bisa diulang kapan saja, hasil tersimpan di riwayat</li>
            </ul>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/app/psikotes-numerik">Mulai Latihan Sekarang</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/app/psikotes-history">Riwayat Latihan Saya</Link>
              </Button>
            </div>
          </section>

          <section className="card-soft p-6">
            <div className="flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-success/15 text-success">
                <Brain className="size-6" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold">🧠 Tes Logika dan Penalaran</h2>
                  <Badge className="bg-success/15 text-success hover:bg-success/15">Tersedia</Badge>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  Latih kemampuan berpikir logis, menganalisis informasi, memahami hubungan antarpernyataan,
                  menentukan kesimpulan, mengurutkan posisi, dan memecahkan masalah seperti yang sering muncul dalam
                  proses seleksi kerja.
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {INFO.map((i) => {
                const Icon = i.icon;
                return (
                  <div key={i.label} className="flex items-center gap-3 rounded-lg bg-muted p-3">
                    <Icon className="size-4 shrink-0 text-success" />
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">{i.label}</p>
                      <p className="truncate text-sm font-semibold">{i.value}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
              <li>• Silogisme, analogi, urutan, dan analisis data</li>
              <li>• Sistem penilaian otomatis dan pembahasan lengkap</li>
              <li>• Timer 50 menit yang tetap berjalan meski halaman direfresh</li>
            </ul>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/app/psikotes-logika">Mulai Latihan</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/app/psikotes-history">Riwayat Latihan Saya</Link>
              </Button>
            </div>
          </section>

          <section className="card-soft p-6">
            <div className="flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <Languages className="size-6" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold">🔤 Tes Kemampuan Verbal</h2>
                  <Badge className="bg-success/15 text-success hover:bg-success/15">Tersedia</Badge>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  Latih kemampuan memahami kata, mencari sinonim dan antonim, memahami hubungan kata, analogi,
                  melengkapi kalimat, memahami bacaan, dan menarik kesimpulan dari sebuah pernyataan.
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {VERBAL_INFO.map((i) => {
                const Icon = i.icon;
                return (
                  <div key={i.label} className="flex items-center gap-3 rounded-lg bg-muted p-3">
                    <Icon className="size-4 shrink-0 text-primary" />
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">{i.label}</p>
                      <p className="truncate text-sm font-semibold">{i.value}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
              <li>• Sinonim, antonim, analogi, melengkapi kalimat, dan pemahaman bacaan</li>
              <li>• Sistem penilaian otomatis dan pembahasan lengkap</li>
              <li>• Timer 30 menit yang tetap berjalan meski halaman direfresh</li>
            </ul>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/app/psikotes-verbal">Mulai Latihan</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/app/psikotes-history">Riwayat Latihan Saya</Link>
              </Button>
            </div>
          </section>
          <section className="card-soft p-6">
            <div className="flex items-start gap-4">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-success-soft text-success">
                <Brain className="size-6" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold">🔢 Tes Pauli &amp; Kraepelin</h2>
                  <Badge className="bg-success/15 text-success hover:bg-success/15">Tersedia</Badge>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  Latihan hitung cepat ala tes koran: penjumlahan angka berurutan dengan timer, penilaian otomatis
                  (akurasi &amp; kecepatan), statistik perkembangan, dan lembar soal PDF.
                </p>
              </div>
            </div>

            <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
              <li>• Pilih durasi 1/3/5/10 menit atau custom, dan tingkat kesulitan</li>
              <li>• Timer berbasis server dengan peringatan 60/30/10 detik</li>
              <li>• Riwayat lengkap beserta grafik akurasi dan kecepatan</li>
            </ul>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/app/pauli">Mulai Latihan</Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/app/pauli-history">Riwayat Pauli Saya</Link>
              </Button>
            </div>
          </section>
        </div>

        <aside className="space-y-4">


          <div className="card-soft p-5">

            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold">🧩 Tes Gambar &amp; Spasial</h3>
              <Badge className="bg-success/15 text-success hover:bg-success/15">Tersedia</Badge>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Soal Tes Wartegg: 8 kotak gambar, contoh referensi jawaban, tips menjawab, dan bisa diunduh PDF.
            </p>
            <Button asChild className="mt-3 w-full">
              <Link to="/app/psikotes-gambar">Lihat &amp; Download Soal</Link>
            </Button>
          </div>

          <div className="card-soft p-5">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-sm font-bold">👤 Tes Kepribadian Kerja</h3>
              <Badge className="bg-success/15 text-success hover:bg-success/15">Tersedia</Badge>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              50 pernyataan, 30 menit. Hasil berupa profil kecenderungan 10 aspek kerja (tanggung jawab, integritas,
              kerja sama, dan lainnya) beserta tips pengembangan.
            </p>
            <Button asChild className="mt-3 w-full">
              <Link to="/app/psikotes-kepribadian">Mulai Tes Kepribadian</Link>
            </Button>
          </div>
        </aside>
      </div>

    </div>
  );
}
