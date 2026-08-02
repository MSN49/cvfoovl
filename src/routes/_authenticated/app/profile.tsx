import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useMe } from "@/hooks/use-me";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_authenticated/app/profile")({
  head: () => ({
    meta: [
      { title: "Profil — FoovlCV AI" },
      { name: "description", content: "Kelola data profil dan kata sandi akun FoovlCV AI Anda." },
      { property: "og:title", content: "Profil — FoovlCV AI" },
      { property: "og:description", content: "Perbarui nama, nomor telepon, dan kata sandi akun Anda." },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { data: me, refetch } = useMe();
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (!me) return;
    setFullName(me.fullName ?? "");
    void supabase
      .from("profiles")
      .select("phone")
      .eq("id", me.id)
      .maybeSingle()
      .then(({ data }) => setPhone(data?.phone ?? ""));
  }, [me]);

  const save = async () => {
    if (!me) return;
    setSaving(true);
    const { error } = await supabase.from("profiles").update({ full_name: fullName, phone }).eq("id", me.id);
    setSaving(false);
    if (error) {
      toast.error("Gagal menyimpan profil.");
      return;
    }
    toast.success("Profil diperbarui.");
    void refetch();
  };

  const changePassword = async () => {
    if (password.length < 6) {
      toast.error("Kata sandi minimal 6 karakter.");
      return;
    }
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      toast.error(error.message);
      return;
    }
    setPassword("");
    toast.success("Kata sandi diperbarui.");
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 animate-rise">
      <header>
        <h1 className="text-2xl font-extrabold">Profil</h1>
        <p className="mt-1 text-sm text-muted-foreground">Kelola informasi akun Anda.</p>
      </header>

      <div className="card-soft space-y-4 p-6">
        <div className="space-y-2">
          <Label>Email</Label>
          <Input value={me?.email ?? ""} disabled />
        </div>
        <div className="space-y-2">
          <Label htmlFor="fn">Nama lengkap</Label>
          <Input id="fn" value={fullName} onChange={(e) => setFullName(e.target.value)} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="ph">Nomor telepon</Label>
          <Input id="ph" value={phone} onChange={(e) => setPhone(e.target.value)} />
        </div>
        <Button onClick={save} disabled={saving}>
          {saving && <Loader2 className="mr-2 size-4 animate-spin" />} Simpan profil
        </Button>
      </div>

      <div className="card-soft space-y-4 p-6">
        <h2 className="font-semibold">Ubah kata sandi</h2>
        <div className="space-y-2">
          <Label htmlFor="pw">Kata sandi baru</Label>
          <Input id="pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        <Button variant="outline" onClick={changePassword}>
          Perbarui kata sandi
        </Button>
      </div>
    </div>
  );
}
