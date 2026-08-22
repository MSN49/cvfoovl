import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import {
  Plus,
  Trash2,
  Sparkles,
  Loader2,
  Save,
  FileDown,
  FileType2,
  Eye,
  ScanSearch,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import {
  emptyCv,
  normalizeCv,
  uid,
  TEMPLATES,
  cvToPlainText,
  type CvData,
  type TemplateId,
} from "@/lib/cv-types";
import { exportDocx, exportPdf } from "@/lib/export";
import { improveWithAi, parseCvFromText, runAtsCheck } from "@/lib/ai.functions";
import { CvPreview } from "@/components/cv-preview";
import { CvUploader } from "@/components/cv-uploader";
import { ScoreRing } from "@/components/score";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/_authenticated/app/builder")({
  validateSearch: (search: Record<string, unknown>) => ({
    id: typeof search['id'] === "string" ? search['id'] : undefined,
    template:
      typeof search['template'] === "string" && TEMPLATES.some((t) => t.id === search['template'])
        ? (search['template'] as TemplateId)
        : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Buat CV — FoovlCV AI" },
      { name: "description", content: "Editor CV berbasis AI dengan pratinjau langsung dan ekspor PDF/DOCX." },
      { property: "og:title", content: "Buat CV — FoovlCV AI" },
      { property: "og:description", content: "Susun CV ATS friendly langkah demi langkah dengan bantuan AI." },
    ],
  }),
  component: BuilderPage,
});

function BuilderPage() {
  const { id, template: templateParam } = Route.useSearch();
  const navigate = useNavigate();
  const [cvId, setCvId] = useState<string | undefined>(id);
  const [title, setTitle] = useState("CV Saya");
  const [template, setTemplate] = useState<TemplateId>(templateParam ?? "modern");
  const [cv, setCv] = useState<CvData>(emptyCv());
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [atsOpen, setAtsOpen] = useState(false);
  const [atsBusy, setAtsBusy] = useState(false);
  const [atsScore, setAtsScore] = useState<{ overall: number; suggestions: string[] } | null>(null);

  const parse = useServerFn(parseCvFromText);
  const improve = useServerFn(improveWithAi);
  const ats = useServerFn(runAtsCheck);
  const dirty = useRef(false);

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }
    void (async () => {
      const { data, error } = await supabase.from("cvs").select("*").eq("id", id).maybeSingle();
      if (error || !data) {
        toast.error("CV tidak ditemukan.");
        setLoading(false);
        return;
      }
      setCvId(data.id);
      setTitle(data.title);
      setTemplate(data.template as TemplateId);
      setCv(normalizeCv(data.data));
      setLoading(false);
    })();
  }, [id]);

  const save = useCallback(
    async (silent = true) => {
      setSaving(true);
      try {
        const { data: auth } = await supabase.auth.getUser();
        if (!auth.user) throw new Error("Sesi berakhir.");
        const payload = {
          user_id: auth.user.id,
          title: title || "CV Saya",
          template,
          data: cv as unknown as never,
          updated_at: new Date().toISOString(),
        };
        if (cvId) {
          const { error } = await supabase.from("cvs").update(payload).eq("id", cvId);
          if (error) throw error;
        } else {
          const { data, error } = await supabase.from("cvs").insert(payload).select("id").single();
          if (error) throw error;
          setCvId(data.id);
          navigate({ to: "/app/builder", search: { id: data.id, template: undefined }, replace: true });
        }
        dirty.current = false;
        if (!silent) toast.success("CV tersimpan.");
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Gagal menyimpan CV.");
      } finally {
        setSaving(false);
      }
    },
    [cv, cvId, navigate, template, title],
  );

  // autosave
  useEffect(() => {
    if (loading) return;
    if (!dirty.current) return;
    const t = setTimeout(() => void save(), 1500);
    return () => clearTimeout(t);
  }, [cv, title, template, loading, save]);

  const update = (fn: (draft: CvData) => CvData) => {
    dirty.current = true;
    setCv((prev) => fn(structuredClone(prev)));
  };

  const importCv = async (text: string) => {
    setImporting(true);
    try {
      const res = await parse({ data: { text } });
      update(() => normalizeCv(JSON.parse(res.json)));
      toast.success("CV lama berhasil diimpor. Periksa dan sempurnakan datanya.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal memproses CV.");
    } finally {
      setImporting(false);
    }
  };

  const rewrite = async (key: string, kind: string, content: string, ctx: string, apply: (text: string) => void) => {
    if (!content.trim()) {
      toast.error("Isi teks terlebih dahulu.");
      return;
    }
    setBusyKey(key);
    try {
      const res = await improve({ data: { kind, content, context: ctx } });
      apply(res.text);
      toast.success("Teks diperbarui oleh AI.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "AI gagal memproses teks.");
    } finally {
      setBusyKey(null);
    }
  };

  const quickAts = async () => {
    setAtsOpen(true);
    setAtsBusy(true);
    setAtsScore(null);
    try {
      const res = await ats({ data: { text: cvToPlainText(cv), fileName: title, ...(cvId ? { cvId } : {}) } });
      setAtsScore({ overall: res.overall, suggestions: res.suggestions.slice(0, 5) });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Gagal menganalisis CV.");
      setAtsOpen(false);
    } finally {
      setAtsBusy(false);
    }
  };

  const doExport = async (format: "pdf" | "docx") => {
    await save();
    const { data: auth } = await supabase.auth.getUser();
    if (format === "pdf") exportPdf(cv, template);
    else await exportDocx(cv);
    if (auth.user) {
      await supabase.from("export_history").insert({
        user_id: auth.user.id,
        cv_id: cvId ?? null,
        format,
        template,
      });
    }
  };

  const skillsText = useMemo(() => cv.skills.join(", "), [cv.skills]);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="size-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl animate-rise">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Input
          value={title}
          onChange={(e) => {
            dirty.current = true;
            setTitle(e.target.value);
          }}
          className="h-10 max-w-xs text-base font-semibold"
          aria-label="Judul CV"
        />
        <span className="text-xs text-muted-foreground">
          {saving ? "Menyimpan…" : cvId ? "Tersimpan otomatis" : "Belum tersimpan"}
        </span>
        <div className="ml-auto flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setPreviewOpen(true)} className="xl:hidden">
            <Eye className="mr-2 size-4" /> Pratinjau
          </Button>
          <Button variant="outline" size="sm" onClick={quickAts}>
            <ScanSearch className="mr-2 size-4" /> Cek ATS
          </Button>
          <Button variant="outline" size="sm" onClick={() => void save(false)} disabled={saving}>
            <Save className="mr-2 size-4" /> Simpan
          </Button>
          <Button variant="outline" size="sm" onClick={() => void doExport("docx")}>
            <FileType2 className="mr-2 size-4" /> DOCX
          </Button>
          <Button size="sm" onClick={() => void doExport("pdf")}>
            <FileDown className="mr-2 size-4" /> PDF
          </Button>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="min-w-0">
          <Tabs defaultValue="personal">
            <div className="overflow-x-auto pb-2">
              <TabsList className="w-max">
                <TabsTrigger value="personal">Data Pribadi</TabsTrigger>
                <TabsTrigger value="summary">Ringkasan</TabsTrigger>
                <TabsTrigger value="experience">Pengalaman</TabsTrigger>
                <TabsTrigger value="education">Pendidikan</TabsTrigger>
                <TabsTrigger value="skills">Keahlian</TabsTrigger>
                <TabsTrigger value="extras">Tambahan</TabsTrigger>
                <TabsTrigger value="design">Template</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="personal" className="mt-4 space-y-6">
              <div className="card-soft p-5">
                <h2 className="mb-4 font-semibold">Impor dari CV lama</h2>
                <CvUploader onText={(text) => void importCv(text)} busy={importing} />
              </div>
              <div className="card-soft grid gap-4 p-5 sm:grid-cols-2">
                <Field label="Nama lengkap" value={cv.personal.fullName} onChange={(v) => update((d) => ({ ...d, personal: { ...d.personal, fullName: v } }))} />
                <Field label="Headline / posisi" value={cv.personal.headline} onChange={(v) => update((d) => ({ ...d, personal: { ...d.personal, headline: v } }))} />
                <Field label="Email" value={cv.personal.email} onChange={(v) => update((d) => ({ ...d, personal: { ...d.personal, email: v } }))} />
                <Field label="Nomor HP" value={cv.personal.phone} onChange={(v) => update((d) => ({ ...d, personal: { ...d.personal, phone: v } }))} />
                <Field label="LinkedIn" value={cv.personal.linkedin} onChange={(v) => update((d) => ({ ...d, personal: { ...d.personal, linkedin: v } }))} />
                <Field label="Portofolio" value={cv.personal.portfolio} onChange={(v) => update((d) => ({ ...d, personal: { ...d.personal, portfolio: v } }))} />
                <Field label="Website" value={cv.personal.website} onChange={(v) => update((d) => ({ ...d, personal: { ...d.personal, website: v } }))} />
                <Field label="Alamat" value={cv.personal.address} onChange={(v) => update((d) => ({ ...d, personal: { ...d.personal, address: v } }))} />
                <div className="sm:col-span-2">
                  <Label className="mb-2 block">Foto (opsional, hindari untuk CV ATS)</Label>
                  <input
                    type="file"
                    accept="image/*"
                    className="text-sm"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      if (file.size > 2 * 1024 * 1024) {
                        toast.error("Ukuran foto maksimal 2 MB.");
                        return;
                      }
                      const reader = new FileReader();
                      reader.onload = () =>
                        update((d) => ({ ...d, personal: { ...d.personal, photo: String(reader.result) } }));
                      reader.readAsDataURL(file);
                    }}
                  />
                  {cv.personal.photo && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mt-2"
                      onClick={() => update((d) => ({ ...d, personal: { ...d.personal, photo: "" } }))}
                    >
                      Hapus foto
                    </Button>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="summary" className="mt-4">
              <div className="card-soft p-5">
                <div className="mb-2 flex items-center justify-between">
                  <Label htmlFor="summary">Ringkasan profesional</Label>
                  <AiButton
                    busy={busyKey === "summary"}
                    onClick={() =>
                      void rewrite("summary", "ringkasan profesional", cv.summary, cv.personal.headline, (t) =>
                        update((d) => ({ ...d, summary: t })),
                      )
                    }
                  />
                </div>
                <Textarea
                  id="summary"
                  rows={6}
                  value={cv.summary}
                  placeholder="2-4 kalimat tentang pengalaman, keahlian utama, dan pencapaian Anda."
                  onChange={(e) => update((d) => ({ ...d, summary: e.target.value }))}
                />
              </div>
            </TabsContent>

            <TabsContent value="experience" className="mt-4 space-y-4">
              {cv.experience.map((exp, i) => (
                <div key={exp.id} className="card-soft space-y-4 p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">Pengalaman {i + 1}</h3>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Hapus"
                      onClick={() => update((d) => ({ ...d, experience: d.experience.filter((x) => x.id !== exp.id) }))}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Posisi" value={exp.position} onChange={(v) => update((d) => ({ ...d, experience: d.experience.map((x) => (x.id === exp.id ? { ...x, position: v } : x)) }))} />
                    <Field label="Perusahaan" value={exp.company} onChange={(v) => update((d) => ({ ...d, experience: d.experience.map((x) => (x.id === exp.id ? { ...x, company: v } : x)) }))} />
                    <Field label="Lokasi" value={exp.location} onChange={(v) => update((d) => ({ ...d, experience: d.experience.map((x) => (x.id === exp.id ? { ...x, location: v } : x)) }))} />
                    <div className="grid grid-cols-2 gap-3">
                      <Field label="Mulai" placeholder="Jan 2022" value={exp.startDate} onChange={(v) => update((d) => ({ ...d, experience: d.experience.map((x) => (x.id === exp.id ? { ...x, startDate: v } : x)) }))} />
                      <Field label="Selesai" placeholder="Des 2024" value={exp.endDate} onChange={(v) => update((d) => ({ ...d, experience: d.experience.map((x) => (x.id === exp.id ? { ...x, endDate: v } : x)) }))} />
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-sm">
                    <Checkbox
                      checked={Boolean(exp.current)}
                      onCheckedChange={(c) =>
                        update((d) => ({
                          ...d,
                          experience: d.experience.map((x) => (x.id === exp.id ? { ...x, current: Boolean(c) } : x)),
                        }))
                      }
                    />
                    Masih bekerja di sini
                  </label>
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <Label>Deskripsi & pencapaian</Label>
                      <AiButton
                        busy={busyKey === `exp-${exp.id}`}
                        onClick={() =>
                          void rewrite(
                            `exp-${exp.id}`,
                            "deskripsi pengalaman kerja",
                            exp.description,
                            `${exp.position} di ${exp.company}`,
                            (t) =>
                              update((d) => ({
                                ...d,
                                experience: d.experience.map((x) => (x.id === exp.id ? { ...x, description: t } : x)),
                              })),
                          )
                        }
                      />
                    </div>
                    <Textarea
                      rows={5}
                      value={exp.description}
                      placeholder="• Tuliskan tanggung jawab dan hasil terukur"
                      onChange={(e) =>
                        update((d) => ({
                          ...d,
                          experience: d.experience.map((x) =>
                            x.id === exp.id ? { ...x, description: e.target.value } : x,
                          ),
                        }))
                      }
                    />
                  </div>
                </div>
              ))}
              <Button
                variant="outline"
                onClick={() =>
                  update((d) => ({
                    ...d,
                    experience: [
                      ...d.experience,
                      { id: uid(), position: "", company: "", location: "", startDate: "", endDate: "", description: "" },
                    ],
                  }))
                }
              >
                <Plus className="mr-2 size-4" /> Tambah pengalaman
              </Button>
            </TabsContent>

            <TabsContent value="education" className="mt-4 space-y-4">
              {cv.education.map((ed, i) => (
                <div key={ed.id} className="card-soft space-y-4 p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">Pendidikan {i + 1}</h3>
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label="Hapus"
                      onClick={() => update((d) => ({ ...d, education: d.education.filter((x) => x.id !== ed.id) }))}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Institusi" value={ed.school} onChange={(v) => update((d) => ({ ...d, education: d.education.map((x) => (x.id === ed.id ? { ...x, school: v } : x)) }))} />
                    <Field label="Jenjang" placeholder="S1" value={ed.degree} onChange={(v) => update((d) => ({ ...d, education: d.education.map((x) => (x.id === ed.id ? { ...x, degree: v } : x)) }))} />
                    <Field label="Jurusan" value={ed.field} onChange={(v) => update((d) => ({ ...d, education: d.education.map((x) => (x.id === ed.id ? { ...x, field: v } : x)) }))} />
                    <Field label="Lokasi" value={ed.location} onChange={(v) => update((d) => ({ ...d, education: d.education.map((x) => (x.id === ed.id ? { ...x, location: v } : x)) }))} />
                    <Field label="Mulai" value={ed.startDate} onChange={(v) => update((d) => ({ ...d, education: d.education.map((x) => (x.id === ed.id ? { ...x, startDate: v } : x)) }))} />
                    <Field label="Selesai" value={ed.endDate} onChange={(v) => update((d) => ({ ...d, education: d.education.map((x) => (x.id === ed.id ? { ...x, endDate: v } : x)) }))} />
                  </div>
                  <Textarea
                    rows={3}
                    placeholder="IPK, skripsi, atau prestasi akademik"
                    value={ed.description}
                    onChange={(e) =>
                      update((d) => ({
                        ...d,
                        education: d.education.map((x) => (x.id === ed.id ? { ...x, description: e.target.value } : x)),
                      }))
                    }
                  />
                </div>
              ))}
              <Button
                variant="outline"
                onClick={() =>
                  update((d) => ({
                    ...d,
                    education: [
                      ...d.education,
                      { id: uid(), school: "", degree: "", field: "", location: "", startDate: "", endDate: "", description: "" },
                    ],
                  }))
                }
              >
                <Plus className="mr-2 size-4" /> Tambah pendidikan
              </Button>
            </TabsContent>

            <TabsContent value="skills" className="mt-4 space-y-6">
              <div className="card-soft p-5">
                <Label htmlFor="skills">Keahlian (pisahkan dengan koma)</Label>
                <Textarea
                  id="skills"
                  className="mt-2"
                  rows={4}
                  value={skillsText}
                  placeholder="Project Management, SQL, Google Analytics"
                  onChange={(e) =>
                    update((d) => ({ ...d, skills: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) }))
                  }
                />
              </div>
              <div className="card-soft space-y-4 p-5">
                <h3 className="font-semibold">Bahasa</h3>
                {cv.languages.map((l) => (
                  <div key={l.id} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                    <Field label="Bahasa" value={l.name} onChange={(v) => update((d) => ({ ...d, languages: d.languages.map((x) => (x.id === l.id ? { ...x, name: v } : x)) }))} />
                    <Field label="Level" placeholder="Fasih" value={l.level} onChange={(v) => update((d) => ({ ...d, languages: d.languages.map((x) => (x.id === l.id ? { ...x, level: v } : x)) }))} />
                    <Button
                      variant="ghost"
                      size="icon"
                      className="self-end"
                      aria-label="Hapus"
                      onClick={() => update((d) => ({ ...d, languages: d.languages.filter((x) => x.id !== l.id) }))}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => update((d) => ({ ...d, languages: [...d.languages, { id: uid(), name: "", level: "" }] }))}
                >
                  <Plus className="mr-2 size-4" /> Tambah bahasa
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="extras" className="mt-4 space-y-6">
              <div className="card-soft space-y-4 p-5">
                <h3 className="font-semibold">Sertifikasi</h3>
                {cv.certificates.map((c) => (
                  <div key={c.id} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
                    <Field label="Nama sertifikat" value={c.name} onChange={(v) => update((d) => ({ ...d, certificates: d.certificates.map((x) => (x.id === c.id ? { ...x, name: v } : x)) }))} />
                    <div className="grid grid-cols-2 gap-3">
                      <Field label="Penerbit" value={c.issuer} onChange={(v) => update((d) => ({ ...d, certificates: d.certificates.map((x) => (x.id === c.id ? { ...x, issuer: v } : x)) }))} />
                      <Field label="Tahun" value={c.date} onChange={(v) => update((d) => ({ ...d, certificates: d.certificates.map((x) => (x.id === c.id ? { ...x, date: v } : x)) }))} />
                    </div>
                    <Button variant="ghost" size="icon" className="self-end" aria-label="Hapus" onClick={() => update((d) => ({ ...d, certificates: d.certificates.filter((x) => x.id !== c.id) }))}>
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={() => update((d) => ({ ...d, certificates: [...d.certificates, { id: uid(), name: "", issuer: "", date: "" }] }))}>
                  <Plus className="mr-2 size-4" /> Tambah sertifikat
                </Button>
              </div>

              <div className="card-soft space-y-4 p-5">
                <h3 className="font-semibold">Proyek</h3>
                {cv.projects.map((p) => (
                  <div key={p.id} className="space-y-3 rounded-lg border p-4">
                    <div className="grid gap-3 sm:grid-cols-3">
                      <Field label="Nama proyek" value={p.name} onChange={(v) => update((d) => ({ ...d, projects: d.projects.map((x) => (x.id === p.id ? { ...x, name: v } : x)) }))} />
                      <Field label="Peran" value={p.role} onChange={(v) => update((d) => ({ ...d, projects: d.projects.map((x) => (x.id === p.id ? { ...x, role: v } : x)) }))} />
                      <Field label="Tautan" value={p.link} onChange={(v) => update((d) => ({ ...d, projects: d.projects.map((x) => (x.id === p.id ? { ...x, link: v } : x)) }))} />
                    </div>
                    <Textarea rows={3} value={p.description} placeholder="Ringkas hasil proyek" onChange={(e) => update((d) => ({ ...d, projects: d.projects.map((x) => (x.id === p.id ? { ...x, description: e.target.value } : x)) }))} />
                    <Button variant="ghost" size="sm" onClick={() => update((d) => ({ ...d, projects: d.projects.filter((x) => x.id !== p.id) }))}>
                      <Trash2 className="mr-2 size-4" /> Hapus proyek
                    </Button>
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={() => update((d) => ({ ...d, projects: [...d.projects, { id: uid(), name: "", role: "", link: "", description: "" }] }))}>
                  <Plus className="mr-2 size-4" /> Tambah proyek
                </Button>
              </div>

              <div className="card-soft space-y-4 p-5">
                <h3 className="font-semibold">Penghargaan</h3>
                {cv.achievements.map((a) => (
                  <div key={a.id} className="space-y-3 rounded-lg border p-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="Judul" value={a.title} onChange={(v) => update((d) => ({ ...d, achievements: d.achievements.map((x) => (x.id === a.id ? { ...x, title: v } : x)) }))} />
                      <Field label="Tahun" value={a.date} onChange={(v) => update((d) => ({ ...d, achievements: d.achievements.map((x) => (x.id === a.id ? { ...x, date: v } : x)) }))} />
                    </div>
                    <Textarea rows={2} value={a.description} onChange={(e) => update((d) => ({ ...d, achievements: d.achievements.map((x) => (x.id === a.id ? { ...x, description: e.target.value } : x)) }))} />
                    <Button variant="ghost" size="sm" onClick={() => update((d) => ({ ...d, achievements: d.achievements.filter((x) => x.id !== a.id) }))}>
                      <Trash2 className="mr-2 size-4" /> Hapus
                    </Button>
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={() => update((d) => ({ ...d, achievements: [...d.achievements, { id: uid(), title: "", date: "", description: "" }] }))}>
                  <Plus className="mr-2 size-4" /> Tambah penghargaan
                </Button>
              </div>

              <div className="card-soft space-y-4 p-5">
                <h3 className="font-semibold">Organisasi</h3>
                {cv.organizations.map((o) => (
                  <div key={o.id} className="space-y-3 rounded-lg border p-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="Organisasi" value={o.name} onChange={(v) => update((d) => ({ ...d, organizations: d.organizations.map((x) => (x.id === o.id ? { ...x, name: v } : x)) }))} />
                      <Field label="Peran" value={o.role} onChange={(v) => update((d) => ({ ...d, organizations: d.organizations.map((x) => (x.id === o.id ? { ...x, role: v } : x)) }))} />
                      <Field label="Mulai" value={o.startDate} onChange={(v) => update((d) => ({ ...d, organizations: d.organizations.map((x) => (x.id === o.id ? { ...x, startDate: v } : x)) }))} />
                      <Field label="Selesai" value={o.endDate} onChange={(v) => update((d) => ({ ...d, organizations: d.organizations.map((x) => (x.id === o.id ? { ...x, endDate: v } : x)) }))} />
                    </div>
                    <Textarea rows={2} value={o.description} onChange={(e) => update((d) => ({ ...d, organizations: d.organizations.map((x) => (x.id === o.id ? { ...x, description: e.target.value } : x)) }))} />
                    <Button variant="ghost" size="sm" onClick={() => update((d) => ({ ...d, organizations: d.organizations.filter((x) => x.id !== o.id) }))}>
                      <Trash2 className="mr-2 size-4" /> Hapus
                    </Button>
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={() => update((d) => ({ ...d, organizations: [...d.organizations, { id: uid(), name: "", role: "", startDate: "", endDate: "", description: "" }] }))}>
                  <Plus className="mr-2 size-4" /> Tambah organisasi
                </Button>
              </div>

              <div className="card-soft space-y-4 p-5">
                <h3 className="font-semibold">Referensi</h3>
                {cv.references.map((r) => (
                  <div key={r.id} className="grid gap-3 sm:grid-cols-[1fr_auto]">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Field label="Nama" value={r.name} onChange={(v) => update((d) => ({ ...d, references: d.references.map((x) => (x.id === r.id ? { ...x, name: v } : x)) }))} />
                      <Field label="Jabatan" value={r.position} onChange={(v) => update((d) => ({ ...d, references: d.references.map((x) => (x.id === r.id ? { ...x, position: v } : x)) }))} />
                      <Field label="Perusahaan" value={r.company} onChange={(v) => update((d) => ({ ...d, references: d.references.map((x) => (x.id === r.id ? { ...x, company: v } : x)) }))} />
                      <Field label="Kontak" value={r.contact} onChange={(v) => update((d) => ({ ...d, references: d.references.map((x) => (x.id === r.id ? { ...x, contact: v } : x)) }))} />
                    </div>
                    <Button variant="ghost" size="icon" className="self-end" aria-label="Hapus" onClick={() => update((d) => ({ ...d, references: d.references.filter((x) => x.id !== r.id) }))}>
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                ))}
                <Button variant="outline" size="sm" onClick={() => update((d) => ({ ...d, references: [...d.references, { id: uid(), name: "", position: "", company: "", contact: "" }] }))}>
                  <Plus className="mr-2 size-4" /> Tambah referensi
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="design" className="mt-4">
              <div className="card-soft p-5">
                <Label>Template CV</Label>
                <Select
                  value={template}
                  onValueChange={(v) => {
                    dirty.current = true;
                    setTemplate(v as TemplateId);
                  }}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {TEMPLATES.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.name} — {t.desc}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="mt-3 text-xs text-muted-foreground">
                  Untuk peluang lolos ATS tertinggi, gunakan template <strong>ATS Standard</strong> atau{" "}
                  <strong>Clean</strong>.
                </p>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        <aside className="hidden xl:block">
          <div className="sticky top-24">
            <p className="mb-2 text-sm font-semibold">Pratinjau langsung</p>
            <CvPreview data={cv} template={template} className="h-[720px]" />
          </div>
        </aside>
      </div>

      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>Pratinjau CV</DialogTitle>
          </DialogHeader>
          <CvPreview data={cv} template={template} className="h-[70vh]" />
        </DialogContent>
      </Dialog>

      <Dialog open={atsOpen} onOpenChange={setAtsOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Skor ATS cepat</DialogTitle>
          </DialogHeader>
          {atsBusy || !atsScore ? (
            <div className="flex h-48 items-center justify-center">
              <Loader2 className="size-6 animate-spin text-primary" />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex justify-center">
                <ScoreRing value={atsScore.overall} />
              </div>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {atsScore.suggestions.map((s, i) => (
                  <li key={i} className="flex gap-2">
                    <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Input value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function AiButton({ busy, onClick }: { busy: boolean; onClick: () => void }) {
  return (
    <Button variant="ghost" size="sm" onClick={onClick} disabled={busy} className="text-primary">
      {busy ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Sparkles className="mr-2 size-4" />}
      Perbaiki dengan AI
    </Button>
  );
}
