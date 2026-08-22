import { Link, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  Clock,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  CircleDashed,
  LayoutGrid,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import {
  psikotesFinish,
  psikotesGetResult,
  psikotesGetSession,
  psikotesSaveAnswer,
  psikotesStart,
} from "@/lib/psikotes.functions";
import type { AttemptResult, AttemptState, Choice, ReviewQuestion } from "@/lib/psikotes-types";
import { formatClock, formatDuration, scoreCategory } from "@/lib/psikotes-types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";

const LETTERS: Choice[] = ["A", "B", "C", "D"];

export function PsikotesRunner({
  category,
  testName,
  durationMinutes = 50,
}: {
  category: string;
  testName: string;
  durationMinutes?: number;
}) {
  const getSession = useServerFn(psikotesGetSession);
  const start = useServerFn(psikotesStart);
  const finish = useServerFn(psikotesFinish);
  const getResult = useServerFn(psikotesGetResult);
  const queryClient = useQueryClient();

  const [attempt, setAttempt] = useState<AttemptState | null>(null);
  const [resultId, setResultId] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [phase, setPhase] = useState<"loading" | "intro" | "test" | "result">("loading");
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const { data: session, isLoading } = useQuery({
    queryKey: ["psikotes-session", category],
    queryFn: () => getSession({ data: { category } }),
    staleTime: 0,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (isLoading || !session) return;
    if (phaseRef.current !== "loading") return;
    if (session.active) {
      setAttempt(session.active as AttemptState);
      setPhase("test");
    } else if (session.expiredAttemptId) {
      setResultId(session.expiredAttemptId);
      setPhase("result");
      toast.warning("Waktu tes sebelumnya telah habis. Tes diselesaikan otomatis.");
    } else {
      setPhase("intro");
    }
  }, [session, isLoading]);

  const beginTest = async () => {
    setStarting(true);
    try {
      const state = (await start({ data: { category } })) as AttemptState;
      setAttempt(state);
      setResultId(null);
      setPhase("test");
    } catch {
      toast.error("Gagal memulai tes. Coba lagi.");
    } finally {
      setStarting(false);
    }
  };

  const completeTest = useCallback(
    async (attemptId: string, auto = false) => {
      try {
        await finish({ data: { attemptId } });
      } catch {
        /* server tetap menghitung saat hasil dibuka */
      }
      setAttempt(null);
      setResultId(attemptId);
      setPhase("result");
      queryClient.setQueryData(["psikotes-session", category], { active: null, expiredAttemptId: null });
      queryClient.invalidateQueries({ queryKey: ["psikotes-history"] });
      if (auto) toast.warning("Waktu habis. Tes diselesaikan otomatis.");
    },
    [finish, queryClient, category],
  );

  if (phase === "loading") {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-primary" />
      </div>
    );
  }

  if (phase === "intro")
    return <Instructions testName={testName} durationMinutes={durationMinutes} onStart={beginTest} loading={starting} />;

  if (phase === "test" && attempt)
    return <TestRunner attempt={attempt} testName={testName} onFinish={completeTest} />;

  if (phase === "result" && resultId)
    return (
      <ResultView
        attemptId={resultId}
        getResult={getResult}
        onRetry={beginTest}
        retrying={starting}
      />
    );

  return null;
}

function Instructions({
  testName,
  durationMinutes,
  onStart,
  loading,
}: {
  testName: string;
  durationMinutes: number;
  onStart: () => void;
  loading: boolean;
}) {
  const perQuestion = Math.round((durationMinutes * 60) / 50);
  return (
    <div className="mx-auto max-w-2xl animate-rise">
      <Link to="/app/psikotes" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ChevronLeft className="size-4" /> Kembali
      </Link>
      <div className="card-soft p-6">
        <h1 className="text-xl font-extrabold">Sebelum Memulai</h1>
        <p className="mt-1 text-sm text-muted-foreground">{testName}</p>
        <ul className="mt-5 space-y-2 text-sm">
          {[
            "Jumlah soal: 50 soal",
            `Waktu pengerjaan: ${durationMinutes} menit`,
            `Rata-rata waktu: sekitar ${perQuestion} detik per soal`,
            "Setiap soal memiliki 4 pilihan jawaban",
            "Pilih jawaban yang menurut Anda paling benar",
            "Anda dapat berpindah ke soal berikutnya atau sebelumnya",
            "Jawaban dapat diubah selama waktu belum habis",
            "Setelah waktu habis, sistem otomatis mengakhiri tes",
            "Hasil dan pembahasan dapat dilihat setelah tes selesai",
          ].map((t) => (
            <li key={t} className="flex gap-2">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
              <span>{t}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex gap-3 rounded-lg border border-warning/40 bg-warning/10 p-4 text-sm">
          <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
          <p>
            Pastikan Anda berada di tempat yang nyaman sebelum memulai. Timer akan berjalan setelah tombol mulai
            ditekan dan tidak dapat dihentikan.
          </p>
        </div>

        <Button size="lg" className="mt-6 w-full" onClick={onStart} disabled={loading}>
          {loading ? <Loader2 className="mr-2 size-4 animate-spin" /> : null} Mulai Tes
        </Button>
      </div>
    </div>
  );
}

function TestRunner({
  attempt,
  testName,
  onFinish,
}: {
  attempt: AttemptState;
  testName: string;
  onFinish: (attemptId: string, auto?: boolean) => void;
}) {
  const saveAnswer = useServerFn(psikotesSaveAnswer);
  const [answers, setAnswers] = useState<Record<string, Choice>>(attempt.answers ?? {});
  const [index, setIndex] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const [remaining, setRemaining] = useState(() =>
    Math.max(0, Math.round((new Date(attempt.expiresAt).getTime() - Date.now()) / 1000)),
  );
  const warned5 = useRef(false);
  const warned1 = useRef(false);
  const finished = useRef(false);

  useEffect(() => {
    const tick = () => {
      const left = Math.max(0, Math.round((new Date(attempt.expiresAt).getTime() - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 300 && left > 60 && !warned5.current) {
        warned5.current = true;
        toast.warning("⚠️ Waktu tersisa kurang dari 5 menit. Segera periksa kembali jawaban Anda.");
      }
      if (left <= 60 && left > 0 && !warned1.current) {
        warned1.current = true;
        warned5.current = true;
        toast.error("🚨 Waktu hampir habis. Segera selesaikan tes Anda.");
      }
      if (left <= 0 && !finished.current) {
        finished.current = true;
        onFinish(attempt.id, true);
      }
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [attempt.expiresAt, attempt.id, onFinish]);

  const questions = attempt.questions;
  const current = questions[index]!;
  const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);

  const choose = (choice: Choice) => {
    setAnswers((prev) => ({ ...prev, [String(current.id)]: choice }));
    saveAnswer({ data: { attemptId: attempt.id, questionId: current.id, choice } }).catch(() => {
      toast.error("Jawaban gagal disimpan ke server. Periksa koneksi Anda.");
    });
  };

  const danger = remaining <= 300;

  const numberGrid = (
    <div className="grid grid-cols-8 gap-2 sm:grid-cols-10">
      {questions.map((q, i) => {
        const answered = Boolean(answers[String(q.id)]);
        return (
          <button
            key={q.id}
            type="button"
            onClick={() => {
              setIndex(i);
              setNavOpen(false);
            }}
            className={cn(
              "flex h-9 items-center justify-center rounded-md border text-sm font-semibold transition-colors",
              i === index
                ? "border-primary bg-primary text-primary-foreground"
                : answered
                  ? "border-success/40 bg-success/15 text-success"
                  : "border-border bg-muted text-muted-foreground hover:bg-accent",
            )}
          >
            {i + 1}
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="mx-auto max-w-5xl animate-rise pb-24 lg:pb-0">
      <header className="sticky top-14 z-20 -mx-4 mb-4 border-b bg-background/95 px-4 py-3 backdrop-blur lg:static lg:mx-0 lg:rounded-xl lg:border lg:px-5">
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/app/psikotes"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
          >
            <ChevronLeft className="size-4" /> Dashboard
          </Link>
          <div className="min-w-0">
            <p className="truncate text-sm font-bold">{testName}</p>
            <p className="text-xs text-muted-foreground">
              Soal {index + 1} dari {questions.length} · {answeredCount} terjawab
            </p>
          </div>
          <div
            className={cn(
              "ml-auto flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-bold tabular-nums",
              danger ? "animate-pulse bg-destructive/15 text-destructive" : "bg-primary-soft text-primary",
            )}
          >
            <Clock className="size-4" />
            {formatClock(remaining)}
          </div>
        </div>
        <Progress value={((index + 1) / questions.length) * 100} className="mt-3 h-1.5" />
      </header>

      {danger ? (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          <AlertTriangle className="size-4 shrink-0" />
          {remaining <= 60
            ? "🚨 Waktu hampir habis. Segera selesaikan tes Anda."
            : "⚠️ Waktu tersisa kurang dari 5 menit. Segera periksa kembali jawaban Anda."}
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
        <section className="card-soft p-5">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">Soal Nomor {index + 1}</Badge>
            <span className="text-xs text-muted-foreground">{current.type}</span>
          </div>
          <p className="mt-4 whitespace-pre-line text-base font-medium leading-relaxed">{current.question}</p>

          <div className="mt-5 space-y-2.5">
            {LETTERS.map((letter) => {
              const selected = answers[String(current.id)] === letter;
              return (
                <button
                  key={letter}
                  type="button"
                  onClick={() => choose(letter)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl border p-3.5 text-left text-sm transition-all",
                    selected
                      ? "border-primary bg-primary-soft ring-1 ring-primary"
                      : "border-border hover:border-primary/40 hover:bg-accent",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold",
                      selected ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                    )}
                  >
                    {letter}
                  </span>
                  <span className="min-w-0">{current.options[letter]}</span>
                  {selected ? <CheckCircle2 className="ml-auto size-4 shrink-0 text-primary" /> : null}
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0}>
              <ArrowLeft className="mr-1.5 size-4" /> Sebelumnya
            </Button>
            <Button
              onClick={() => setIndex((i) => Math.min(questions.length - 1, i + 1))}
              disabled={index === questions.length - 1}
            >
              Selanjutnya <ArrowRight className="ml-1.5 size-4" />
            </Button>
            <div className="ml-auto flex gap-2">
              <Sheet open={navOpen} onOpenChange={setNavOpen}>
                <SheetTrigger asChild>
                  <Button variant="outline" className="lg:hidden">
                    <LayoutGrid className="mr-1.5 size-4" /> Nomor
                  </Button>
                </SheetTrigger>
                <SheetContent side="bottom" className="max-h-[70vh] overflow-y-auto p-4">
                  <SheetTitle className="mb-3">Navigasi Soal</SheetTitle>
                  {numberGrid}
                </SheetContent>
              </Sheet>
              <Button variant="secondary" onClick={() => setConfirmOpen(true)}>
                Selesaikan Tes
              </Button>
            </div>
          </div>
        </section>

        <aside className="hidden lg:block">
          <div className="card-soft sticky top-24 p-4">
            <p className="mb-3 text-sm font-bold">Navigasi Soal</p>
            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, i) => {
                const answered = Boolean(answers[String(q.id)]);
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setIndex(i)}
                    className={cn(
                      "flex h-9 items-center justify-center rounded-md border text-sm font-semibold transition-colors",
                      i === index
                        ? "border-primary bg-primary text-primary-foreground"
                        : answered
                          ? "border-success/40 bg-success/15 text-success"
                          : "border-border bg-muted text-muted-foreground hover:bg-accent",
                    )}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 space-y-1.5 text-xs text-muted-foreground">
              <p><span className="mr-2 inline-block size-3 rounded bg-success/40 align-middle" /> Sudah dijawab</p>
              <p><span className="mr-2 inline-block size-3 rounded bg-muted align-middle" /> Belum dijawab</p>
              <p><span className="mr-2 inline-block size-3 rounded bg-primary align-middle" /> Soal aktif</p>
            </div>
          </div>
        </aside>
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Apakah Anda yakin ingin mengakhiri tes?</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-1 text-sm">
                <p>Soal terjawab: {answeredCount}</p>
                <p>Soal belum dijawab: {questions.length - answeredCount}</p>
                <p>Waktu tersisa: {formatDuration(remaining)}</p>
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Kembali Mengerjakan</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                finished.current = true;
                onFinish(attempt.id);
              }}
            >
              Ya, Selesaikan Tes
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function ResultView({
  attemptId,
  getResult,
  onRetry,
  retrying,
}: {
  attemptId: string;
  getResult: (opts: { data: { attemptId: string } }) => Promise<unknown>;
  onRetry: () => void;
  retrying: boolean;
}) {
  const navigate = useNavigate();
  const [showReview, setShowReview] = useState(false);
  const [filter, setFilter] = useState<"semua" | "benar" | "salah" | "kosong">("semua");

  const { data, isLoading } = useQuery({
    queryKey: ["psikotes-result", attemptId],
    queryFn: () => getResult({ data: { attemptId } }) as Promise<{ result: AttemptResult; review: ReviewQuestion[] }>,
  });

  if (isLoading || !data) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-primary" />
      </div>
    );
  }

  const { result, review } = data;
  const cat = scoreCategory(result.score, result.category);

  return (
    <div className="mx-auto max-w-3xl animate-rise">
      <h1 className="text-2xl font-extrabold">Hasil Latihan Anda</h1>
      <p className="mt-1 text-sm text-muted-foreground">{result.testName}</p>

      <div className="card-soft mt-4 p-6 text-center">
        <p className="text-5xl font-black tabular-nums">
          {result.score}
          <span className="text-2xl text-muted-foreground">/100</span>
        </p>
        <p className="mt-2 text-lg font-bold">{cat.label}</p>
        <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">{cat.description}</p>
        <Progress value={result.score} className="mt-5 h-2.5" />

        <div className="mt-6 grid grid-cols-2 gap-3 text-left sm:grid-cols-4">
          <Stat label="Jawaban Benar" value={`${result.correctCount} Soal`} tone="text-success" />
          <Stat label="Jawaban Salah" value={`${result.wrongCount} Soal`} tone="text-destructive" />
          <Stat label="Tidak Dijawab" value={`${result.unansweredCount} Soal`} tone="text-muted-foreground" />
          <Stat label="Waktu Digunakan" value={formatDuration(result.timeUsedSeconds)} tone="text-primary" />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <Button onClick={() => setShowReview((v) => !v)}>{showReview ? "Sembunyikan Pembahasan" : "Lihat Pembahasan"}</Button>
        <Button variant="outline" onClick={onRetry} disabled={retrying}>
          {retrying ? <Loader2 className="mr-2 size-4 animate-spin" /> : <RotateCcw className="mr-2 size-4" />} Ulangi Latihan
        </Button>
        <Button variant="ghost" onClick={() => navigate({ to: "/app/psikotes" })}>
          Kembali ke Dashboard
        </Button>
        <Button variant="ghost" onClick={() => navigate({ to: "/app/psikotes-history" })}>
          Riwayat Latihan
        </Button>
      </div>

      {showReview ? (
        <div className="card-soft mt-4 p-4">
          <h2 className="mb-2 text-lg font-bold">Pembahasan</h2>
          <div className="mb-3 flex flex-wrap gap-2">
            {(
              [
                ["semua", `Semua (${review.length})`],
                ["benar", `Jawaban Benar (${review.filter((r) => r.status === "benar").length})`],
                ["salah", `Jawaban Salah (${review.filter((r) => r.status === "salah").length})`],
                ["kosong", `Tidak Dijawab (${review.filter((r) => r.status === "kosong").length})`],
              ] as const
            ).map(([key, label]) => (
              <Button
                key={key}
                size="sm"
                variant={filter === key ? "default" : "outline"}
                onClick={() => setFilter(key)}
              >
                {label}
              </Button>
            ))}
          </div>
          <Accordion type="multiple" className="w-full">
            {review
              .map((q, i) => ({ q, i }))
              .filter(({ q }) => filter === "semua" || q.status === filter)
              .map(({ q, i }) => (
              <AccordionItem key={q.id} value={String(q.id)}>
                <AccordionTrigger className="text-left">
                  <span className="flex min-w-0 items-center gap-2">
                    <StatusIcon status={q.status} />
                    <span className="truncate text-sm">
                      Soal {i + 1} · {q.question}
                    </span>
                  </span>
                </AccordionTrigger>

                <AccordionContent className="space-y-3 text-sm">
                  <p className="whitespace-pre-line font-medium">{q.question}</p>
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
                  <p>
                    Jawaban Anda:{" "}
                    <b>{q.userAnswer ? `${q.userAnswer}. ${q.options[q.userAnswer]}` : "Tidak dijawab"}</b>
                  </p>
                  <p>
                    Jawaban Benar: <b>{q.correctAnswer}. {q.options[q.correctAnswer]}</b>
                  </p>
                  <p className="flex items-center gap-1.5">
                    Status: <StatusIcon status={q.status} />
                    <span className="capitalize">{q.status === "kosong" ? "Tidak Dijawab" : q.status}</span>
                  </p>
                  <div className="rounded-lg bg-muted p-3">
                    <p className="mb-1 font-semibold">Pembahasan</p>
                    <p className="whitespace-pre-line text-muted-foreground">{q.explanation}</p>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      ) : null}
    </div>
  );
}

function StatusIcon({ status }: { status: ReviewQuestion["status"] }) {
  if (status === "benar") return <CheckCircle2 className="size-4 shrink-0 text-success" />;
  if (status === "salah") return <XCircle className="size-4 shrink-0 text-destructive" />;
  return <CircleDashed className="size-4 shrink-0 text-muted-foreground" />;
}

function Stat({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className="rounded-lg bg-muted p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className={cn("mt-0.5 text-sm font-bold", tone)}>{value}</p>
    </div>
  );
}
