import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  FilePlus2,
  ScanSearch,
  UserSearch,
  LayoutTemplate,
  FileText,
  Gauge,
  Sparkles,
  Calculator,
  Brain,
  Languages,
  Shapes,
  UserCheck,
  Grid2x2,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useMe } from "@/hooks/use-me";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/app/")({
  head: () => ({
    meta: [
      { title: "Dashboard — FoovlCV AI" },
      { name: "description", content: "Ringkasan CV, skor ATS, dan aktivitas terakhir Anda di FoovlCV AI." },
      { property: "og:title", content: "Dashboard — FoovlCV AI" },
      { property: "og:description", content: "Pantau CV dan skor ATS Anda dalam satu dashboard." },
    ],
  }),
  component: DashboardPage,
});

function useDashboard() {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const [cvs, ats, screening] = await Promise.all([
        supabase.from("cvs").select("id,title,template,updated_at").order("updated_at", { ascending: false }).limit(5),
        supabase.from("ats_reports").select("id,overall_score,file_name,created_at").order("created_at", { ascending: false }).limit(5),
        supabase.from("screening_reports").select("id,overall_score,created_at").order("created_at", { ascending: false }).limit(1),
      ]);
      return {
        cvs: cvs.data ?? [],
        ats: ats.data ?? [],
        lastScreening: screening.data?.[0] ?? null,
      };
    },
  });
}

const ACTIONS = [
  { to: "/app/builder", label: "Buat CV Baru", desc: "Mulai dari nol atau dari CV lama", icon: FilePlus2 },
  { to: "/app/ats", label: "Cek Skor ATS", desc: "Analisis keterbacaan CV Anda", icon: ScanSearch },
  { to: "/app/screening", label: "Screening AI", desc: "Simulasi penilaian HRD", icon: UserSearch },
  { to: "/app/templates", label: "Template CV", desc: "10 desain ATS friendly", icon: LayoutTemplate },
] as const;

const PSIKOTES = [
  { to: "/app/psikotes-numerik", label: "Tes Numerik", desc: "50 soal · 30 menit", icon: Calculator },
  { to: "/app/psikotes-logika", label: "Logika & Penalaran", desc: "50 soal · 30 menit", icon: Brain },
  { to: "/app/psikotes-verbal", label: "Kemampuan Verbal", desc: "50 soal · 30 menit", icon: Languages },
  { to: "/app/pauli", label: "Pauli & Kraepelin", desc: "Hitung cepat ala tes koran", icon: Grid2x2 },
  { to: "/app/psikotes-kepribadian", label: "Tes Kepribadian", desc: "50 pernyataan · 10 aspek", icon: UserCheck },
  { to: "/app/psikotes-gambar", label: "Gambar & Spasial", desc: "Soal Wartegg + PDF", icon: Shapes },
] as const;

function DashboardPage() {
  const { data: me } = useMe();
  const { data } = useDashboard();

  const lastAts = data?.ats?.[0]?.overall_score ?? null;

  return (
    <div className="mx-auto max-w-6xl space-y-8 animate-rise">
      <section className="rounded-2xl gradient-brand p-6 text-primary-foreground lg:p-8">
        <p className="text-sm opacity-90">Selamat datang kembali,</p>
        <h1 className="mt-1 text-2xl font-extrabold lg:text-3xl">{me?.fullName || me?.email}</h1>
        <p className="mt-2 max-w-xl text-sm opacity-90">
          Buat CV yang lolos sistem ATS, ukur skornya, dan perbaiki dengan bantuan AI.
        </p>
        <Button asChild variant="secondary" className="mt-5">
          <Link to="/app/builder" search={{ id: undefined, template: undefined }}>
            <Sparkles className="mr-2 size-4" /> Mulai buat CV
          </Link>
        </Button>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={FileText} label="Total CV" value={String(data?.cvs.length ?? 0)} />
        <StatCard icon={Gauge} label="Skor ATS terakhir" value={lastAts !== null ? `${lastAts}/100` : "—"} />
        <StatCard
          icon={UserSearch}
          label="Skor screening terakhir"
          value={data?.lastScreening ? `${data.lastScreening.overall_score}/100` : "—"}
        />
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ACTIONS.map((a) => (
          <Link key={a.to} to={a.to} className="card-soft group p-5 transition-shadow hover:shadow-lift">
            <a.icon className="size-5 text-primary" />
            <p className="mt-3 font-semibold">{a.label}</p>
            <p className="mt-1 text-xs text-muted-foreground">{a.desc}</p>
          </Link>
        ))}
      </section>

      <section className="card-soft p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="font-semibold">Latihan Psikotes Kerja</h2>
            <p className="text-xs text-muted-foreground">Langsung pilih dan kerjakan soal psikotes.</p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to="/app/psikotes-history">Riwayat</Link>
            </Button>
            <Button asChild size="sm">
              <Link to="/app/psikotes">Semua tes</Link>
            </Button>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {PSIKOTES.map((p) => (
            <Link
              key={p.to}
              to={p.to}
              className="flex items-start gap-3 rounded-xl border border-border p-4 transition-shadow hover:shadow-lift"
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <p.icon className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold">{p.label}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{p.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>


      <section className="grid gap-6 lg:grid-cols-2">
        <div className="card-soft p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">CV terakhir</h2>
            <Link to="/app/cv-history" className="text-xs font-medium text-primary hover:underline">
              Lihat semua
            </Link>
          </div>
          {data?.cvs.length ? (
            <ul className="space-y-2">
              {data.cvs.map((cv) => (
                <li key={cv.id}>
                  <Link
                    to="/app/builder"
                    search={{ id: cv.id, template: undefined }}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-muted"
                  >
                    <FileText className="size-4 text-primary" />
                    <span className="truncate text-sm font-medium">{cv.title}</span>
                    <span className="ml-auto text-xs text-muted-foreground">
                      {new Date(cv.updated_at).toLocaleDateString("id-ID")}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">Belum ada CV. Buat CV pertama Anda sekarang.</p>
          )}
        </div>

        <div className="card-soft p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-semibold">Analisis ATS terakhir</h2>
            <Link to="/app/ats-history" className="text-xs font-medium text-primary hover:underline">
              Lihat semua
            </Link>
          </div>
          {data?.ats.length ? (
            <ul className="space-y-2">
              {data.ats.map((r) => (
                <li key={r.id} className="flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-muted">
                  <ScanSearch className="size-4 text-primary" />
                  <span className="truncate text-sm">{r.file_name || "CV tanpa nama"}</span>
                  <span className="ml-auto text-sm font-semibold">{r.overall_score}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">Belum ada analisis ATS.</p>
          )}
        </div>
      </section>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof FileText;
  label: string;
  value: string;
}) {
  return (
    <div className="card-soft flex items-center gap-4 p-5">
      <span className="flex size-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
        <Icon className="size-5" />
      </span>
      <div>
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-xl font-bold">{value}</p>
      </div>
    </div>
  );
}
