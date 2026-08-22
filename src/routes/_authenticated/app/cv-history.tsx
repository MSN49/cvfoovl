import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { FileText, Trash2, Copy, Pencil } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { TEMPLATES } from "@/lib/cv-types";

export const Route = createFileRoute("/_authenticated/app/cv-history")({
  head: () => ({
    meta: [
      { title: "Riwayat CV — FoovlCV AI" },
      { name: "description", content: "Kelola, duplikasi, dan lanjutkan CV yang pernah Anda buat." },
      { property: "og:title", content: "Riwayat CV — FoovlCV AI" },
      { property: "og:description", content: "Semua CV Anda tersimpan aman dan bisa diedit kapan saja." },
    ],
  }),
  component: CvHistoryPage,
});

function CvHistoryPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["cvs"],
    queryFn: async () => {
      const { data, error } = await supabase.from("cvs").select("*").order("updated_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const remove = async (id: string) => {
    const { error } = await supabase.from("cvs").delete().eq("id", id);
    if (error) {
      toast.error("Gagal menghapus CV.");
      return;
    }
    toast.success("CV dihapus.");
    void qc.invalidateQueries({ queryKey: ["cvs"] });
  };

  const duplicate = async (row: { title: string; template: string; data: unknown }) => {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;
    const { error } = await supabase.from("cvs").insert({
      user_id: auth.user.id,
      title: `${row.title} (salinan)`,
      template: row.template,
      data: row.data as never,
    });
    if (error) {
      toast.error("Gagal menduplikasi CV.");
      return;
    }
    toast.success("CV diduplikasi.");
    void qc.invalidateQueries({ queryKey: ["cvs"] });
  };

  return (
    <div className="mx-auto max-w-4xl animate-rise">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold">Riwayat CV</h1>
          <p className="mt-1 text-sm text-muted-foreground">Semua CV Anda tersimpan otomatis di sini.</p>
        </div>
        <Button asChild>
          <Link to="/app/builder" search={{ id: undefined, template: undefined }}>Buat CV baru</Link>
        </Button>
      </header>

      {isLoading ? (
        <p className="text-sm text-muted-foreground">Memuat…</p>
      ) : data?.length ? (
        <ul className="space-y-3">
          {data.map((cv) => (
            <li key={cv.id} className="card-soft flex flex-wrap items-center gap-3 p-4">
              <FileText className="size-5 text-primary" />
              <div className="min-w-0">
                <p className="truncate font-semibold">{cv.title}</p>
                <p className="text-xs text-muted-foreground">
                  {TEMPLATES.find((t) => t.id === cv.template)?.name ?? cv.template} · diperbarui{" "}
                  {new Date(cv.updated_at).toLocaleString("id-ID")}
                </p>
              </div>
              <div className="ml-auto flex gap-2">
                <Button asChild variant="outline" size="sm">
                  <Link to="/app/builder" search={{ id: cv.id, template: undefined }}>
                    <Pencil className="mr-2 size-4" /> Edit
                  </Link>
                </Button>
                <Button variant="ghost" size="icon" aria-label="Duplikasi" onClick={() => void duplicate(cv)}>
                  <Copy className="size-4" />
                </Button>
                <Button variant="ghost" size="icon" aria-label="Hapus" onClick={() => void remove(cv.id)}>
                  <Trash2 className="size-4 text-destructive" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="card-soft p-10 text-center">
          <p className="text-sm text-muted-foreground">Belum ada CV tersimpan.</p>
          <Button asChild className="mt-4">
            <Link to="/app/builder" search={{ id: undefined, template: undefined }}>Buat CV pertama</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
