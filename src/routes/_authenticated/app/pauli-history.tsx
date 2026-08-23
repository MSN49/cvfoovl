import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Loader2, TrendingUp, Gauge, Target, CalendarClock, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { pauliHistory } from "@/lib/pauli.functions";
import { DIFFICULTY_LABEL, TEST_LABEL, accuracyCategory } from "@/lib/pauli-types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/app/pauli-history")({
  head: () => ({
    meta: [
      { title: "Riwayat Latihan Pauli & Kraepelin — FoovlCV AI" },
      {
        name: "description",
        content: "Riwayat dan statistik latihan tes Pauli & Kraepelin: akurasi, kecepatan, dan perkembangan Anda.",
      },
      { property: "og:title", content: "Riwayat Latihan Pauli & Kraepelin — FoovlCV AI" },
      { property: "og:description", content: "Pantau perkembangan akurasi dan kecepatan latihan Anda." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PauliHistoryPage,
});

function PauliHistoryPage() {
  const { data, isLoading } = useQuery({ queryKey: ["pauli-history"], queryFn: () => pauliHistory({}) });

  if (isLoading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-primary" />
      </div>
    );
  }

  const history = data?.history ?? [];
  const stats = data?.stats ?? null;
  const chart = [...history].reverse().slice(-15);

  return (
    <div className="mx-auto max-w-5xl space-y-6 animate-rise">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Link to="/app/psikotes" className="text-xs font-semibold text-muted-foreground hover:text-primary">
            ← Kembali ke Latihan Psikotes
          </Link>
          <h1 className="mt-2 text-2xl font-extrabold">Riwayat Latihan Pauli &amp; Kraepelin</h1>
          <p className="mt-1 text-sm text-muted-foreground">Skor latihan, bukan hasil psikotes resmi.</p>
        </div>
        <Button asChild variant="outline">
          <Link to="/app/pauli">Mulai latihan baru</Link>
        </Button>
      </header>

      {stats ? (
        <section className="grid gap-3 sm:grid-cols-3">
          <Stat icon={ListChecks} label="Total latihan" value={String(stats.total)} />
          <Stat icon={Target} label="Akurasi terbaik" value={`${stats.bestAccuracy}%`} />
          <Stat icon={Gauge} label="Kecepatan terbaik" value={`${stats.bestSpeed}/mnt`} />
          <Stat icon={TrendingUp} label="Rata-rata akurasi" value={`${stats.avgAccuracy}%`} />
          <Stat icon={TrendingUp} label="Rata-rata kecepatan" value={`${stats.avgSpeed}/mnt`} />
          <Stat
            icon={CalendarClock}
            label="Latihan terakhir"
            value={new Date(stats.lastAt).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}
          />
        </section>
      ) : null}

      {chart.length > 1 ? (
        <section className="grid gap-4 lg:grid-cols-2">
          <Chart title="Perkembangan Akurasi" values={chart.map((r) => r.accuracy)} suffix="%" max={100} />
          <Chart
            title="Perkembangan Kecepatan"
            values={chart.map((r) => r.speed)}
            suffix="/mnt"
            max={Math.max(...chart.map((r) => r.speed), 10)}
          />
        </section>
      ) : null}

      <section className="card-soft overflow-x-auto p-0">
        {history.length ? (
          <table className="w-full min-w-[640px] text-sm">
            <thead className="border-b bg-muted/50 text-left text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Tes</th>
                <th className="px-4 py-3">Kesulitan</th>
                <th className="px-4 py-3">Durasi</th>
                <th className="px-4 py-3">Akurasi</th>
                <th className="px-4 py-3">Kecepatan</th>
                <th className="px-4 py-3">Kategori</th>
              </tr>
            </thead>
            <tbody>
              {history.map((r) => {
                const cat = accuracyCategory(r.accuracy);
                return (
                  <tr key={r.id} className="border-b last:border-0">
                    <td className="px-4 py-3">
                      {new Date(r.finishedAt).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </td>
                    <td className="px-4 py-3 font-medium">{TEST_LABEL[r.testType]}</td>
                    <td className="px-4 py-3">{DIFFICULTY_LABEL[r.difficulty]}</td>
                    <td className="px-4 py-3">{r.durationSeconds / 60} menit</td>
                    <td className="px-4 py-3 font-semibold">{r.accuracy}%</td>
                    <td className="px-4 py-3">{r.speed}/menit</td>
                    <td className="px-4 py-3">
                      <Badge
                        className={cn(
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
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        ) : (
          <p className="p-6 text-sm text-muted-foreground">
            Belum ada riwayat latihan. Mulai latihan pertama Anda sekarang.
          </p>
        )}
      </section>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Gauge; label: string; value: string }) {
  return (
    <div className="card-soft flex items-center gap-4 p-4">
      <span className="flex size-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
        <Icon className="size-5" />
      </span>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-lg font-bold">{value}</p>
      </div>
    </div>
  );
}

function Chart({ title, values, suffix, max }: { title: string; values: number[]; suffix: string; max: number }) {
  return (
    <div className="card-soft p-5">
      <p className="text-sm font-semibold">{title}</p>
      <div className="mt-4 flex h-32 items-end gap-1.5">
        {values.map((v, i) => (
          <div key={i} className="group flex flex-1 flex-col items-center justify-end">
            <span className="mb-1 text-[10px] text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100">
              {v}
              {suffix}
            </span>
            <div
              className="w-full rounded-t bg-primary/70"
              style={{ height: `${Math.max(4, (v / (max || 1)) * 100)}%` }}
            />
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Latihan terlama → terbaru</p>
    </div>
  );
}
