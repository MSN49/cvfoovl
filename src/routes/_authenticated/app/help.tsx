import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Star } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/app/help")({
  head: () => ({
    meta: [
      { title: "Bantuan — FoovlCV AI" },
      { name: "description", content: "Panduan singkat membuat CV ATS friendly dan formulir masukan pengguna." },
      { property: "og:title", content: "Bantuan — FoovlCV AI" },
      { property: "og:description", content: "Tips CV ATS dan tanya jawab seputar FoovlCV AI." },
    ],
  }),
  component: HelpPage,
});

const FAQ = [
  {
    q: "Apa itu CV ATS friendly?",
    a: "ATS (Applicant Tracking System) adalah perangkat lunak yang memindai CV sebelum dibaca rekruter. CV ATS friendly memakai struktur sederhana satu kolom, judul bagian standar, dan teks yang bisa dipilih (bukan gambar).",
  },
  {
    q: "Template mana yang paling aman?",
    a: "Gunakan template ATS Standard atau Clean. Keduanya tanpa tabel, kolom ganda, ikon, maupun elemen grafis yang bisa membingungkan mesin pembaca.",
  },
  {
    q: "Apakah foto perlu dicantumkan?",
    a: "Untuk lamaran yang melalui sistem ATS, sebaiknya tidak. Sebagian besar perusahaan multinasional bahkan menyarankan CV tanpa foto.",
  },
  {
    q: "Berapa skor ATS yang baik?",
    a: "Skor 80 ke atas menunjukkan CV Anda sangat mudah diproses ATS. Skor 60-79 masih layak namun sebaiknya diperbaiki mengikuti saran AI.",
  },
  {
    q: "Apakah data saya aman?",
    a: "Ya. Setiap CV hanya bisa diakses oleh akun pemiliknya, dilindungi kebijakan keamanan tingkat baris pada basis data.",
  },
];

function HelpPage() {
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const send = async () => {
    if (!message.trim()) {
      toast.error("Tulis masukan Anda terlebih dahulu.");
      return;
    }
    setSending(true);
    const { data: auth } = await supabase.auth.getUser();
    const { error } = await supabase
      .from("feedback")
      .insert({ user_id: auth.user?.id ?? "", rating: rating || null, message });
    setSending(false);
    if (error) {
      toast.error("Gagal mengirim masukan.");
      return;
    }
    setMessage("");
    setRating(0);
    toast.success("Terima kasih atas masukan Anda!");
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8 animate-rise">
      <header>
        <h1 className="text-2xl font-extrabold">Bantuan & Tips</h1>
        <p className="mt-1 text-sm text-muted-foreground">Panduan singkat agar CV Anda lolos seleksi ATS.</p>
      </header>

      <div className="card-soft p-6">
        <Accordion type="single" collapsible>
          {FAQ.map((f, i) => (
            <AccordionItem key={i} value={`item-${i}`}>
              <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>

      <div className="card-soft space-y-4 p-6">
        <h2 className="font-semibold">Kirim masukan</h2>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} onClick={() => setRating(n)} aria-label={`Beri ${n} bintang`}>
              <Star className={cn("size-6", n <= rating ? "fill-warning text-warning" : "text-muted-foreground")} />
            </button>
          ))}
        </div>
        <Textarea
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Ceritakan pengalaman Anda memakai FoovlCV AI…"
        />
        <Button onClick={send} disabled={sending}>
          Kirim masukan
        </Button>
      </div>
    </div>
  );
}
