import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, Delete, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { pauliFinish, pauliSave } from "@/lib/pauli.functions";
import { TEST_LABEL, DIFFICULTY_LABEL, type PauliResult, type PauliSessionState } from "@/lib/pauli-types";
import { cn } from "@/lib/utils";

function fmt(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function PauliRunner({
  session,
  onFinished,
  onExit,
}: {
  session: PauliSessionState;
  onFinished: (result: PauliResult) => void;
  onExit: () => void;
}) {
  const total = Math.max(0, session.numbers.length - 1);
  const [answers, setAnswers] = useState<Record<string, number>>(session.answers ?? {});
  const [index, setIndex] = useState(() => {
    let i = 0;
    while (i < total && (session.answers ?? {})[String(i)] !== undefined) i += 1;
    return i;
  });
  const [remaining, setRemaining] = useState(() =>
    Math.max(0, Math.round((new Date(session.expiresAt).getTime() - Date.now()) / 1000)),
  );
  const [submitting, setSubmitting] = useState(false);
  const dirty = useRef<Record<string, number>>({});
  const finishedRef = useRef(false);
  const answersRef = useRef(answers);
  answersRef.current = answers;

  const answeredCount = Object.keys(answers).length;

  const finish = useCallback(async () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    setSubmitting(true);
    try {
      const result = await pauliFinish({ data: { sessionId: session.id, answers: answersRef.current } });
      onFinished(result as PauliResult);
    } catch {
      finishedRef.current = false;
      setSubmitting(false);
      toast.error("Gagal menyimpan hasil. Coba lagi.");
    }
  }, [session.id, onFinished]);

  useEffect(() => {
    const t = setInterval(() => {
      const left = Math.max(0, Math.round((new Date(session.expiresAt).getTime() - Date.now()) / 1000));
      setRemaining(left);
      if (left <= 0) void finish();
    }, 250);
    return () => clearInterval(t);
  }, [session.expiresAt, finish]);

  useEffect(() => {
    const t = setInterval(() => {
      const payload = dirty.current;
      if (!Object.keys(payload).length || finishedRef.current) return;
      dirty.current = {};
      void pauliSave({ data: { sessionId: session.id, answers: payload } }).catch(() => {
        dirty.current = { ...payload, ...dirty.current };
      });
    }, 5000);
    return () => clearInterval(t);
  }, [session.id]);

  const answer = useCallback(
    (digit: number) => {
      if (finishedRef.current) return;
      setIndex((i) => {
        if (i >= total) return i;
        setAnswers((prev) => ({ ...prev, [String(i)]: digit }));
        dirty.current[String(i)] = digit;
        return i + 1;
      });
    },
    [total],
  );

  const back = useCallback(() => {
    setIndex((i) => Math.max(0, i - 1));
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key >= "0" && e.key <= "9") {
        e.preventDefault();
        answer(Number(e.key));
      } else if (e.key === "Backspace") {
        e.preventDefault();
        back();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [answer, back]);

  const window_ = useMemo(() => {
    const start = Math.max(0, index - 2);
    const end = Math.min(session.numbers.length, start + 9);
    return { start, end };
  }, [index, session.numbers.length]);

  const progress = total ? Math.round((index / total) * 100) : 0;
  const warn = remaining <= 30;
  const critical = remaining <= 10;

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      <header className="flex items-center gap-3 border-b px-4 py-3">
        <Badge variant="secondary">{TEST_LABEL[session.testType]}</Badge>
        <Badge variant="outline" className="hidden sm:inline-flex">
          {DIFFICULTY_LABEL[session.difficulty]}
        </Badge>
        <div
          className={cn(
            "ml-auto rounded-lg px-3 py-1 font-mono text-xl font-bold tabular-nums",
            critical
              ? "animate-pulse bg-destructive text-destructive-foreground"
              : warn
                ? "bg-warning/20 text-warning"
                : "bg-muted",
          )}
        >
          {fmt(remaining)}
        </div>
        <Button variant="outline" size="sm" onClick={() => void finish()} disabled={submitting}>
          {submitting ? <Loader2 className="size-4 animate-spin" /> : "Selesai"}
        </Button>
      </header>

      <div className="border-b px-4 py-2">
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Progress: {progress}%</span>
          <span>Soal terjawab: {answeredCount}</span>
        </div>
        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full bg-primary transition-all" style={{ width: `${progress}%` }} />
        </div>
        {remaining <= 60 && remaining > 30 ? (
          <p className="mt-2 flex items-center gap-1 text-xs font-medium text-warning">
            <AlertTriangle className="size-3" /> Waktu tersisa 1 menit.
          </p>
        ) : null}
        {warn && !critical ? (
          <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-warning">
            <AlertTriangle className="size-3" /> Peringatan: 30 detik terakhir!
          </p>
        ) : null}
        {critical ? (
          <p className="mt-2 text-xs font-bold text-destructive">Hitung mundur: {remaining} detik…</p>
        ) : null}
      </div>

      <main className="flex min-h-0 flex-1 flex-col items-center justify-center gap-4 p-4">
        <div className="flex items-start gap-6">
          <div className="flex flex-col items-center">
            {session.numbers.slice(window_.start, window_.end).map((n, k) => {
              const i = window_.start + k;
              const isPair = i === index || i === index + 1;
              return (
                <div
                  key={i}
                  className={cn(
                    "flex h-11 w-12 items-center justify-center font-mono text-2xl font-bold sm:h-12 sm:w-14 sm:text-3xl",
                    isPair ? "text-primary" : i < index ? "text-muted-foreground/50" : "text-foreground",
                  )}
                >
                  {n}
                </div>
              );
            })}
          </div>
          <div className="flex translate-y-[22px] flex-col items-center sm:translate-y-6">
            {Array.from({ length: window_.end - window_.start - 1 }).map((_, k) => {
              const i = window_.start + k;
              const val = answers[String(i)];
              const active = i === index;
              return (
                <div
                  key={i}
                  className={cn(
                    "flex h-11 w-12 items-center justify-center rounded-lg border font-mono text-xl font-bold sm:h-12 sm:w-14 sm:text-2xl",
                    active
                      ? "border-primary bg-primary-soft text-primary ring-2 ring-primary/40"
                      : "border-dashed border-border text-muted-foreground",
                  )}
                >
                  {val ?? ""}
                </div>
              );
            })}
          </div>
        </div>

        <div className="grid w-full max-w-xs grid-cols-3 gap-2 sm:max-w-sm">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => (
            <Button key={d} variant="outline" className="h-14 text-xl font-bold" onClick={() => answer(d)}>
              {d}
            </Button>
          ))}
          <Button variant="outline" className="h-14" onClick={back} aria-label="Kembali">
            <Delete className="size-5" />
          </Button>
          <Button variant="outline" className="h-14 text-xl font-bold" onClick={() => answer(0)}>
            0
          </Button>
          <Button variant="ghost" className="h-14 text-xs" onClick={onExit}>
            Keluar
          </Button>
        </div>
        <p className="text-center text-xs text-muted-foreground">
          Gunakan keyboard angka 0–9, atau ketuk tombol di atas. Tulis angka satuan hasil penjumlahan.
        </p>
      </main>
    </div>
  );
}
