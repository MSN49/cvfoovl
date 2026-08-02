import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { CheckCircle2, AlertTriangle, XCircle, Loader2, Sparkles } from "lucide-react";
import { runAtsCheck, runJobMatch } from "@/lib/ai.functions";
import { CvUploader } from "@/components/cv-uploader";
import { ScoreRing, ScoreBar } from "@/components/score";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/app/ats")({
  head: () => ({
    meta: [
      { title: "ATS Checker — FoovlCV AI" },
      { name: "description", content: "Unggah CV dan dapatkan skor ATS beserta saran perbaikan dari AI." },
      { property: "og:title", content: "ATS Checker — FoovlCV AI" },
      { property: "og:description", content: "Ukur seberapa ramah CV Anda terhadap sistem ATS." },
    ],
  }),
  component: AtsPage,
});

type AtsResult = {
  overall: number;
  detail: Record<string, number>;
  checks: { item: string; status: string; note: string }[];
  suggestions: string[];
};

const LABEL: Record<string, string> = {
  format: "Format & struktur",
  keywords: "Kata kunci",
  readability: "Keterbacaan",
  structure: "Struktur bagian",
  contact: "Informasi kontak",
  content: "Kualitas konten",
};

function AtsPage() {
  const ats = useServerFn(runAtsCheck);
  const match = useServerFn(runJobMatch);
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("cv.pdf");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<AtsResult | null>(null);

  const [jobTitle, setJobTitle] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [matchBusy, setMatchBusy] = useState(false);
  const [matchResult, setMatchResult] = useState<{
    score: number;
    matchedKeywords: string[];
    missingKeywords: string[];
    suggestions: string[];
  } | null>(null);

  const analyze = async (content: string, name: string) => {
    setBusy(true);
    setResult(null);
    try {
      setResult(await ats({ data: { text: content, fileName: name } }));
      toast.success("Analisis ATS selesai.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal menganalisis CV.");
    } finally {
      setBusy(false);
    }
  };

  const runMatch = async () => {
    if (!text.trim()) {
      toast.error("Unggah CV terlebih dahulu.");
      return;
    }
    setMatchBusy(true);
    try {
      setMatchResult(await match({ data: { text, jobTitle, jobDescription: jobDesc } }));
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal mencocokkan lowongan.");
    } finally {
      setMatchBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 animate-rise">
      <header>
        <h1 className="text-2xl font-extrabold">ATS Checker</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Unggah CV Anda (PDF/DOCX) dan dapatkan skor keterbacaan ATS lengkap dengan saran perbaikan.
        </p>
      </header>

      <div className="card-soft p-5">
        <CvUploader
          busy={busy}
          onText={(t, name) => {
            setText(t);
            setFileName(name);
            void analyze(t, name);
          }}
        />
      </div>

      {busy && (
        <div className="card-soft flex items-center justify-center gap-3 p-10 text-sm text-muted-foreground">
          <Loader2 className="size-5 animate-spin text-primary" /> AI sedang menganalisis CV Anda…
        </div>
      )}

      {result && (
        <div className="space-y-6">
          <div className="card-soft grid gap-6 p-6 md:grid-cols-[auto_minmax(0,1fr)] md:items-center">
            <div className="flex justify-center">
              <ScoreRing value={result.overall} />
            </div>
            <div className="space-y-3">
              {Object.entries(result.detail).map(([k, v]) => (
                <ScoreBar key={k} label={LABEL[k] ?? k} value={v} />
              ))}
            </div>
          </div>

          <div className="card-soft p-6">
            <h2 className="mb-4 font-semibold">Hasil pemeriksaan</h2>
            <ul className="space-y-3">
              {result.checks.map((c, i) => {
                const Icon = c.status === "pass" ? CheckCircle2 : c.status === "fail" ? XCircle : AlertTriangle;
                const color =
                  c.status === "pass" ? "text-success" : c.status === "fail" ? "text-destructive" : "text-warning";
                return (
                  <li key={i} className="flex gap-3">
                    <Icon className={`mt-0.5 size-4 shrink-0 ${color}`} />
                    <div>
                      <p className="text-sm font-medium">{c.item}</p>
                      <p className="text-xs text-muted-foreground">{c.note}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="card-soft p-6">
            <h2 className="mb-4 font-semibold">Saran perbaikan</h2>
            <ul className="space-y-2">
              {result.suggestions.map((s, i) => (
                <li key={i} className="flex gap-2 text-sm text-muted-foreground">
                  <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
                  {s}
                </li>
              ))}
            </ul>
          </div>

          <div className="card-soft space-y-4 p-6">
            <div>
              <h2 className="font-semibold">Job Matching</h2>
              <p className="text-sm text-muted-foreground">
                Bandingkan CV <strong>{fileName}</strong> dengan lowongan yang Anda incar.
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="jobTitle">Nama posisi</Label>
              <Input id="jobTitle" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="Digital Marketing Specialist" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="jobDesc">Job description</Label>
              <Textarea id="jobDesc" rows={6} value={jobDesc} onChange={(e) => setJobDesc(e.target.value)} placeholder="Tempel deskripsi lowongan di sini…" />
            </div>
            <Button onClick={runMatch} disabled={matchBusy}>
              {matchBusy && <Loader2 className="mr-2 size-4 animate-spin" />} Cocokkan sekarang
            </Button>

            {matchResult && (
              <div className="space-y-4 rounded-xl border p-4">
                <ScoreBar label="Kecocokan dengan lowongan" value={matchResult.score} />
                <div>
                  <p className="mb-2 text-sm font-medium">Kata kunci yang sudah ada</p>
                  <div className="flex flex-wrap gap-2">
                    {matchResult.matchedKeywords.map((k) => (
                      <Badge key={k} variant="secondary">{k}</Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-2 text-sm font-medium">Kata kunci yang belum ada</p>
                  <div className="flex flex-wrap gap-2">
                    {matchResult.missingKeywords.map((k) => (
                      <Badge key={k} variant="outline">{k}</Badge>
                    ))}
                  </div>
                </div>
                <ul className="space-y-2">
                  {matchResult.suggestions.map((s, i) => (
                    <li key={i} className="flex gap-2 text-sm text-muted-foreground">
                      <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
