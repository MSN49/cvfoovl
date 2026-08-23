import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { Users, Clock, FileText, Gauge, Loader2 } from "lucide-react";
import { adminGetOverview, adminUpdateStatus } from "@/lib/account.functions";
import { pauliAdminOverview } from "@/lib/pauli.functions";
import { DIFFICULTY_LABEL, TEST_LABEL } from "@/lib/pauli-types";
import pauliPdf from "@/assets/latihan-pauli-kraepelin.pdf.asset.json";
import { useMe } from "@/hooks/use-me";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const Route = createFileRoute("/_authenticated/app/admin")({
  head: () => ({
    meta: [
      { title: "Admin Panel — FoovlCV AI" },
      { name: "description", content: "Kelola persetujuan pengguna, pantau statistik, dan aktivitas platform." },
      { property: "og:title", content: "Admin Panel — FoovlCV AI" },
      { property: "og:description", content: "Panel administrasi FoovlCV AI." },
    ],
  }),
  component: AdminPage,
});

const STATUS_VARIANT: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  member: "default",
  pending: "secondary",
  suspended: "outline",
  rejected: "destructive",
};

function AdminPage() {
  const { data: me, isLoading: meLoading } = useMe();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const overview = useServerFn(adminGetOverview);
  const updateStatus = useServerFn(adminUpdateStatus);

  useEffect(() => {
    if (!meLoading && me && me.role !== "admin") navigate({ to: "/app", replace: true });
  }, [me, meLoading, navigate]);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-overview"],
    queryFn: () => overview(),
    enabled: me?.role === "admin",
  });

  const mutation = useMutation({
    mutationFn: (input: { userId: string; status: "member" | "rejected" | "suspended" | "pending" }) =>
      updateStatus({ data: input }),
    onSuccess: () => {
      toast.success("Status pengguna diperbarui.");
      void qc.invalidateQueries({ queryKey: ["admin-overview"] });
    },
    onError: (e: Error) => toast.error(e.message),
  });

  if (isLoading || !data) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="size-6 animate-spin text-primary" />
      </div>
    );
  }

  const s = data.stats;

  return (
    <div className="mx-auto max-w-6xl space-y-8 animate-rise">
      <header>
        <h1 className="text-2xl font-extrabold">Admin Panel</h1>
        <p className="mt-1 text-sm text-muted-foreground">Kelola pengguna dan pantau aktivitas platform.</p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={Users} label="Total pengguna" value={s.total} />
        <Stat icon={Clock} label="Menunggu persetujuan" value={s.pending} />
        <Stat icon={FileText} label="Total CV" value={s.cvs} />
        <Stat icon={Gauge} label="Analisis ATS" value={s.atsRuns} />
      </section>

      <Tabs defaultValue="users">
        <div className="overflow-x-auto pb-2">
          <TabsList className="w-max">
            <TabsTrigger value="users">Pengguna</TabsTrigger>
            <TabsTrigger value="cvs">CV</TabsTrigger>
            <TabsTrigger value="analysis">Analisis</TabsTrigger>
            <TabsTrigger value="feedback">Masukan</TabsTrigger>
            <TabsTrigger value="logs">Aktivitas</TabsTrigger>
            <TabsTrigger value="pauli">Pauli &amp; Kraepelin</TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="users" className="mt-4">
          <div className="card-soft overflow-x-auto p-2">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nama</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell className="font-medium">{u.fullName || "-"}</TableCell>
                    <TableCell className="text-muted-foreground">{u.email}</TableCell>
                    <TableCell>
                      <Badge variant={STATUS_VARIANT[u.status] ?? "secondary"}>{u.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex flex-wrap justify-end gap-2">
                        {u.status !== "member" && (
                          <Button size="sm" onClick={() => mutation.mutate({ userId: u.id, status: "member" })}>
                            Setujui
                          </Button>
                        )}
                        {u.status === "pending" && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => mutation.mutate({ userId: u.id, status: "rejected" })}
                          >
                            Tolak
                          </Button>
                        )}
                        {u.status === "member" && u.id !== me?.id && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => mutation.mutate({ userId: u.id, status: "suspended" })}
                          >
                            Suspend
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="cvs" className="mt-4">
          <SimpleTable
            head={["Judul", "Template", "Pemilik", "Diperbarui"]}
            rows={data.cvs.map((c) => [c.title, c.template, c.owner, new Date(c.updated_at).toLocaleString("id-ID")])}
          />
        </TabsContent>

        <TabsContent value="analysis" className="mt-4 space-y-6">
          <SimpleTable
            head={["File", "Pemilik", "Skor ATS", "Tanggal"]}
            rows={data.ats.map((c) => [
              c.file_name ?? "-",
              c.owner,
              String(c.overall_score),
              new Date(c.created_at).toLocaleString("id-ID"),
            ])}
          />
          <SimpleTable
            head={["Pemilik", "Skor HRD", "Peluang", "Tanggal"]}
            rows={data.screening.map((c) => [
              c.owner,
              String(c.overall_score),
              c.interview_chance ?? "-",
              new Date(c.created_at).toLocaleString("id-ID"),
            ])}
          />
        </TabsContent>

        <TabsContent value="feedback" className="mt-4">
          <SimpleTable
            head={["Pemilik", "Rating", "Pesan", "Tanggal"]}
            rows={data.feedback.map((c) => [
              c.owner,
              c.rating ? `${c.rating}/5` : "-",
              c.message ?? "-",
              new Date(c.created_at).toLocaleString("id-ID"),
            ])}
          />
        </TabsContent>

        <TabsContent value="logs" className="mt-4">
          <SimpleTable
            head={["Pengguna", "Aksi", "Tanggal"]}
            rows={data.logs.map((c) => [c.owner, c.action, new Date(c.created_at).toLocaleString("id-ID")])}
          />
        </TabsContent>

        <TabsContent value="pauli" className="mt-4">
          <PauliAdminPanel />
        </TabsContent>

      </Tabs>
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Users; label: string; value: number }) {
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

function SimpleTable({ head, rows }: { head: string[]; rows: string[][] }) {
  if (!rows.length) return <p className="card-soft p-8 text-center text-sm text-muted-foreground">Belum ada data.</p>;
  return (
    <div className="card-soft overflow-x-auto p-2">
      <Table>
        <TableHeader>
          <TableRow>
            {head.map((h) => (
              <TableHead key={h}>{h}</TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((r, i) => (
            <TableRow key={i}>
              {r.map((cell, j) => (
                <TableCell key={j} className="max-w-xs truncate">
                  {cell}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

function PauliAdminPanel() {
  const { data, isLoading } = useQuery({ queryKey: ["admin-pauli"], queryFn: () => pauliAdminOverview({}) });
  if (isLoading || !data) {
    return (
      <div className="flex h-40 items-center justify-center">
        <Loader2 className="size-6 animate-spin text-primary" />
      </div>
    );
  }
  const s = data.stats;
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat icon={Users} label="Pengguna berlatih" value={s.totalUsers} />
        <Stat icon={Gauge} label="Total sesi" value={s.totalSessions} />
        <Stat icon={FileText} label="Sesi Pauli" value={s.pauli} />
        <Stat icon={Clock} label="Sesi Kraepelin" value={s.kraepelin} />
      </div>
      <p className="text-sm text-muted-foreground">
        Rata-rata akurasi {s.avgAccuracy}% · rata-rata kecepatan {s.avgSpeed} jawaban/menit. Soal dibuat otomatis
        secara acak per sesi, sehingga tidak perlu pengelolaan bank soal manual.
      </p>
      <Button asChild variant="outline" size="sm">
        <a href={pauliPdf.url} download="Latihan-Pauli-Kraepelin.pdf">
          Download PDF latihan
        </a>
      </Button>
      <SimpleTable
        head={["Tanggal", "Tes", "Kesulitan", "Durasi", "Akurasi", "Kecepatan"]}
        rows={data.sessions.map((r) => [
          new Date(r.finishedAt).toLocaleString("id-ID"),
          TEST_LABEL[r.testType],
          DIFFICULTY_LABEL[r.difficulty],
          `${r.durationSeconds / 60} menit`,
          `${r.accuracy}%`,
          `${r.speed}/menit`,
        ])}
      />
    </div>
  );
}
