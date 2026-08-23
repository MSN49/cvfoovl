import { createFileRoute } from "@tanstack/react-router";
import { PsikotesRunner } from "@/components/psikotes-runner";

export const Route = createFileRoute("/_authenticated/app/psikotes-logika")({
  head: () => ({
    meta: [
      { title: "Tes Logika dan Penalaran — FoovlCV AI" },
      {
        name: "description",
        content:
          "Simulasi psikotes logika dan penalaran: 50 soal silogisme, analogi, urutan, dan analisis data dalam 30 menit dengan pembahasan lengkap.",
      },
      { property: "og:title", content: "Tes Logika dan Penalaran — FoovlCV AI" },
      {
        property: "og:description",
        content: "Latih kemampuan berpikir logis dan menarik kesimpulan seperti psikotes kerja sungguhan.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <PsikotesRunner category="logika" testName="Tes Logika dan Penalaran" />,
});
