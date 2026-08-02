import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from "docx";
import type { CvData } from "./cv-types";
import { buildCvHtml } from "./cv-html";

export function exportPdf(cv: CvData, template: string) {
  const html = buildCvHtml(cv, template);
  const frame = document.createElement("iframe");
  frame.style.position = "fixed";
  frame.style.right = "-10000px";
  frame.style.width = "210mm";
  frame.style.height = "297mm";
  document.body.appendChild(frame);
  const doc = frame.contentDocument;
  if (!doc) return;
  doc.open();
  doc.write(html);
  doc.close();
  const run = () => {
    frame.contentWindow?.focus();
    frame.contentWindow?.print();
    setTimeout(() => frame.remove(), 1500);
  };
  if (frame.contentWindow?.document.readyState === "complete") setTimeout(run, 300);
  else frame.onload = () => setTimeout(run, 300);
}

const h = (text: string) =>
  new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 220, after: 90 },
    children: [new TextRun({ text: text.toUpperCase(), bold: true, size: 24 })],
  });

const t = (text: string, opts: { bold?: boolean; italics?: boolean; size?: number } = {}) =>
  new Paragraph({
    spacing: { after: 40 },
    children: [
      new TextRun({ text, bold: opts.bold ?? false, italics: opts.italics ?? false, size: opts.size ?? 21 }),
    ],
  });

export async function exportDocx(cv: CvData) {
  const p = cv.personal;
  const children: Paragraph[] = [
    new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { after: 60 },
      children: [new TextRun({ text: p.fullName || "Nama Lengkap", bold: true, size: 40 })],
    }),
  ];
  if (p.headline) children.push(t(p.headline, { size: 24 }));
  const contacts = [p.email, p.phone, p.address, p.linkedin, p.portfolio, p.website].filter(Boolean);
  if (contacts.length) children.push(t(contacts.join(" | "), { size: 19 }));

  if (cv.summary) {
    children.push(h("Professional Summary"));
    children.push(t(cv.summary));
  }
  if (cv.experience.length) {
    children.push(h("Work Experience"));
    cv.experience.forEach((e) => {
      children.push(t(`${e.position} — ${e.company}`, { bold: true }));
      children.push(
        t(
          [e.location, `${e.startDate} - ${e.current ? "Present" : e.endDate}`].filter(Boolean).join(" | "),
          { italics: true, size: 19 },
        ),
      );
      e.description
        .split(/\n+/)
        .filter(Boolean)
        .forEach((line) => children.push(t(`• ${line.replace(/^[-•*]\s*/, "")}`)));
    });
  }
  if (cv.education.length) {
    children.push(h("Education"));
    cv.education.forEach((e) => {
      children.push(t(`${e.degree} ${e.field}`.trim(), { bold: true }));
      children.push(t(`${e.school} | ${e.startDate} - ${e.endDate}`, { italics: true, size: 19 }));
      if (e.description) children.push(t(e.description));
    });
  }
  if (cv.skills.length) {
    children.push(h("Skills"));
    children.push(t(cv.skills.join(", ")));
  }
  if (cv.languages.length) {
    children.push(h("Languages"));
    children.push(t(cv.languages.map((l) => `${l.name} (${l.level})`).join(", ")));
  }
  if (cv.certificates.length) {
    children.push(h("Certifications"));
    cv.certificates.forEach((c) => children.push(t(`${c.name} — ${c.issuer} ${c.date}`)));
  }
  if (cv.projects.length) {
    children.push(h("Projects"));
    cv.projects.forEach((c) => {
      children.push(t(`${c.name}${c.role ? ` — ${c.role}` : ""}`, { bold: true }));
      if (c.description) children.push(t(c.description));
    });
  }
  if (cv.achievements.length) {
    children.push(h("Achievements"));
    cv.achievements.forEach((c) => children.push(t(`• ${c.title} ${c.description}`)));
  }
  if (cv.organizations.length) {
    children.push(h("Organizations"));
    cv.organizations.forEach((c) => children.push(t(`${c.role} — ${c.name} (${c.startDate} - ${c.endDate})`)));
  }
  if (cv.references.length) {
    children.push(h("References"));
    cv.references.forEach((c) => children.push(t(`${c.name}, ${c.position} ${c.company} — ${c.contact}`)));
  }

  const doc = new Document({ sections: [{ children }] });
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${(p.fullName || "CV").replace(/\s+/g, "_")}_CV.docx`;
  a.click();
  URL.revokeObjectURL(url);
}

/** Extract raw text from an uploaded PDF or DOCX file in the browser. */
export async function extractFileText(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  if (name.endsWith(".docx")) {
    const mammoth = await import("mammoth/mammoth.browser");
    const buffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer: buffer });
    return result.value;
  }
  if (name.endsWith(".pdf")) {
    const pdfjs = await import("pdfjs-dist");
    const workerSrc = (await import("pdfjs-dist/build/pdf.worker.min.mjs?url")).default;
    pdfjs.GlobalWorkerOptions.workerSrc = workerSrc;
    const data = new Uint8Array(await file.arrayBuffer());
    const pdf = await pdfjs.getDocument({ data }).promise;
    let text = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      text +=
        content.items
          .map((item) => ("str" in item ? item.str : ""))
          .join(" ") + "\n";
    }
    return text;
  }
  throw new Error("Format file tidak didukung. Gunakan PDF atau DOCX.");
}

export function validateUpload(file: File) {
  const name = file.name.toLowerCase();
  if (!name.endsWith(".pdf") && !name.endsWith(".docx")) {
    return "Hanya file PDF dan DOCX yang didukung.";
  }
  if (file.size > 10 * 1024 * 1024) return "Ukuran file maksimal 10 MB.";
  return null;
}
