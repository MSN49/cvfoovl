import { createFileRoute } from "@tanstack/react-router";
import { PsikotesRunner } from "@/components/psikotes-runner";

export const Route = createFileRoute("/_authenticated/app/psikotes-verbal")({
  head: () => ({
    meta: [
      { title: "Tes Kemampuan Verbal — FoovlCV AI" },
      {
        name: "description",
        content:
          "Simulasi tes kemampuan verbal: 50 soal sinonim, antonim, analogi, melengkapi kalimat, dan pemahaman bacaan dalam 30 menit.",
      },
      { property: "og:title", content: "Tes Kemampuan Verbal — FoovlCV AI" },
      {
        property: "og:description",
        content: "Latih kosakata, analogi, dan pemahaman bacaan seperti psikotes kerja sungguhan.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => <PsikotesRunner category="verbal" testName="Tes Kemampuan Verbal" durationMinutes={30} />,
});
