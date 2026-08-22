import { createFileRoute } from "@tanstack/react-router";
import { KepribadianRunner } from "@/components/kepribadian-runner";

export const Route = createFileRoute("/_authenticated/app/psikotes-kepribadian")({
  head: () => ({
    meta: [
      { title: "Tes Kepribadian Kerja — FoovlCV AI" },
      {
        name: "description",
        content:
          "Simulasi tes kepribadian kerja: 50 pernyataan dalam 30 menit dengan profil kecenderungan 10 aspek dan tips pengembangan.",
      },
      { property: "og:title", content: "Tes Kepribadian Kerja — FoovlCV AI" },
      {
        property: "og:description",
        content: "Pahami kecenderungan sikap kerja Anda melalui latihan tes kepribadian kerja.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <KepribadianRunner />,
});
