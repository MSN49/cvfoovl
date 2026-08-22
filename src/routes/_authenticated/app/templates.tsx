import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { TEMPLATES, emptyCv, type TemplateId } from "@/lib/cv-types";
import { CvPreview } from "@/components/cv-preview";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/app/templates")({
  head: () => ({
    meta: [
      { title: "Template CV — FoovlCV AI" },
      { name: "description", content: "10 template CV profesional yang ramah sistem ATS, siap dipakai gratis." },
      { property: "og:title", content: "Template CV — FoovlCV AI" },
      { property: "og:description", content: "Pilih template CV ATS friendly favorit Anda." },
    ],
  }),
  component: TemplatesPage,
});

const SAMPLE = (() => {
  const cv = emptyCv();
  cv.personal = {
    fullName: "Andi Pratama",
    headline: "Digital Marketing Specialist",
    photo: "",
    email: "andi.pratama@email.com",
    phone: "+62 812 3456 7890",
    linkedin: "linkedin.com/in/andipratama",
    portfolio: "andipratama.id",
    website: "",
    address: "Jakarta, Indonesia",
  };
  cv.summary =
    "Digital marketing specialist dengan 5 tahun pengalaman meningkatkan trafik organik hingga 140% dan mengelola anggaran iklan lebih dari Rp2 miliar per tahun.";
  cv.experience = [
    {
      id: "1",
      position: "Digital Marketing Specialist",
      company: "PT Nusantara Digital",
      location: "Jakarta",
      startDate: "Jan 2022",
      endDate: "",
      current: true,
      description:
        "• Meningkatkan trafik organik 140% dalam 12 bulan melalui strategi SEO terstruktur\n• Mengelola kampanye Google Ads dengan ROAS rata-rata 4,2x",
    },
  ];
  cv.education = [
    {
      id: "1",
      school: "Universitas Indonesia",
      degree: "S1",
      field: "Ilmu Komunikasi",
      location: "Depok",
      startDate: "2014",
      endDate: "2018",
      description: "IPK 3,72",
    },
  ];
  cv.skills = ["SEO", "Google Ads", "Google Analytics", "Content Strategy", "Copywriting"];
  cv.languages = [{ id: "1", name: "Inggris", level: "Profesional" }];
  return cv;
})();

function TemplatesPage() {
  const [active, setActive] = useState<TemplateId>("modern");

  return (
    <div className="mx-auto max-w-6xl animate-rise">
      <header className="mb-6">
        <h1 className="text-2xl font-extrabold">Template CV</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Semua template gratis, tanpa watermark, dan dirancang agar mudah dibaca sistem ATS.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="space-y-2">
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              onClick={() => setActive(t.id)}
              className={cn(
                "flex w-full items-start gap-3 rounded-xl border p-4 text-left transition-colors",
                active === t.id ? "border-primary bg-primary-soft" : "hover:bg-muted",
              )}
            >
              <div className="min-w-0">
                <p className="font-semibold">{t.name}</p>
                <p className="text-xs text-muted-foreground">{t.desc}</p>
              </div>
              {active === t.id && <CheckCircle2 className="ml-auto size-5 shrink-0 text-primary" />}
            </button>
          ))}
        </div>

        <div className="space-y-4">
          <CvPreview data={SAMPLE} template={active} className="h-[760px]" />
          <Button asChild className="w-full">
            <Link to="/app/builder" search={{ id: undefined, template: active }}>
              Edit template ini sekarang
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
