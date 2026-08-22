import { createFileRoute, Link } from "@tanstack/react-router";
import { Download, FileImage, Clock, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import soalImage from "@/assets/soal-wartegg.png.asset.json";
import soalPdf from "@/assets/soal-wartegg.pdf.asset.json";

export const Route = createFileRoute("/_authenticated/app/psikotes-gambar")({
  head: () => ({
    meta: [
      { title: "Tes Gambar & Spasial (Wartegg) — FoovlCV AI" },
      {
        name: "description",
        content:
          "Latihan tes gambar & spasial Wartegg: 8 kotak gambar, contoh referensi jawaban, tips menjawab, dan unduh soal dalam format PDF.",
      },
      { property: "og:title", content: "Tes Gambar & Spasial (Wartegg) — FoovlCV AI" },
      {
        property: "og:description",
        content: "Soal tes Wartegg lengkap dengan referensi jawaban dan tips, bisa diunduh PDF.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PsikotesGambarPage,
});

function PsikotesGambarPage() {
  return (
    <div className="mx-auto max-w-5xl animate-rise">
      <header className="mb-6">
        <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2">
          <Link to="/app/psikotes">
            <ArrowLeft className="size-4" /> Kembali ke Latihan Psikotes
          </Link>
        </Button>
        <h1 className="text-2xl font-extrabold">🧩 Tes Gambar &amp; Spasial (Wartegg)</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Lengkapi 8 kotak gambar menjadi gambar yang bermakna dan bercerita. Tidak ada jawaban benar atau salah —
          kerjakan spontan sesuai imajinasi Anda.
        </p>
      </header>

      <section className="card-soft p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm">
            <Clock className="size-4 text-primary" />
            <span className="font-semibold">15 – 20 Menit</span>
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-sm">
            <FileImage className="size-4 text-primary" />
            <span className="font-semibold">8 Kotak Gambar</span>
          </div>
          <div className="ml-auto flex gap-2">
            <Button asChild>
              <a href={soalPdf.url} download="soal-tes-wartegg.pdf">
                <Download className="size-4" /> Download PDF
              </a>
            </Button>
            <Button asChild variant="outline">
              <a href={soalImage.url} download="soal-tes-wartegg.png">
                <Download className="size-4" /> PNG
              </a>
            </Button>
          </div>
        </div>

        <div className="mt-5 overflow-hidden rounded-xl border bg-white">
          <img
            src={soalImage.url}
            alt="Soal tes Wartegg: 8 kotak gambar, referensi jawaban, opsi jawaban lain, dan tips menjawab"
            className="w-full"
            loading="lazy"
          />
        </div>

        <p className="mt-4 text-xs text-muted-foreground">
          Cetak soal ini pada kertas A4, lalu kerjakan dengan pensil. Gunakan referensi jawaban hanya sebagai inspirasi,
          bukan untuk ditiru persis.
        </p>
      </section>
    </div>
  );
}
