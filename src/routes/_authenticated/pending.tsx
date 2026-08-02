import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Clock, LogOut, RefreshCw, ShieldAlert, Ban } from "lucide-react";
import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useMe } from "@/hooks/use-me";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";

export const Route = createFileRoute("/_authenticated/pending")({
  head: () => ({
    meta: [
      { title: "Menunggu Persetujuan — FoovlCV AI" },
      { name: "description", content: "Status akun Anda sedang menunggu persetujuan admin FoovlCV AI." },
      { property: "og:title", content: "Menunggu Persetujuan — FoovlCV AI" },
      { property: "og:description", content: "Akun Anda akan aktif setelah disetujui admin." },
    ],
  }),
  component: PendingPage,
});

const COPY = {
  pending: {
    icon: Clock,
    title: "Akun Anda sedang menunggu persetujuan Admin.",
    body: "Kami akan mengirim akses setelah akun disetujui.",
  },
  rejected: {
    icon: ShieldAlert,
    title: "Pendaftaran Anda ditolak.",
    body: "Silakan hubungi admin bila Anda merasa ini sebuah kekeliruan.",
  },
  suspended: {
    icon: Ban,
    title: "Akun Anda ditangguhkan.",
    body: "Akses dashboard dinonaktifkan sementara oleh admin.",
  },
} as const;

function PendingPage() {
  const { data: me, refetch, isFetching } = useMe();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (me?.status === "member") navigate({ to: "/app", replace: true });
  }, [me, navigate]);

  const status = (me?.status ?? "pending") as keyof typeof COPY;
  const copy = COPY[status] ?? COPY.pending;
  const Icon = copy.icon;

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background px-4">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <div className="w-full max-w-lg animate-rise card-soft p-8 text-center">
        <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary-soft text-primary">
          <Icon className="size-7" />
        </div>
        <h1 className="mt-5 text-xl font-bold">{copy.title}</h1>
        <p className="mt-2 text-sm text-muted-foreground">{copy.body}</p>
        <p className="mt-6 rounded-lg bg-muted px-4 py-3 text-xs text-muted-foreground">
          Masuk sebagai <strong>{me?.email}</strong> · Status: <strong className="uppercase">{status}</strong>
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Button variant="outline" onClick={() => refetch()} disabled={isFetching}>
            <RefreshCw className={`mr-2 size-4 ${isFetching ? "animate-spin" : ""}`} /> Periksa status
          </Button>
          <Button variant="ghost" onClick={signOut}>
            <LogOut className="mr-2 size-4" /> Keluar
          </Button>
        </div>
      </div>
    </main>
  );
}
