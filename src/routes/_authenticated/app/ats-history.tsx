import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ScoreBar } from "@/components/score";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export const Route = createFileRoute("/_authenticated/app/ats-history")({
  head: () => ({
    meta: [
      { title: "Riwayat Analisis — FoovlCV AI" },
      { name: "description", content: "Lihat kembali skor ATS, screening, dan job matching Anda sebelumnya." },
      { property: "og:title", content: "Riwayat Analisis — FoovlCV AI" },
      { property: "og:description", content: "Pantau perkembangan skor CV Anda dari waktu ke waktu." },
    ],
  }),
  component: AtsHistoryPage,
});

function AtsHistoryPage() {
  const { data } = useQuery({
    queryKey: ["analysis-history"],
    queryFn: async () => {
      const [ats, screening, matches] = await Promise.all([
        supabase.from("ats_reports").select("*").order("created_at", { ascending: false }),
        supabase.from("screening_reports").select("*").order("created_at", { ascending: false }),
        supabase.from("job_matches").select("*").order("created_at", { ascending: false }),
      ]);
      return { ats: ats.data ?? [], screening: screening.data ?? [], matches: matches.data ?? [] };
    },
  });

  const date = (v: string) => new Date(v).toLocaleString("id-ID");

  return (
    <div className="mx-auto max-w-4xl animate-rise">
      <header className="mb-6">
        <h1 className="text-2xl font-extrabold">Riwayat Analisis</h1>
        <p className="mt-1 text-sm text-muted-foreground">Rekam jejak seluruh analisis AI pada CV Anda.</p>
      </header>

      <Tabs defaultValue="ats">
        <TabsList>
          <TabsTrigger value="ats">ATS</TabsTrigger>
          <TabsTrigger value="screening">Screening</TabsTrigger>
          <TabsTrigger value="match">Job Match</TabsTrigger>
        </TabsList>

        <TabsContent value="ats" className="mt-4 space-y-3">
          {data?.ats.length ? (
            data.ats.map((r) => (
              <div key={r.id} className="card-soft p-4">
                <div className="flex items-center justify-between">
                  <p className="truncate font-medium">{r.file_name || "CV"}</p>
                  <span className="text-xs text-muted-foreground">{date(r.created_at)}</span>
                </div>
                <div className="mt-3">
                  <ScoreBar label="Skor ATS" value={r.overall_score} />
                </div>
              </div>
            ))
          ) : (
            <Empty />
          )}
        </TabsContent>

        <TabsContent value="screening" className="mt-4 space-y-3">
          {data?.screening.length ? (
            data.screening.map((r) => (
              <div key={r.id} className="card-soft p-4">
                <div className="flex items-center justify-between">
                  <p className="truncate font-medium">{r.target_role || r.file_name || "CV"}</p>
                  <span className="text-xs text-muted-foreground">{date(r.created_at)}</span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{r.hr_summary}</p>
                <div className="mt-3">
                  <ScoreBar label={`Skor HRD · peluang ${r.interview_chance}`} value={r.overall_score} />
                </div>
              </div>
            ))
          ) : (
            <Empty />
          )}
        </TabsContent>

        <TabsContent value="match" className="mt-4 space-y-3">
          {data?.matches.length ? (
            data.matches.map((r) => (
              <div key={r.id} className="card-soft p-4">
                <div className="flex items-center justify-between">
                  <p className="truncate font-medium">{r.job_title || "Lowongan"}</p>
                  <span className="text-xs text-muted-foreground">{date(r.created_at)}</span>
                </div>
                <div className="mt-3">
                  <ScoreBar label="Kecocokan" value={r.score} />
                </div>
              </div>
            ))
          ) : (
            <Empty />
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Empty() {
  return <p className="card-soft p-8 text-center text-sm text-muted-foreground">Belum ada data.</p>;
}
