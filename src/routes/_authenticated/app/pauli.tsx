import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  Calculator,
  Timer,
  Download,
  ListChecks,
  Gauge,
  Loader2,
  RotateCcw,
  Target,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { PauliRunner } from "@/components/pauli-runner";
import { pauliGetSession, pauliStart } from "@/lib/pauli.functions";
import {
  DIFFICULTY_LABEL,
  TEST_LABEL,
  accuracyCategory,
  recommendation,
  type PauliDifficulty,
  type PauliResult,
  type PauliSessionState,
  type PauliTestType,
} from "@/lib/pauli-types";
import pdfAsset from "@/assets/latihan-pauli-kraepelin.pdf.asset.json";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/app/pauli")({
  head: () => ({
    meta: [
      { title: "Latihan Tes Pauli & Kraepelin — FoovlCV AI" },
      {
        name: "description",
        content:
          "Latihan tes Pauli dan Kraepelin online: penjumlahan angka berurutan dengan timer, penilaian otomatis, akurasi, dan kecepatan.",
      },
      { property: "og:title", content: "Latihan Tes Pauli & Kraepelin — FoovlCV AI" },
      { property: "og:description", content: "Simulasi tes koran Pauli & Kraepelin dengan timer dan skor latihan." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PauliPage,
});

const DURATIONS = [60, 180, 300, 600];
const TIPS = [
  "Jaga ritme pengerjaan.",
  "Jangan panik ketika angka semakin banyak.",
  "Jangan terlalu lama memikirkan satu jawaban.",
  "Fokus pada angka yang sedang dikerjakan.",
  "Latih konsistensi kecepatan.",
  "Jika melakukan kesalahan, segera lanjutkan.",
  "Biasakan latihan menggunakan timer.",
];

type Stage = "pilih" | "setup" | "countdown" | "berjalan" | "hasil";

function PauliPage() {
  const [stage, setStage] = useState<Stage>("pilih");
  const [testType, setTestType] = useState<PauliTestType>("pauli");
  const [difficulty, setDifficulty] = useState<PauliDifficulty>("menengah");
  const [duration, setDuration] = useState(300);
  const [custom, setCustom] = useState("");
  const [session, setSession] = useState<PauliSessionState | null>(null);
  const [result, setResult] = useState<PauliResult | null>(null);
  const [count, setCount] = useState(3);

  const active = useQuery({
    queryKey: ["pauli-session", testType],
    queryFn: () => pauliGetSession({ data: { testType } }),
    enabled: stage === "setup",
  });

  useEffect(() => {
    const s = active.data?.active;
    if (s && stage === "setup") {
      setSession(s as PauliSessionState);
      setStage("berjalan");
    }
  }, [active.data, stage]);

  const start = useMutation({
    mutationFn: () => pauliStart({ data: { testType, difficulty, durationSeconds: duration } }),
    onSuccess: (s) => {
      setSession(s as PauliSessionState);
      setCount(3);
      setStage("countdown");
    },
    onError: () => toast.error("Gagal memulai latihan. Coba lagi."),
  });

  useEffect(() => {
    if (stage !== "countdown") return;
    if (count <= 0) {
      setStage("berjalan");
      return;
    }
    const t = setTimeout(() => setCount((c) => c - 1), 900);
    return () => clearTimeout(t);
  }, [stage, count]);

  if (stage === "countdown") {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-background">
        <p className="text-sm text-muted-foreground">Bersiap…</p>
        <p className="text-7xl font-black text-primary">{count > 0 ? count : "MULAI"}</p>
      </div>
    );
  }

  if (stage === "berjalan" && session) {
    return (
      <PauliRunner
        session={session}
        onFinished={(r) => {
          setResult(r);
          setSession(null);
          setStage("hasil");
        }}
        onExit={() => {
          setSession(null);
          setStage("pilih");
        }}
      />
    );
  }

  if (stage === "hasil" && result) {
    return <ResultView result={result} onRepeat={() => setStage("setup")} />;
  }

  if (stage === "setup") {
    return (
      <div className="mx-auto max-w-3xl space-y-6 animate-rise">
        <header>
          <h1 className="text-2xl font-extrabold">Petunjuk {TEST_LABEL[testType]}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Baca cara mengerjakan berikut, lalu pilih durasi dan tingkat kesulitan.
          </p>
        </header>

        <section className="card-soft p-6">
          <h2 className="font-bold">Cara Mengerjakan</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Jumlahkan dua angka yang berdekatan, lalu tulis <strong>angka satuannya saja</strong>.
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-3">
            {[
              ["7 + 8 = 15", "5"],
              ["4 + 3 = 7", "7"],
              ["9 + 6 = 15", "5"],
              ["2 + 8 = 10", "0"],
            ].map(([a, b]) => (
              <div key={a} className="flex items-center justify-between rounded-lg bg-muted px-3 py-2 text-sm">
                <span className="font-mono">{a}</span>
                <span className="font-mono font-bold text-primary">→ {b}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Fokus pada kecepatan dan ketelitian. Jangan terlalu lama berhenti pada satu soal.
          </p>
          <ul className="mt-4 space-y-1.5 text-sm text-muted-foreground">
            {TIPS.map((t) => (
              <li key={t}>• {t}</li>
            ))}
          </ul>
          <p className="mt-4 rounded-lg bg-muted p-3 text-xs text-muted-foreground">
            Latihan ini merupakan simulasi untuk persiapan psikotes dan bukan alat diagnosis psikologis.
          </p>
        </section>

        <section className="card-soft p-6">
          <h2 className="font-bold">Pilih Durasi</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {DURATIONS.map((d) => (
              <Button
                key={d}
                variant={duration === d && !custom ? "default" : "outline"}
                onClick={() => {
                  setDuration(d);
                  setCustom("");
                }}
              >
                {d / 60} menit
              </Button>
            ))}
            <div className="flex items-center gap-2">
              <Input
                type="number"
                min={1}
                max={60}
                placeholder="Custom (menit)"
                value={custom}
                onChange={(e) => {
                  setCustom(e.target.value);
                  const v = Number(e.target.value);
                  if (v >= 1 && v <= 60) setDuration(Math.round(v * 60));
                }}
                className="w-40"
              />
            </div>
          </div>

          <h2 className="mt-6 font-bold">Tingkat Kesulitan</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {(
              [
                ["pemula", "Durasi lebih longgar, soal lebih sedikit. Cocok untuk pemula."],
                ["menengah", "Soal lebih banyak, durasi lebih ketat."],
                ["simulasi", "Tekanan waktu tinggi, menyerupai kondisi psikotes."],
              ] as [PauliDifficulty, string][]
            ).map(([key, desc]) => (
              <button
                key={key}
                type="button"
                onClick={() => setDifficulty(key)}
                className={cn(
                  "rounded-xl border p-4 text-left transition-colors",
                  difficulty === key ? "border-primary bg-primary-soft" : "hover:bg-muted",
                )}
              >
                <p className="font-semibold">{DIFFICULTY_LABEL[key]}</p>
                <p className="mt-1 text-xs text-muted-foreground">{desc}</p>
              </button>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Button size="lg" onClick={() => start.mutate()} disabled={start.isPending || active.isLoading}>
              {start.isPending ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
              Mulai Latihan
            </Button>
            <Button variant="outline" size="lg" onClick={() => setStage("pilih")}>
              Kembali
            </Button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 animate-rise">
      <header>
        <Link to="/app/psikotes" className="text-xs font-semibold text-muted-foreground hover:text-primary">
          ← Kembali ke Latihan Psikotes
        </Link>
        <h1 className="mt-2 text-2xl font-extrabold">Latihan Pauli &amp; Kraepelin</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Latihan hitung cepat ala tes koran untuk melatih konsentrasi, ketelitian, dan konsistensi.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <TestCard
            icon={Calculator}
            title="🔢 Tes Pauli"
            desc="Latihan penjumlahan angka secara cepat dan berurutan untuk melatih konsentrasi, ketelitian, kecepatan, dan konsistensi."
            cta="Mulai Latihan Pauli"
            onStart={() => {
              setTestType("pauli");
              setStage("setup");
            }}
          />
          <TestCard
            icon={Timer}
            title="⏱️ Tes Kraepelin"
            desc="Latihan mengerjakan deretan angka dengan batas waktu untuk membiasakan diri menghadapi psikotes kerja."
            cta="Mulai Latihan Kraepelin"
            onStart={() => {
              setTestType("kraepelin");
              setStage("setup");
            }}
          />
        </div>

        <aside className="space-y-4">
          <div className="card-soft p-5">
            <h3 className="text-sm font-bold">Riwayat &amp; Statistik</h3>
            <p className="mt-2 text-xs text-muted-foreground">
              Lihat perkembangan akurasi dan kecepatan latihan Anda.
            </p>
            <Button asChild variant="outline" className="mt-3 w-full">
              <Link to="/app/pauli-history">Riwayat Latihan</Link>
            </Button>
          </div>
          <div className="card-soft p-5">
            <h3 className="text-sm font-bold">Soal Latihan PDF</h3>
            <p className="mt-2 text-xs text-muted-foreground">
              Lembar latihan Pauli &amp; Kraepelin (5 lembar) untuk dikerjakan manual.
            </p>
            <Button asChild className="mt-3 w-full">
              <a href={pdfAsset.url} download="Latihan-Pauli-Kraepelin.pdf">
                <Download className="mr-2 size-4" /> Download Soal PDF
              </a>
            </Button>
          </div>
        </aside>
      </div>
    </div>
  );
}

function TestCard({
  icon: Icon,
  title,
  desc,
  cta,
  onStart,
}: {
  icon: typeof Calculator;
  title: string;
  desc: string;
  cta: string;
  onStart: () => void;
}) {
  return (
    <section className="card-soft p-6">
      <div className="flex items-start gap-4">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
          <Icon className="size-6" />
        </span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold">{title}</h2>
            <Badge className="bg-success/15 text-success hover:bg-success/15">Tersedia</Badge>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">{desc}</p>
        </div>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <Info icon={ListChecks} label="Format" value="Deret angka vertikal" />
        <Info icon={Timer} label="Durasi" value="1 – 10 menit" />
        <Info icon={Gauge} label="Penilaian" value="Akurasi & kecepatan" />
      </div>
      <Button size="lg" className="mt-5" onClick={onStart}>
        {cta}
      </Button>
    </section>
  );
}

function Info({ icon: Icon, label, value }: { icon: typeof Calculator; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 rounded-lg bg-muted p-3">
      <Icon className="size-4 shrink-0 text-primary" />
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="truncate text-sm font-semibold">{value}</p>
      </div>
    </div>
  );
}

function ResultView({ result, onRepeat }: { result: PauliResult; onRepeat: () => void }) {
  const cat = accuracyCategory(result.accuracy);
  return (
    <div className="mx-auto max-w-3xl space-y-6 animate-rise">
      <header>
        <h1 className="text-2xl font-extrabold">Hasil Latihan</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {TEST_LABEL[result.testType]} · {DIFFICULTY_LABEL[result.difficulty]} · {result.durationSeconds / 60} menit
        </p>
      </header>

      <section className="card-soft p-6 text-center">
        <p className="text-xs uppercase tracking-wide text-muted-foreground">Skor latihan (akurasi)</p>
        <p className="mt-1 text-5xl font-black text-primary">{result.accuracy}%</p>
        <Badge
          className={cn(
            "mt-3",
            cat.tone === "success"
              ? "bg-success/15 text-success hover:bg-success/15"
              : cat.tone === "primary"
                ? "bg-primary-soft text-primary hover:bg-primary-soft"
                : cat.tone === "warning"
                  ? "bg-warning/20 text-warning hover:bg-warning/20"
                  : "bg-destructive/15 text-destructive hover:bg-destructive/15",
          )}
        >
          {cat.label}
        </Badge>
        <p className="mt-3 text-sm text-muted-foreground">
          Kecepatan: <strong>{result.speed}</strong> jawaban/menit
        </p>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <Stat label="Total Soal" value={String(result.totalQuestions)} />
        <Stat label="Dijawab" value={String(result.answered)} />
        <Stat label="Benar" value={String(result.correct)} />
        <Stat label="Salah" value={String(result.wrong)} />
        <Stat label="Tidak Dijawab" value={String(result.unanswered)} />
        <Stat label="Kecepatan" value={`${result.speed}/mnt`} />
      </section>

      <section className="card-soft flex gap-3 p-5">
        <Target className="size-5 shrink-0 text-primary" />
        <div>
          <p className="text-sm font-semibold">Rekomendasi</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {recommendation(result.accuracy, result.speed)}
          </p>
        </div>
      </section>

      <p className="text-xs text-muted-foreground">
        Ini adalah skor latihan, bukan hasil psikotes resmi maupun diagnosis psikologis.
      </p>

      <div className="flex flex-wrap gap-3">
        <Button onClick={onRepeat}>
          <RotateCcw className="mr-2 size-4" /> Ulangi Latihan
        </Button>
        <Button asChild variant="outline">
          <Link to="/app/pauli-history">
            <Zap className="mr-2 size-4" /> Lihat Statistik
          </Link>
        </Button>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="card-soft p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-xl font-bold">{value}</p>
    </div>
  );
}
