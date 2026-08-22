import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ChevronLeft, Loader2, CheckCircle2, XCircle, CircleDashed } from "lucide-react";
import { psikotesGetResult, psikotesHistory } from "@/lib/psikotes.functions";
import { kepribadianGetResult, kepribadianHistory } from "@/lib/kepribadian.functions";
import type { KepribadianResult, KepribadianReviewItem } from "@/lib/kepribadian-types";
import { KepribadianResultCard } from "@/components/kepribadian-runner";
import type { AttemptResult, ReviewQuestion } from "@/lib/psikotes-types";
import { formatDuration, scoreCategory } from "@/lib/psikotes-types";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/app/psikotes-history")({
  head: () => ({
    meta: [
      { title: "Riwayat Latihan Psikotes — FoovlCV AI" },
      { name: "description", content: "Lihat kembali skor, jumlah benar, dan pembahasan setiap latihan psikotes Anda." },
      { property: "og:title", content: "Riwayat Latihan Psikotes — FoovlCV AI" },
      { property: "og:description", content: "Pantau perkembangan hasil latihan psikotes kerja Anda." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HistoryPage,
});

const LETTERS = ["A", "B", "C", "D"] as const;

function KepribadianHistory() {
  const list = useServerFn(kepribadianHistory);
  const getResult = useServerFn(kepribadianGetResult);
  const [openId, setOpenId] = useState<string | null>(null);

  const { data } = useQuery({
    queryKey: ["kepribadian-history"],
    queryFn: () => list() as Promise<KepribadianResult[]>,
  });

  const detail = useQuery({
    queryKey: ["kepribadian-result", openId],
    enabled: Boolean(openId),
    queryFn: () =>
      getResult({ data: { attemptId: openId! } }) as Promise<{
        result: KepribadianResult;
        review: KepribadianReviewItem[];
      }>,
  });

  if (!data || !data.length) return null;

  return (
    <section className="mt-8">
      <h2 className="mb-3 text-lg font-bold">Riwayat Tes Kepribadian Kerja</h2>
      <div className="space-y-3">
        {data.map((r) => (
          <div key={r.id} className="card-soft p-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{r.testName}</p>
                <p className="text-xs text-muted-foreground">
                  {new Date(r.finishedAt).toLocaleString("id-ID")} · {formatDuration(r.timeUsedSeconds)}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={() => setOpenId(r.id)}>
                Lihat Hasil
              </Button>
            </div>
            <div className="mt-3 grid gap-1 text-xs text-muted-foreground sm:grid-cols-2">
              <p>Kekuatan utama: {r.strengths.map((t) => t.label).join(", ")}</p>
              <p>Area pengembangan: {r.developments.map((t) => t.label).join(", ")}</p>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={Boolean(openId)} onOpenChange={(o) => !o && setOpenId(null)}>
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Hasil Tes Kepribadian Kerja</DialogTitle>
          </DialogHeader>
          {detail.isLoading || !detail.data ? (
            <div className="flex justify-center py-10">
              <Loader2 className="size-6 animate-spin text-primary" />
            </div>
          ) : (
            <KepribadianResultCard result={detail.data.result} review={detail.data.review} />
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

function HistoryPage() {
  const list = useServerFn(psikotesHistory);
  const getResult = useServerFn(psikotesGetResult);
  const [openId, setOpenId] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["psikotes-history"],
    queryFn: () => list() as Promise<AttemptResult[]>,
  });

  const detail = useQuery({
    queryKey: ["psikotes-result", openId],
    enabled: Boolean(openId),
    queryFn: () =>
      getResult({ data: { attemptId: openId! } }) as Promise<{ result: AttemptResult; review: ReviewQuestion[] }>,
  });

  return (
    <div className="mx-auto max-w-4xl animate-rise">
      <Link to="/app/psikotes" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> Latihan Psikotes
      </Link>
      <header className="mb-6">
        <h1 className="text-2xl font-extrabold">Riwayat Latihan Saya</h1>
        <p className="mt-1 text-sm text-muted-foreground">Seluruh percobaan latihan psikotes yang pernah Anda kerjakan.</p>
      </header>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="size-6 animate-spin text-primary" />
        </div>
      ) : data && data.length ? (
        <div className="space-y-3">
          {data.map((r) => (
            <div key={r.id} className="card-soft p-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{r.testName}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(r.finishedAt).toLocaleString("id-ID")} · {formatDuration(r.timeUsedSeconds)}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xl font-black tabular-nums">{r.score}</p>
                  <p className="text-xs text-muted-foreground">
                    {r.correctCount}/{r.totalQuestions} benar
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => setOpenId(r.id)}>
                  Lihat Hasil
                </Button>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                <span className="text-success">Benar: {r.correctCount}</span>
                <span className="text-destructive">Salah: {r.wrongCount}</span>
                <span>Kosong: {r.unansweredCount}</span>
              </div>
              <Progress value={r.score} className="mt-2 h-1.5" />
            </div>
          ))}
        </div>
      ) : (
        <div className="card-soft p-10 text-center text-sm text-muted-foreground">
          Belum ada riwayat latihan.{" "}
          <Link to="/app/psikotes-numerik" className="font-semibold text-primary">
            Mulai latihan sekarang
          </Link>
        </div>
      )}

      <Dialog open={Boolean(openId)} onOpenChange={(o) => !o && setOpenId(null)}>
        <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Hasil & Pembahasan</DialogTitle>
          </DialogHeader>
          {detail.isLoading || !detail.data ? (
            <div className="flex justify-center py-10">
              <Loader2 className="size-6 animate-spin text-primary" />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl bg-muted p-4 text-center">
                <p className="text-4xl font-black tabular-nums">
                  {detail.data.result.score}
                  <span className="text-xl text-muted-foreground">/100</span>
                </p>
                <p className="mt-1 font-bold">{scoreCategory(detail.data.result.score).label}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Benar {detail.data.result.correctCount} · Salah {detail.data.result.wrongCount} · Kosong{" "}
                  {detail.data.result.unansweredCount} · {formatDuration(detail.data.result.timeUsedSeconds)}
                </p>
              </div>
              <Accordion type="multiple">
                {detail.data.review.map((q, i) => (
                  <AccordionItem key={q.id} value={String(q.id)}>
                    <AccordionTrigger className="text-left">
                      <span className="flex min-w-0 items-center gap-2">
                        {q.status === "benar" ? (
                          <CheckCircle2 className="size-4 shrink-0 text-success" />
                        ) : q.status === "salah" ? (
                          <XCircle className="size-4 shrink-0 text-destructive" />
                        ) : (
                          <CircleDashed className="size-4 shrink-0 text-muted-foreground" />
                        )}
                        <span className="truncate text-sm">
                          Soal {i + 1} · {q.question}
                        </span>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="space-y-2 text-sm">
                      <ul className="space-y-1">
                        {LETTERS.map((l) => (
                          <li
                            key={l}
                            className={cn(
                              "rounded-md px-2 py-1",
                              l === q.correctAnswer
                                ? "bg-success/15 font-semibold text-success"
                                : l === q.userAnswer
                                  ? "bg-destructive/10 text-destructive"
                                  : "",
                            )}
                          >
                            {l}. {q.options[l]}
                          </li>
                        ))}
                      </ul>
                      <div className="rounded-lg bg-muted p-3">
                        <p className="mb-1 font-semibold">Pembahasan</p>
                        <p className="whitespace-pre-line text-muted-foreground">{q.explanation}</p>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <KepribadianHistory />
    </div>
  );
}
