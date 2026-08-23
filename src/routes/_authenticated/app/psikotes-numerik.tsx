import { createFileRoute } from "@tanstack/react-router";
import { PsikotesRunner } from "@/components/psikotes-runner";

export const Route = createFileRoute("/_authenticated/app/psikotes-numerik")({
  head: () => ({
    meta: [
      { title: "Tes Kemampuan Numerik — FoovlCV AI" },
      {
        name: "description",
        content:
          "Simulasi tes kemampuan numerik 50 soal dalam 30 menit, lengkap dengan penilaian otomatis dan pembahasan.",
      },
      { property: "og:title", content: "Tes Kemampuan Numerik — FoovlCV AI" },
      { property: "og:description", content: "Kerjakan 50 soal numerik dengan timer seperti psikotes kerja sungguhan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <PsikotesRunner category="numerik" testName="Tes Kemampuan Numerik" />,
});
