import { Link } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  Clock,
  LayoutGrid,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import {
  kepribadianFinish,
  kepribadianGetResult,
  kepribadianGetSession,
  kepribadianSaveAnswer,
  kepribadianStart,
} from "@/lib/kepribadian.functions";
import type {
  KepribadianResult,
  KepribadianReviewItem,
  KepribadianSession,
  Likert,
} from "@/lib/kepribadian-types";
import { LIKERT, LIKERT_LABEL, formatClock, formatDuration, interpretScore } from "@/lib/kepribadian-types";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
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

const TEST_NAME = "Tes Kepribadian Kerja";
const DISCLAIMER =
  "Hasil ini merupakan simulasi latihan dan bukan hasil asesmen psikologis profesional.";

export function KepribadianRunner() {
  const getSession = useServerFn(kepribadianGetSession);
  const start = useServerFn(kepribadianStart);
  const finish = useServerFn(kepribadianFinish);
  const queryClient = useQueryClient();

  const [attempt, setAttempt] = useState<KepribadianSession | null>(null);
  const [resultId, setResultId] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [phase, setPhase] = useState<"loading" | "intro" | "test" | "result">("loading");
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  const { data: session, isLoading } = useQuery({
    queryKey: ["kepribadian-session"],
    queryFn: () => getSession(),
    staleTime: 0,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (isLoading || !session) return;
    if (phaseRef.current !== "loading") return;
    if (session.active) {
      setAttempt(session.active as KepribadianSession);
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
      const state = (await start()) as KepribadianSession;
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
        /* hasil tetap dihitung saat dibuka */
      }
      setAttempt(null);
      setResultId(attemptId);
      setPhase("result");
      queryClient.setQueryData(["kepribadian-session"], { active: null, expiredAttemptId: null });
      queryClient.invalidateQueries({ queryKey: ["kepribadian-history"] });
      if (auto) toast.warning("Waktu habis. Tes diselesaikan otomatis.");
    },
    [finish, queryClient],
  );

  if (phase === "loading")
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-primary" />
      </div>
    );

  if (phase === "intro") return <Instructions onStart={beginTest} loading={starting} />;
  if (phase === "test" && attempt) return <TestRunner attempt={attempt} onFinish={completeTest} />;
  if (phase === "result" && resultId)
    return <ResultView attemptId={resultId} onRetry={beginTest} retrying={starting} />;
  return null;
}

function Instructions({ onStart, loading }: { onStart: () => void; loading: boolean }) {
  return (
    <div className="mx-auto max-w-2xl animate-rise">
      <Link
        to="/app/psikotes"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-4" /> Kembali
      </Link>
      <div className="card-soft p-6">
        <h1 className="text-xl font-extrabold">{TEST_NAME}</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Latihan tes kepribadian untuk memahami karakteristik dan sikap kerja yang sering dinilai dalam proses
          seleksi kerja.
        </p>
        <ul className="mt-5 space-y-2 text-sm">
          {[
            "Total: 50 pernyataan",
            "Durasi: 30 menit",
            "Setiap pernyataan memiliki 5 pilihan jawaban",
            "Pilih jawaban yang paling menggambarkan diri Anda",
            "Tidak ada jawaban mutlak benar atau salah",
            "Jangan mencoba memberikan jawaban yang terlihat sempurna",
            "Jawab secara konsisten dan realistis",
            "Anda dapat berpindah antarsoal dan mengubah jawaban sebelum tes selesai",
            "Waktu berjalan setelah tombol Mulai Tes ditekan",
            "Jika waktu habis, sistem otomatis menyelesaikan tes",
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
            Jawablah berdasarkan kecenderungan perilaku Anda dalam situasi kerja. Fokuslah pada kejujuran dan
            konsistensi.
          </p>
        </div>

        <Button size="lg" className="mt-6 w-full" onClick={onStart} disabled={loading}>
          {loading ? <Loader2 className="mr-2 size-4 animate-spin" /> : null} Mulai Tes
        </Button>
        <p className="mt-3 text-center text-xs text-muted-foreground">{DISCLAIMER}</p>
      </div>
    </div>
  );
}

function TestRunner({
  attempt,
  onFinish,
}: {
  attempt: KepribadianSession;
  onFinish: (attemptId: string, auto?: boolean) => void;
}) {
  const saveAnswer = useServerFn(kepribadianSaveAnswer);
  const storageKey = `kepribadian-answers-${attempt.id}`;
  const [answers, setAnswers] = useState<Record<string, Likert>>(attempt.answers ?? {});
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
    try {
      const cached = localStorage.getItem(storageKey);
      if (cached) setAnswers((prev) => ({ ...(JSON.parse(cached) as Record<string, Likert>), ...prev }));
    } catch {
      /* abaikan */
    }
  }, [storageKey]);

  useEffect(() => {
    const tick = () => {
      const left = Math.max(0, Math.round((new Date(attempt.expiresAt).getTime() - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 300 && left > 60 && !warned5.current) {
        warned5.current = true;
        toast.warning("⚠️ Waktu tersisa kurang dari 5 menit.");
      }
      if (left <= 60 && left > 0 && !warned1.current) {
        warned1.current = true;
        warned5.current = true;
        toast.error("🚨 Waktu hampir habis!");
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

  const choose = (choice: Likert) => {
    setAnswers((prev) => {
      const next = { ...prev, [String(current.id)]: choice };
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        /* abaikan */
      }
      return next;
    });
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
            <p className="truncate text-sm font-bold">{TEST_NAME}</p>
            <p className="text-xs text-muted-foreground">
              Soal {index + 1} dari {questions.length} · Terjawab {answeredCount} dari {questions.length}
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
        <Progress value={(answeredCount / questions.length) * 100} className="mt-3 h-1.5" />
      </header>

      {danger ? (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
          <AlertTriangle className="size-4 shrink-0" />
          {remaining <= 60 ? "🚨 Waktu hampir habis!" : "⚠️ Waktu tersisa kurang dari 5 menit."}
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1fr_260px]">
        <section className="card-soft p-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">Pernyataan Nomor {index + 1}</Badge>
            <span className="text-xs text-muted-foreground">{current.traitLabel}</span>
          </div>
          <p className="mt-4 text-base font-medium leading-relaxed">{current.statement}</p>

          <div className="mt-5 space-y-2.5">
            {LIKERT.map(({ key, label }) => {
              const selected = answers[String(current.id)] === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => choose(key)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-xl border p-4 text-left text-sm transition-all",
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
                    {key}
                  </span>
                  <span className="min-w-0">{label}</span>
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
                  <SheetTitle className="mb-3">Navigasi Pernyataan</SheetTitle>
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
            <p className="mb-3 text-sm font-bold">Navigasi Pernyataan</p>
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
            <AlertDialogTitle>Apakah Anda yakin ingin menyelesaikan tes?</AlertDialogTitle>
            <AlertDialogDescription asChild>
              <div className="space-y-1 text-sm">
                <p>Total pernyataan: {questions.length}</p>
                <p>Sudah dijawab: {answeredCount}</p>
                <p>Belum dijawab: {questions.length - answeredCount}</p>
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

export function ProfileChart({ traits }: { traits: { key: string; label: string; score: number }[] }) {
  return (
    <div className="space-y-3">
      {traits.map((t) => {
        const info = interpretScore(t.score);
        return (
          <div key={t.key}>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-medium">{t.label}</span>
              <span className="ml-auto font-bold tabular-nums">{t.score}%</span>
            </div>
            <Progress
              value={t.score}
              className={cn(
                "mt-1.5 h-2",
                info.tone === "success"
                  ? "[&>div]:bg-success"
                  : info.tone === "warning"
                    ? "[&>div]:bg-warning"
                    : "[&>div]:bg-destructive",
              )}
            />
            <p className="mt-1 text-xs text-muted-foreground">{info.label}</p>
          </div>
        );
      })}
    </div>
  );
}

export function KepribadianResultCard({
  result,
  review,
  onRetry,
  retrying,
}: {
  result: KepribadianResult;
  review: KepribadianReviewItem[];
  onRetry?: () => void;
  retrying?: boolean;
}) {
  const [showReview, setShowReview] = useState(false);
  const [filter, setFilter] = useState<string>("semua");
  const traitFilters = useMemo(
    () => [{ key: "semua", label: "Semua" }, ...result.traits.map((t) => ({ key: t.key, label: t.label }))],
    [result.traits],
  );
  const filtered = filter === "semua" ? review : review.filter((r) => r.trait === filter);

  return (
    <div className="space-y-4">
      <section className="card-soft p-6">
        <h2 className="text-lg font-extrabold">Hasil Tes Kepribadian Kerja</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Profil kecenderungan Anda · {formatDuration(result.timeUsedSeconds)} · Terjawab {result.answeredCount}/
          {result.totalQuestions}
        </p>
        <div className="mt-5">
          <ProfileChart traits={result.traits} />
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2">
        <section className="card-soft p-5">
          <h3 className="text-sm font-bold">Kekuatan Utama Anda</h3>
          <ol className="mt-2 space-y-1 text-sm">
            {result.strengths.map((t, i) => (
              <li key={t.key}>
                {i + 1}. {t.label} <span className="text-muted-foreground">({t.score}%)</span>
              </li>
            ))}
          </ol>
        </section>
        <section className="card-soft p-5">
          <h3 className="text-sm font-bold">Area yang Dapat Dikembangkan</h3>
          <ol className="mt-2 space-y-1 text-sm">
            {result.developments.map((t, i) => (
              <li key={t.key}>
                {i + 1}. {t.label} <span className="text-muted-foreground">({t.score}%)</span>
              </li>
            ))}
          </ol>
        </section>
      </div>

      <section className="card-soft p-5">
        <h3 className="text-sm font-bold">Ringkasan Profil</h3>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{result.summary}</p>
        <p className="mt-3 rounded-lg bg-muted p-3 text-xs text-muted-foreground">{DISCLAIMER}</p>
      </section>

      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={() => setShowReview((v) => !v)}>
          {showReview ? "Sembunyikan Pembahasan" : "Lihat Pembahasan"}
        </Button>
        {onRetry ? (
          <Button onClick={onRetry} disabled={retrying}>
            {retrying ? <Loader2 className="mr-2 size-4 animate-spin" /> : <RotateCcw className="mr-2 size-4" />} Ulangi
            Tes
          </Button>
        ) : null}
        <Button asChild variant="ghost">
          <Link to="/app">Kembali ke Dashboard</Link>
        </Button>
      </div>

      {showReview ? (
        <section className="card-soft p-5">
          <div className="mb-3 flex flex-wrap gap-2">
            {traitFilters.map((f) => (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  filter === f.key
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-muted-foreground hover:bg-accent",
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
          <Accordion type="multiple">
            {filtered.map((q) => (
              <AccordionItem key={q.id} value={String(q.id)}>
                <AccordionTrigger className="text-left">
                  <span className="truncate text-sm">
                    {q.id}. {q.statement}
                  </span>
                </AccordionTrigger>
                <AccordionContent className="space-y-2 text-sm">
                  <p>
                    <span className="font-semibold">Jawaban Anda: </span>
                    {q.userAnswer ? `${q.userAnswer}. ${LIKERT_LABEL[q.userAnswer]}` : "Tidak dijawab"}
                  </p>
                  <p>
                    <span className="font-semibold">Karakter yang diukur: </span>
                    {q.traitLabel}
                    {q.isReverse ? " (penilaian terbalik)" : ""}
                  </p>
                  <div className="rounded-lg bg-muted p-3">
                    <p className="font-semibold">Interpretasi</p>
                    <p className="mt-1 text-muted-foreground">{q.interpretation}</p>
                    <p className="mt-2 text-muted-foreground">{q.explanation}</p>
                  </div>
                  <div className="rounded-lg border border-success/30 bg-success/10 p-3">
                    <p className="font-semibold text-success">Tips Pengembangan</p>
                    <p className="mt-1 text-muted-foreground">{q.tip}</p>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      ) : null}
    </div>
  );
}

function ResultView({
  attemptId,
  onRetry,
  retrying,
}: {
  attemptId: string;
  onRetry: () => void;
  retrying: boolean;
}) {
  const getResult = useServerFn(kepribadianGetResult);
  const { data, isLoading } = useQuery({
    queryKey: ["kepribadian-result", attemptId],
    queryFn: () =>
      getResult({ data: { attemptId } }) as Promise<{ result: KepribadianResult; review: KepribadianReviewItem[] }>,
  });

  if (isLoading || !data)
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-primary" />
      </div>
    );

  return (
    <div className="mx-auto max-w-3xl animate-rise">
      <Link
        to="/app/psikotes"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ChevronLeft className="size-4" /> Latihan Psikotes
      </Link>
      <KepribadianResultCard result={data.result} review={data.review} onRetry={onRetry} retrying={retrying} />
    </div>
  );
}
