import type { CvData, TemplateId } from "./cv-types";
import { buildLornaHtml } from "./cv-template-lorna";
import {
  buildSageHtml,
  buildMonoHtml,
  buildBennettHtml,
  buildSamiraHtml,
} from "./cv-templates-canva";

const esc = (s: string) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const nl = (s: string) =>
  esc(s)
    .split(/\n+/)
    .filter(Boolean)
    .map((line) => `<div class="line">${line.replace(/^[-•*]\s*/, "• ")}</div>`)
    .join("");

type Theme = {
  font: string;
  accent: string;
  heading: string;
  headerAlign: string;
  nameSize: string;
  nameWeight: string;
  headingTransform: string;
  headingBorder: string;
  extra: string;
};

const THEMES: Record<string, Theme> = {
  modern: {
    font: "'Helvetica Neue', Arial, sans-serif",
    accent: "#1d63d1",
    heading: "#0f2a4d",
    headerAlign: "left",
    nameSize: "26pt",
    nameWeight: "700",
    headingTransform: "uppercase",
    headingBorder: "2px solid #1d63d1",
    extra: ".name{color:#0f2a4d}",
  },
  "ats-standard": {
    font: "Arial, Helvetica, sans-serif",
    accent: "#000000",
    heading: "#000000",
    headerAlign: "left",
    nameSize: "20pt",
    nameWeight: "700",
    headingTransform: "uppercase",
    headingBorder: "1px solid #000",
    extra: "",
  },
  executive: {
    font: "Georgia, 'Times New Roman', serif",
    accent: "#12324f",
    heading: "#12324f",
    headerAlign: "center",
    nameSize: "28pt",
    nameWeight: "700",
    headingTransform: "uppercase",
    headingBorder: "1px solid #12324f",
    extra: ".header{border-bottom:3px double #12324f;padding-bottom:10px}",
  },
  corporate: {
    font: "Arial, sans-serif",
    accent: "#0b4f8a",
    heading: "#0b4f8a",
    headerAlign: "left",
    nameSize: "24pt",
    nameWeight: "700",
    headingTransform: "uppercase",
    headingBorder: "none",
    extra: "h2{background:#eef4fb;padding:4px 8px;border-radius:3px}",
  },
  professional: {
    font: "'Segoe UI', Arial, sans-serif",
    accent: "#1f4f8f",
    heading: "#1f2a37",
    headerAlign: "left",
    nameSize: "24pt",
    nameWeight: "600",
    headingTransform: "uppercase",
    headingBorder: "1px solid #d5dbe3",
    extra: "",
  },
  clean: {
    font: "Arial, sans-serif",
    accent: "#333333",
    heading: "#111111",
    headerAlign: "left",
    nameSize: "23pt",
    nameWeight: "700",
    headingTransform: "none",
    headingBorder: "1px solid #e2e2e2",
    extra: "",
  },
  elegant: {
    font: "'Palatino Linotype', Georgia, serif",
    accent: "#2f6b52",
    heading: "#22402f",
    headerAlign: "center",
    nameSize: "27pt",
    nameWeight: "400",
    headingTransform: "uppercase",
    headingBorder: "1px solid #cfd9d3",
    extra: ".name{letter-spacing:3px}",
  },
  minimal: {
    font: "Helvetica, Arial, sans-serif",
    accent: "#111111",
    heading: "#111111",
    headerAlign: "left",
    nameSize: "21pt",
    nameWeight: "600",
    headingTransform: "uppercase",
    headingBorder: "none",
    extra: "h2{letter-spacing:2px;font-size:9.5pt;color:#666}",
  },
  harvard: {
    font: "'Times New Roman', Times, serif",
    accent: "#000000",
    heading: "#000000",
    headerAlign: "center",
    nameSize: "22pt",
    nameWeight: "700",
    headingTransform: "uppercase",
    headingBorder: "1px solid #000",
    extra: "body{font-size:11pt}",
  },
  creative: {
    font: "'Helvetica Neue', Arial, sans-serif",
    accent: "#12855f",
    heading: "#0d3f2e",
    headerAlign: "left",
    nameSize: "27pt",
    nameWeight: "700",
    headingTransform: "uppercase",
    headingBorder: "2px solid #12855f",
    extra: ".header{border-left:6px solid #12855f;padding-left:14px}",
  },
};

function section(title: string, body: string) {
  if (!body.trim()) return "";
  return `<section><h2>${esc(title)}</h2>${body}</section>`;
}

function period(a: string, b: string, current?: boolean) {
  const end = current ? "Sekarang" : b;
  return [a, end].filter(Boolean).join(" – ");
}

export function buildCvHtml(cv: CvData, template: TemplateId | string): string {
  if (template === "lorna") return buildLornaHtml(cv);
  if (template === "sage") return buildSageHtml(cv);
  if (template === "mono") return buildMonoHtml(cv);
  if (template === "bennett") return buildBennettHtml(cv);
  if (template === "samira") return buildSamiraHtml(cv);
  const t = THEMES[template] ?? THEMES['modern']!;
  const p = cv.personal;
  const contacts = [p.email, p.phone, p.address, p.linkedin, p.portfolio, p.website].filter(Boolean);

  const header = `
    <div class="header">
      ${p.photo ? `<img class="photo" src="${esc(p.photo)}" alt="${esc(p.fullName)}" />` : ""}
      <div class="headtext">
        <div class="name">${esc(p.fullName || "Nama Lengkap")}</div>
        ${p.headline ? `<div class="headline">${esc(p.headline)}</div>` : ""}
        <div class="contacts">${contacts.map(esc).join(" &nbsp;•&nbsp; ")}</div>
      </div>
    </div>`;

  const body = [
    section("Ringkasan Profesional", cv.summary ? `<p>${esc(cv.summary)}</p>` : ""),
    section(
      "Pengalaman Kerja",
      cv.experience
        .map(
          (e) => `<div class="item">
            <div class="row"><span class="strong">${esc(e.position)}</span><span class="date">${esc(period(e.startDate, e.endDate, e.current))}</span></div>
            <div class="row"><span class="sub">${[e.company, e.location].filter(Boolean).map(esc).join(", ")}</span></div>
            ${e.description ? `<div class="desc">${nl(e.description)}</div>` : ""}
          </div>`,
        )
        .join(""),
    ),
    section(
      "Pendidikan",
      cv.education
        .map(
          (e) => `<div class="item">
            <div class="row"><span class="strong">${[e.degree, e.field].filter(Boolean).map(esc).join(" ")}</span><span class="date">${esc(period(e.startDate, e.endDate))}</span></div>
            <div class="row"><span class="sub">${[e.school, e.location].filter(Boolean).map(esc).join(", ")}</span></div>
            ${e.description ? `<div class="desc">${nl(e.description)}</div>` : ""}
          </div>`,
        )
        .join(""),
    ),
    section("Keahlian", cv.skills.length ? `<p>${cv.skills.map(esc).join(" • ")}</p>` : ""),
    section(
      "Bahasa",
      cv.languages.length
        ? `<p>${cv.languages.map((l) => `${esc(l.name)}${l.level ? ` (${esc(l.level)})` : ""}`).join(" • ")}</p>`
        : "",
    ),
    section(
      "Sertifikat",
      cv.certificates
        .map(
          (c) =>
            `<div class="item"><div class="row"><span class="strong">${esc(c.name)}</span><span class="date">${esc(c.date)}</span></div><div class="sub">${esc(c.issuer)}</div></div>`,
        )
        .join(""),
    ),
    section(
      "Proyek",
      cv.projects
        .map(
          (c) => `<div class="item">
            <div class="row"><span class="strong">${esc(c.name)}</span><span class="date">${esc(c.role)}</span></div>
            ${c.link ? `<div class="sub">${esc(c.link)}</div>` : ""}
            ${c.description ? `<div class="desc">${nl(c.description)}</div>` : ""}
          </div>`,
        )
        .join(""),
    ),
    section(
      "Pencapaian",
      cv.achievements
        .map(
          (c) =>
            `<div class="item"><div class="row"><span class="strong">${esc(c.title)}</span><span class="date">${esc(c.date)}</span></div>${c.description ? `<div class="desc">${nl(c.description)}</div>` : ""}</div>`,
        )
        .join(""),
    ),
    section(
      "Organisasi",
      cv.organizations
        .map(
          (c) =>
            `<div class="item"><div class="row"><span class="strong">${esc(c.role)}</span><span class="date">${esc(period(c.startDate, c.endDate))}</span></div><div class="sub">${esc(c.name)}</div>${c.description ? `<div class="desc">${nl(c.description)}</div>` : ""}</div>`,
        )
        .join(""),
    ),
    section(
      "Referensi",
      cv.references
        .map(
          (c) =>
            `<div class="item"><div class="row"><span class="strong">${esc(c.name)}</span><span class="date">${esc(c.contact)}</span></div><div class="sub">${[c.position, c.company].filter(Boolean).map(esc).join(", ")}</div></div>`,
        )
        .join(""),
    ),
  ].join("");

  return `<!doctype html>
<html lang="id"><head><meta charset="utf-8" />
<title>${esc(p.fullName || "CV")}</title>
<style>
  @page { size: A4; margin: 14mm 15mm; }
  * { box-sizing: border-box; }
  body { font-family: ${t.font}; font-size: 10.5pt; line-height: 1.45; color: #1a1a1a; margin: 0; padding: 14mm 15mm; background: #fff; }
  .header { display: flex; gap: 16px; align-items: center; text-align: ${t.headerAlign}; margin-bottom: 14px; }
  .header .headtext { flex: 1; }
  .photo { width: 78px; height: 78px; object-fit: cover; border-radius: 6px; }
  .name { font-size: ${t.nameSize}; font-weight: ${t.nameWeight}; line-height: 1.1; color: ${t.heading}; }
  .headline { font-size: 11.5pt; color: ${t.accent}; margin-top: 2px; }
  .contacts { font-size: 9.5pt; color: #444; margin-top: 6px; }
  h2 { font-size: 11pt; color: ${t.heading}; text-transform: ${t.headingTransform}; letter-spacing: .6px; margin: 16px 0 7px; padding-bottom: 3px; border-bottom: ${t.headingBorder}; }
  section:first-child h2 { margin-top: 6px; }
  p { margin: 0 0 6px; text-align: justify; }
  .item { margin-bottom: 9px; page-break-inside: avoid; }
  .row { display: flex; justify-content: space-between; gap: 12px; }
  .strong { font-weight: 700; }
  .sub { color: #444; font-size: 10pt; }
  .date { color: #555; font-size: 9.5pt; white-space: nowrap; }
  .desc { margin-top: 3px; }
  .line { margin: 1px 0; }
  ${t.extra}
</style></head>
<body>${header}${body}</body></html>`;
}
