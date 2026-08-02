import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Loader2, ThumbsUp, ThumbsDown, Sparkles } from "lucide-react";
import { runScreening } from "@/lib/ai.functions";
import { CvUploader } from "@/components/cv-uploader";
import { ScoreRing } from "@/components/score";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/app/screening")({
  head: () => ({
    meta: [
      { title: "CV Screening AI — FoovlCV AI" },
      { name: "description", content: "Simulasi penilaian HRD terhadap CV Anda dengan AI recruiter." },
      { property: "og:title", content: "CV Screening AI — FoovlCV AI" },
      { property: "og:description", content: "Ketahui bagaimana rekruter menilai CV Anda sebelum melamar." },
    ],
  }),
  component: ScreeningPage,
});

type Result = {
  overall: number;
  interviewChance: string;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
};

function ScreeningPage() {
  const screen = useServerFn(runScreening);
  const [role, setRole] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const analyze = async (text: string, fileName: string) => {
    setBusy(true);
    setResult(null);
    try {
      setResult(await screen({ data: { text, fileName, targetRole: role } }));
      toast.success("Screening selesai.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal melakukan screening.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8 animate-rise">
      <header>
        <h1 className="text-2xl font-extrabold">CV Screening AI</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          AI berperan sebagai HRD dan menilai CV Anda layaknya proses seleksi sungguhan.
        </p>
      </header>

      <div className="card-soft space-y-4 p-5">
        <div className="space-y-2">
          <Label htmlFor="role">Posisi yang dilamar (opsional)</Label>
          <Input id="role" value={role} onChange={(e) => setRole(e.target.value)} placeholder="Data Analyst" />
        </div>
        <CvUploader busy={busy} onText={(t, name) => void analyze(t, name)} />
      </div>

      {busy && (
        <div className="card-soft flex items-center justify-center gap-3 p-10 text-sm text-muted-foreground">
          <Loader2 className="size-5 animate-spin text-primary" /> AI recruiter sedang membaca CV Anda…
        </div>
      )}

      {result && (
        <div className="space-y-6">
          <div className="card-soft grid gap-6 p-6 md:grid-cols-[auto_minmax(0,1fr)] md:items-center">
            <div className="flex justify-center">
              <ScoreRing value={result.overall} label="Skor HRD" />
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground">Peluang dipanggil interview</p>
                <Badge className="mt-1 text-sm">{result.interviewChance}</Badge>
              </div>
              <p className="text-sm text-muted-foreground">{result.summary}</p>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="card-soft p-6">
              <h2 className="mb-3 flex items-center gap-2 font-semibold">
                <ThumbsUp className="size-4 text-success" /> Kelebihan
              </h2>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {result.strengths.map((s, i) => (
                  <li key={i}>• {s}</li>
                ))}
              </ul>
            </div>
            <div className="card-soft p-6">
              <h2 className="mb-3 flex items-center gap-2 font-semibold">
                <ThumbsDown className="size-4 text-destructive" /> Kekurangan
              </h2>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {result.weaknesses.map((s, i) => (
                  <li key={i}>• {s}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="card-soft p-6">
            <h2 className="mb-3 font-semibold">Rekomendasi perbaikan</h2>
            <ul className="space-y-2">
              {result.suggestions.map((s, i) => (
                <li key={i} className="flex gap-2 text-sm text-muted-foreground">
                  <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
                  {s}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
