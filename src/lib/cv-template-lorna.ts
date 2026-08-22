import type { CvData } from "./cv-types";

const esc = (s: string) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const bullets = (s: string) =>
  esc(s)
    .split(/\n+/)
    .map((l) => l.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean)
    .map((l) => `<li>${l}</li>`)
    .join("");

const period = (a: string, b: string, current?: boolean) =>
  [a, current ? "Sekarang" : b].filter(Boolean).join(" – ");

const ICONS: Record<string, string> = {
  phone:
    '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>',
  mail:
    '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>',
  globe:
    '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 0 20 15.3 15.3 0 0 1 0-20z"/></svg>',
  pin:
    '<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>',
};

function contact(icon: string, value: string) {
  if (!value) return "";
  return `<div class="cx"><span class="ic">${ICONS[icon]}</span><span>${esc(value)}</span></div>`;
}

function block(title: string, body: string) {
  if (!body.trim()) return "";
  return `<div class="sblock"><h2>${esc(title)}</h2>${body}</div>`;
}

export function buildLornaHtml(cv: CvData): string {
  const p = cv.personal;

  const sidebar = `
    <aside class="side">
      <div class="photoslot">${
        p.photo
          ? `<img class="photo" src="${esc(p.photo)}" alt="${esc(p.fullName)}" />`
          : `<div class="photo placeholder"></div>`
      }</div>
      ${block("About Me", cv.summary ? `<p class="about">${esc(cv.summary)}</p>` : "")}
      ${block(
        "Education",
        cv.education
          .map(
            (e) => `<div class="edu">
              <div class="edu-t">${[e.degree, e.field].filter(Boolean).map(esc).join(" ")}</div>
              <div class="edu-s">${esc(e.school)}</div>
              <div class="edu-d">${esc(period(e.startDate, e.endDate))}</div>
            </div>`,
          )
          .join(""),
      )}
      ${block(
        "Skills",
        cv.skills.length
          ? cv.skills
              .map(
                (s, i) => `<div class="skill"><span>${esc(s)}</span><span class="bar"><i style="width:${
                  [92, 88, 84, 80, 76, 72][i % 6]
                }%"></i></span></div>`,
              )
              .join("")
          : "",
      )}
      ${block(
        "Language",
        cv.languages.length
          ? `<ul class="langs">${cv.languages
              .map((l) => `<li>${esc(l.name)}${l.level ? ` <span class="lvl">(${esc(l.level)})</span>` : ""}</li>`)
              .join("")}</ul>`
          : "",
      )}
    </aside>`;

  const main = `
    <main class="main">
      <div class="hero">
        <div class="name">${esc(p.fullName || "Nama Lengkap")}</div>
        ${p.headline ? `<div class="role">${esc(p.headline)}</div>` : ""}
      </div>

      <div class="contacts">
        ${contact("phone", p.phone)}
        ${contact("globe", p.website || p.portfolio)}
        ${contact("mail", p.email)}
        ${contact("pin", p.address)}
      </div>

      ${
        cv.experience.length
          ? `<div class="mblock"><h2>Experience</h2>
        <div class="timeline">${cv.experience
          .map(
            (e) => `<div class="tl-item">
              <span class="node"></span>
              <div class="tl-head">
                <span class="pos">${esc(e.position)}</span>
                <span class="date">${esc(period(e.startDate, e.endDate, e.current))}</span>
              </div>
              <div class="org">${[e.company, e.location].filter(Boolean).map(esc).join(" l ")}</div>
              ${e.description ? `<ul class="desc">${bullets(e.description)}</ul>` : ""}
            </div>`,
          )
          .join("")}</div></div>`
          : ""
      }

      ${
        cv.references.length
          ? `<div class="mblock"><h2>References</h2>
        <div class="refs">${cv.references
          .map(
            (r) => `<div class="ref">
              <div class="rname">${esc(r.name)}</div>
              <div class="rrole">${[r.company, r.position].filter(Boolean).map(esc).join(" / ")}</div>
              ${r.contact ? `<div class="rc"><b>Kontak:</b> ${esc(r.contact)}</div>` : ""}
            </div>`,
          )
          .join("")}</div></div>`
          : ""
      }

      ${
        cv.certificates.length || cv.projects.length || cv.achievements.length || cv.organizations.length
          ? `<div class="mblock"><h2>Additional</h2>
            ${cv.certificates
              .map(
                (c) =>
                  `<div class="extra"><span class="pos">${esc(c.name)}</span><span class="date">${esc(c.date)}</span><div class="org">${esc(c.issuer)}</div></div>`,
              )
              .join("")}
            ${cv.projects
              .map(
                (c) =>
                  `<div class="extra"><span class="pos">${esc(c.name)}</span><span class="date">${esc(c.role)}</span>${c.description ? `<ul class="desc">${bullets(c.description)}</ul>` : ""}</div>`,
              )
              .join("")}
            ${cv.achievements
              .map(
                (c) =>
                  `<div class="extra"><span class="pos">${esc(c.title)}</span><span class="date">${esc(c.date)}</span>${c.description ? `<ul class="desc">${bullets(c.description)}</ul>` : ""}</div>`,
              )
              .join("")}
            ${cv.organizations
              .map(
                (c) =>
                  `<div class="extra"><span class="pos">${esc(c.role)}</span><span class="date">${esc(period(c.startDate, c.endDate))}</span><div class="org">${esc(c.name)}</div></div>`,
              )
              .join("")}
          </div>`
          : ""
      }
    </main>`;

  return `<!doctype html>
<html lang="id"><head><meta charset="utf-8" />
<title>${esc(p.fullName || "CV")}</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  body { margin: 0; background: #fff; color: #232228; font-family: 'Helvetica Neue', Arial, sans-serif; font-size: 9pt; line-height: 1.5; }
  .sheet { display: flex; min-height: 297mm; }
  .side { width: 36.5%; background: #E8E8E7; padding: 0 16px 22px; }
  .main { width: 63.5%; padding: 0 20px 22px 18px; }

  .photoslot { height: 118px; position: relative; }
  .photo { position: absolute; top: 20px; left: 8px; width: 122px; height: 122px; border-radius: 50%; object-fit: cover; border: 4px solid #fff; z-index: 2; }
  .photo.placeholder { background: #cfcfce; }

  .hero { background: #242329; color: #fff; margin: 22px -20px 0 -34px; padding: 22px 20px 22px 96px; }
  .name { font-size: 23pt; font-weight: 800; letter-spacing: 1px; line-height: 1.1; text-transform: uppercase; }
  .role { margin-top: 6px; font-size: 10.5pt; letter-spacing: 3px; text-transform: capitalize; color: #e6e6e6; }

  .contacts { display: flex; flex-wrap: wrap; gap: 8px 14px; margin: 16px 0 4px; }
  .cx { display: flex; align-items: flex-start; gap: 7px; width: calc(50% - 7px); font-size: 8.5pt; }
  .ic { flex: 0 0 auto; width: 17px; height: 17px; border-radius: 3px; background: #242329; display: inline-flex; align-items: center; justify-content: center; }
  .ic svg { width: 10px; height: 10px; }

  h2 { font-size: 12pt; font-weight: 800; letter-spacing: 3px; text-transform: uppercase; margin: 0 0 8px; }
  .sblock { margin-top: 20px; }
  .sblock h2 { position: relative; padding-right: 26px; }
  .sblock h2::after { content: ""; position: absolute; right: 0; bottom: 7px; width: 22px; height: 1px; background: #242329; }
  .mblock { margin-top: 18px; }
  .mblock h2 { display: flex; align-items: center; gap: 10px; }
  .mblock h2::after { content: ""; flex: 1; height: 1px; background: #b9b9b8; }

  .about { margin: 0; text-align: justify; }
  .edu { margin-bottom: 10px; }
  .edu-t { font-weight: 700; }
  .edu-d { color: #4a4a4a; }

  .skill { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 7px; }
  .bar { width: 74px; height: 3px; background: #c9c9c8; border-radius: 2px; }
  .bar i { display: block; height: 3px; background: #242329; border-radius: 2px; }
  .langs { margin: 0; padding-left: 16px; }
  .langs li { margin-bottom: 3px; }
  .lvl { color: #555; }

  .timeline { position: relative; padding-left: 18px; }
  .timeline::before { content: ""; position: absolute; left: 4px; top: 5px; bottom: 6px; width: 1px; background: #cfcfce; }
  .tl-item { position: relative; margin-bottom: 13px; page-break-inside: avoid; }
  .node { position: absolute; left: -18px; top: 3px; width: 9px; height: 9px; border: 1.5px solid #242329; border-radius: 50%; background: #fff; }
  .tl-head { display: flex; justify-content: space-between; gap: 12px; }
  .pos { font-weight: 700; font-size: 10pt; }
  .date { font-style: italic; color: #444; white-space: nowrap; font-size: 8.5pt; }
  .org { color: #333; font-size: 8.8pt; }
  .desc { margin: 4px 0 0; padding-left: 15px; }
  .desc li { margin-bottom: 2px; }

  .refs { display: flex; gap: 22px; }
  .ref { flex: 1; }
  .rname { font-weight: 700; font-size: 10pt; }
  .rrole { color: #333; }
  .rc { margin-top: 3px; font-size: 8.5pt; }
  .extra { margin-bottom: 9px; }
  .extra .date { float: right; }
</style></head>
<body><div class="sheet">${sidebar}${main}</div></body></html>`;
}
