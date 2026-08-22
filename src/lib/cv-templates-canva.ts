import type { CvData } from "./cv-types";

const esc = (s: string) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const lines = (s: string) =>
  esc(s)
    .split(/\n+/)
    .map((l) => l.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);

const bullets = (s: string) => lines(s).map((l) => `<li>${l}</li>`).join("");

const period = (a: string, b: string, current?: boolean) =>
  [a, current ? "Sekarang" : b].filter(Boolean).join(" – ");

const ICON = (stroke: string) => ({
  phone: `<svg viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
  mail: `<svg viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>`,
  globe: `<svg viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 0 20 15.3 15.3 0 0 1 0-20z"/></svg>`,
  pin: `<svg viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>`,
});

const doc = (title: string, css: string, body: string) => `<!doctype html>
<html lang="id"><head><meta charset="utf-8" />
<title>${esc(title || "CV")}</title>
<style>
  @page { size: A4; margin: 0; }
  * { box-sizing: border-box; }
  ${css}
</style></head>
<body>${body}</body></html>`;

/* ------------------------------------------------------------------ */
/* 1. Sage — Modern Hijau (Manajer Sosial Media)                       */
/* ------------------------------------------------------------------ */
export function buildSageHtml(cv: CvData): string {
  const p = cv.personal;
  const ic = ICON("#24402f");
  const pill = (icon: keyof typeof ic, v: string) =>
    v ? `<span class="pill"><i class="ic">${ic[icon]}</i>${esc(v)}</span>` : "";

  const left = `
    <div class="lname">${esc(p.fullName || "Nama Lengkap")}</div>
    ${p.headline ? `<div class="ltag">${esc(p.headline)}</div>` : ""}
    ${cv.summary ? `<div class="lsec"><h2>Tentang Saya</h2><p>${esc(cv.summary)}</p></div>` : ""}
    ${
      cv.experience.length
        ? `<div class="lsec"><h2>Pengalaman</h2>${cv.experience
            .map(
              (e) => `<div class="xp"><span class="dia">✦</span>
                <div class="xt">${esc(e.position)}</div>
                <div class="xd">${esc(period(e.startDate, e.endDate, e.current))}</div>
                <div class="xo">${[e.company, e.location].filter(Boolean).map(esc).join(", ")}</div>
                ${e.description ? `<div class="xdesc">${lines(e.description).map((l) => `<div>${l}</div>`).join("")}</div>` : ""}
              </div>`,
            )
            .join("")}</div>`
        : ""
    }`;

  const right = `
    <div class="panel">
      ${
        cv.education.length
          ? `<h2 class="ph">Pendidikan</h2>${cv.education
              .map(
                (e) => `<div class="pe"><span class="dia">✦</span>
                  <div class="pt">${esc(e.school)}</div>
                  <div class="pd">${esc(period(e.startDate, e.endDate))}</div>
                  <div class="pf">${[e.degree, e.field].filter(Boolean).map(esc).join(" ")}</div>
                </div>`,
              )
              .join("")}`
          : ""
      }
      ${
        cv.skills.length
          ? `<h2 class="ph">Keahlian</h2><div class="chips">${cv.skills
              .map((s) => `<span class="chip">${esc(s)}</span>`)
              .join("")}</div>`
          : ""
      }
      ${
        cv.languages.length
          ? `<h2 class="ph">Bahasa</h2><div class="chips">${cv.languages
              .map((l) => `<span class="chip">${esc(l.name)}${l.level ? ` – ${esc(l.level)}` : ""}</span>`)
              .join("")}</div>`
          : ""
      }
    </div>`;

  const css = `
  html, body { background:#e7efe2; }
  body { margin:0; color:#24402f; font-family:'Helvetica Neue', Arial, sans-serif; font-size:8.8pt; line-height:1.5; }
  .sheet { min-height:297mm; background:#e7efe2; padding:16mm 12mm 14mm; }
  .top { display:flex; flex-wrap:wrap; gap:8px; border-bottom:1px solid #b8ccb4; padding-bottom:12px; margin-bottom:16px; }
  .pill { display:inline-flex; align-items:center; gap:6px; border:1px solid #6f8f77; border-radius:999px; padding:4px 12px; font-size:8pt; }
  .ic { width:14px; height:14px; border-radius:50%; background:#24402f; display:inline-flex; align-items:center; justify-content:center; }
  .ic svg { width:8px; height:8px; stroke:#e7efe2; }
  .cols { display:flex; gap:18px; }
  .left { width:56%; }
  .right { width:44%; }
  .lname { font-size:32pt; font-weight:800; line-height:1.02; letter-spacing:-1px; }
  .ltag { display:inline-block; margin-top:12px; border:1px solid #4e7862; border-radius:999px; padding:6px 16px; letter-spacing:3px; text-transform:uppercase; font-size:8pt; }
  .lsec { margin-top:20px; }
  h2 { font-size:14pt; font-weight:800; margin:0 0 8px; }
  .lsec p { margin:0; text-align:justify; }
  .xp { position:relative; padding-left:16px; margin-bottom:12px; page-break-inside:avoid; }
  .dia { position:absolute; left:0; top:0; color:#4e7862; font-size:8pt; }
  .xt { font-weight:700; }
  .xd { color:#456b57; font-size:8pt; }
  .xo { font-size:8pt; }
  .xdesc { font-style:italic; margin-top:3px; }
  .panel { background:#4e7862; color:#f2f7ef; border-radius:80px 80px 14px 14px; padding:26px 20px; }
  .panel .ph { font-size:13pt; margin:16px 0 8px; }
  .panel .ph:first-child { margin-top:0; }
  .pe { position:relative; padding-left:16px; margin-bottom:10px; }
  .pe .dia { color:#cfe3d3; }
  .pt { font-weight:700; }
  .pd { font-size:8pt; color:#dfeade; }
  .pf { font-style:italic; font-size:8pt; color:#cfe0cd; }
  .chips { display:flex; flex-wrap:wrap; gap:6px; }
  .chip { background:#f2f7ef; color:#24402f; border-radius:999px; padding:4px 12px; font-size:8pt; }
  `;

  const body = `<div class="sheet">
    <div class="top">${pill("phone", p.phone)}${pill("mail", p.email)}${pill("pin", p.address)}${pill(
      "globe",
      p.website || p.portfolio || p.linkedin,
    )}</div>
    <div class="cols"><div class="left">${left}</div><div class="right">${right}</div></div>
  </div>`;
  return doc(p.fullName, css, body);
}

/* ------------------------------------------------------------------ */
/* 2. Mono Marketing — hitam putih minimalis                            */
/* ------------------------------------------------------------------ */
export function buildMonoHtml(cv: CvData): string {
  const p = cv.personal;
  const ic = ICON("#111");
  const row = (icon: keyof typeof ic, v: string) =>
    v ? `<div class="cx"><i>${ic[icon]}</i><span>${esc(v)}</span></div>` : "";
  const sec = (t: string, b: string) => (b.trim() ? `<section><h2>${esc(t)}</h2>${b}</section>` : "");

  const css = `
  body { margin:0; background:#fff; color:#141414; font-family:Arial, Helvetica, sans-serif; font-size:9.2pt; line-height:1.5; }
  .sheet { min-height:297mm; padding:16mm 15mm; }
  .head { display:flex; gap:18px; align-items:flex-start; }
  .htext { flex:1; }
  .name { font-size:24pt; font-weight:800; letter-spacing:.5px; text-transform:uppercase; }
  .role { font-size:10pt; letter-spacing:2px; text-transform:uppercase; color:#444; margin-top:2px; }
  .photo { width:78px; height:92px; object-fit:cover; }
  .cx { display:flex; align-items:center; gap:8px; margin-top:7px; font-size:9pt; }
  .cx i { width:13px; height:13px; display:inline-flex; }
  .cx svg { width:13px; height:13px; }
  h2 { font-size:9.5pt; font-weight:700; letter-spacing:4px; text-transform:uppercase; margin:0 0 6px; }
  section { margin-top:16px; border-top:1px solid #111; padding-top:10px; }
  section:first-of-type { border-top:0; }
  p { margin:0; text-align:justify; }
  .job { margin-bottom:9px; page-break-inside:avoid; }
  .jt { font-weight:700; }
  ul { margin:4px 0 0; padding-left:16px; }
  li { margin-bottom:2px; }
  .two { column-count:2; column-gap:22px; }
  `;

  const body = `<div class="sheet">
    <div class="head">
      <div class="htext">
        <div class="name">${esc(p.fullName || "Nama Lengkap")}</div>
        ${p.headline ? `<div class="role">${esc(p.headline)}</div>` : ""}
        ${row("phone", p.phone)}${row("mail", p.email)}${row("pin", p.address)}${row("globe", p.website || p.portfolio || p.linkedin)}
      </div>
      ${p.photo ? `<img class="photo" src="${esc(p.photo)}" alt="${esc(p.fullName)}" />` : ""}
    </div>
    ${sec("Profil", cv.summary ? `<p>${esc(cv.summary)}</p>` : "")}
    ${sec(
      "Pengalaman Kerja",
      cv.experience
        .map(
          (e) => `<div class="job"><div class="jt">${[e.position, e.company].filter(Boolean).map(esc).join(" di ")} – ${esc(
            period(e.startDate, e.endDate, e.current),
          )}</div>${e.description ? `<ul>${bullets(e.description)}</ul>` : ""}</div>`,
        )
        .join(""),
    )}
    ${sec(
      "Pendidikan",
      cv.education.length
        ? `<ul>${cv.education
            .map(
              (e) =>
                `<li>${[e.degree, e.field, e.school].filter(Boolean).map(esc).join(" ")} ${esc(period(e.startDate, e.endDate))}</li>`,
            )
            .join("")}</ul>`
        : "",
    )}
    ${sec(
      "Pelatihan",
      cv.certificates.length || cv.skills.length
        ? `<ul class="two">${[
            ...cv.certificates.map((c) => [c.name, c.issuer].filter(Boolean).join(" – ")),
            ...cv.skills,
          ]
            .map((s) => `<li>${esc(s)}</li>`)
            .join("")}</ul>`
        : "",
    )}
    ${sec(
      "Bahasa",
      cv.languages.length
        ? `<ul>${cv.languages
            .map((l) => `<li>${esc(l.name)}${l.level ? ` – ${esc(l.level)}` : ""}</li>`)
            .join("")}</ul>`
        : "",
    )}
    ${sec(
      "Organisasi & Pencapaian",
      [
        ...cv.organizations.map(
          (o) => `<div class="job"><div class="jt">${esc(o.role)} – ${esc(o.name)}</div>${o.description ? `<ul>${bullets(o.description)}</ul>` : ""}</div>`,
        ),
        ...cv.achievements.map(
          (a) => `<div class="job"><div class="jt">${esc(a.title)} ${esc(a.date)}</div>${a.description ? `<ul>${bullets(a.description)}</ul>` : ""}</div>`,
        ),
      ].join(""),
    )}
  </div>`;
  return doc(p.fullName, css, body);
}

/* ------------------------------------------------------------------ */
/* 3. Bennett — sidebar gelap + header bar hitam                        */
/* ------------------------------------------------------------------ */
export function buildBennettHtml(cv: CvData): string {
  const p = cv.personal;
  const ic = ICON("#2b2f38");
  const row = (icon: keyof typeof ic, v: string) =>
    v ? `<div class="cx"><i class="ic">${ic[icon]}</i><span>${esc(v)}</span></div>` : "";
  const bar = (t: string, b: string) =>
    b.trim() ? `<div class="mb"><div class="barh"><span class="tri">▸</span>${esc(t)}</div>${b}</div>` : "";

  const css = `
  body { margin:0; background:#f1f0ee; color:#1c1c1c; font-family:'Helvetica Neue', Arial, sans-serif; font-size:8.8pt; line-height:1.5; }
  .sheet { display:flex; min-height:297mm; gap:0; }
  .side { width:33%; background:#2b2f38; color:#f2f2f2; padding:22px 16px 40px; border-radius:0 0 90px 0; }
  .main { width:67%; padding:26px 20px 24px 18px; }
  .photo { display:block; width:118px; height:118px; border-radius:50%; object-fit:cover; margin:0 auto 18px; border:3px solid #f1f0ee; }
  .ph { background:#f1f0ee; color:#2b2f38; text-align:center; font-weight:700; letter-spacing:2px; text-transform:uppercase; border-radius:999px; padding:5px 10px; margin:18px 0 10px; font-size:9pt; }
  .ph:first-of-type { margin-top:0; }
  .fld { margin-bottom:7px; }
  .fld b { display:block; }
  .fld span { color:#c9ccd2; }
  .cx { display:flex; align-items:center; gap:8px; margin-bottom:7px; }
  .ic { width:16px; height:16px; border-radius:50%; background:#f1f0ee; display:inline-flex; align-items:center; justify-content:center; flex:0 0 auto; }
  .ic svg { width:9px; height:9px; }
  .name { font-size:22pt; font-weight:800; letter-spacing:1px; text-transform:uppercase; }
  .role { font-style:italic; font-size:12pt; margin-top:2px; color:#333; }
  .mb { margin-top:16px; }
  .barh { background:#1c1c1c; color:#fff; font-weight:700; letter-spacing:2px; text-transform:uppercase; padding:5px 12px; margin-bottom:8px; font-size:9.5pt; }
  .tri { margin-right:8px; font-size:7pt; }
  p { margin:0; text-align:justify; }
  .er { display:flex; justify-content:space-between; gap:12px; border-bottom:1px solid #dcdad6; padding:4px 0; }
  .jt { font-weight:700; margin-top:6px; }
  ul { margin:3px 0 0; padding-left:16px; }
  li { margin-bottom:2px; }
  `;

  const side = `<aside class="side">
    ${p.photo ? `<img class="photo" src="${esc(p.photo)}" alt="${esc(p.fullName)}" />` : ""}
    ${
      p.address || p.headline
        ? `<div class="ph">Data Diri</div>
      ${p.headline ? `<div class="fld"><b>Posisi</b><span>${esc(p.headline)}</span></div>` : ""}
      ${p.address ? `<div class="fld"><b>Domisili</b><span>${esc(p.address)}</span></div>` : ""}`
        : ""
    }
    ${
      p.phone || p.email
        ? `<div class="ph">Kontak</div>${row("phone", p.phone)}${row("mail", p.email)}${row("pin", p.address)}`
        : ""
    }
    ${
      p.linkedin || p.portfolio || p.website
        ? `<div class="ph">Sosial Media</div>${row("globe", p.linkedin)}${row("globe", p.portfolio)}${row("globe", p.website)}`
        : ""
    }
    ${
      cv.languages.length
        ? `<div class="ph">Bahasa</div>${cv.languages
            .map((l) => `<div class="fld"><b>${esc(l.name)}</b><span>${esc(l.level)}</span></div>`)
            .join("")}`
        : ""
    }
  </aside>`;

  const main = `<main class="main">
    <div class="name">${esc(p.fullName || "Nama Lengkap")}</div>
    ${p.headline ? `<div class="role">${esc(p.headline)}</div>` : ""}
    ${bar("Tentang Saya", cv.summary ? `<p>${esc(cv.summary)}</p>` : "")}
    ${bar(
      "Pendidikan",
      cv.education
        .map(
          (e) =>
            `<div class="er"><span>${[e.degree, e.field, e.school].filter(Boolean).map(esc).join(" ")}</span><span>${esc(period(e.startDate, e.endDate))}</span></div>`,
        )
        .join(""),
    )}
    ${bar(
      "Pengalaman Kerja",
      cv.experience
        .map(
          (e) =>
            `<div class="jt">${esc(e.company || e.position)} <span style="font-weight:400;font-style:italic">${esc(period(e.startDate, e.endDate, e.current))}</span></div>${
              e.description ? `<ul>${bullets(e.description)}</ul>` : ""
            }`,
        )
        .join(""),
    )}
    ${bar(
      "Kemampuan",
      cv.skills.length ? `<ul>${cv.skills.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` : "",
    )}
    ${bar(
      "Sertifikat & Pencapaian",
      [
        ...cv.certificates.map((c) => `<li>${[c.name, c.issuer, c.date].filter(Boolean).map(esc).join(" – ")}</li>`),
        ...cv.achievements.map((a) => `<li>${[a.title, a.date].filter(Boolean).map(esc).join(" – ")}</li>`),
      ].length
        ? `<ul>${[
            ...cv.certificates.map((c) => `<li>${[c.name, c.issuer, c.date].filter(Boolean).map(esc).join(" – ")}</li>`),
            ...cv.achievements.map((a) => `<li>${[a.title, a.date].filter(Boolean).map(esc).join(" – ")}</li>`),
          ].join("")}</ul>`
        : "",
    )}
  </main>`;

  return doc(p.fullName, css, `<div class="sheet">${side}${main}</div>`);
}

/* ------------------------------------------------------------------ */
/* 4. Samira — putih netral minimalis dua kolom                         */
/* ------------------------------------------------------------------ */
export function buildSamiraHtml(cv: CvData): string {
  const p = cv.personal;
  const ic = ICON("#fff");
  const row = (icon: keyof typeof ic, v: string) =>
    v ? `<div class="cx"><i class="ic">${ic[icon]}</i><span>${esc(v)}</span></div>` : "";
  const blk = (t: string, b: string) => (b.trim() ? `<div class="blk"><h2>${esc(t)}</h2>${b}</div>` : "");

  const css = `
  body { margin:0; background:#fff; color:#2a2a2a; font-family:'Helvetica Neue', Arial, sans-serif; font-size:8.8pt; line-height:1.55; }
  .sheet { min-height:297mm; padding:16mm 14mm; }
  .head { display:flex; align-items:center; gap:16px; }
  .htext { flex:1; }
  .name { font-size:26pt; font-weight:700; letter-spacing:7px; line-height:1.15; text-transform:uppercase; }
  .role { margin-top:8px; letter-spacing:5px; text-transform:uppercase; font-size:8.5pt; color:#555; }
  .photo { width:82px; height:82px; border-radius:50%; object-fit:cover; }
  .rule { border-top:1px solid #2a2a2a; margin:14px 0 16px; }
  h2 { font-size:10pt; font-weight:700; letter-spacing:2px; text-transform:uppercase; margin:0 0 8px; }
  .profil p { margin:0; text-align:justify; }
  .cols { display:flex; gap:20px; margin-top:18px; }
  .lcol { width:36%; border-right:1px solid #d8d8d8; padding-right:18px; }
  .rcol { width:64%; }
  .blk { margin-bottom:18px; }
  .cx { display:flex; align-items:center; gap:9px; margin-bottom:8px; }
  .ic { width:17px; height:17px; border-radius:50%; background:#2a2a2a; display:inline-flex; align-items:center; justify-content:center; flex:0 0 auto; }
  .ic svg { width:9px; height:9px; }
  .ed b { display:block; }
  .ed span { color:#555; }
  ul { margin:0; padding-left:15px; }
  li { margin-bottom:3px; }
  .job { margin-bottom:11px; page-break-inside:avoid; }
  .jt { font-weight:700; }
  `;

  const body = `<div class="sheet">
    <div class="head">
      <div class="htext">
        <div class="name">${esc(p.fullName || "Nama Lengkap")}</div>
        ${p.headline ? `<div class="role">${esc(p.headline)}</div>` : ""}
      </div>
      ${p.photo ? `<img class="photo" src="${esc(p.photo)}" alt="${esc(p.fullName)}" />` : ""}
    </div>
    <div class="rule"></div>
    ${cv.summary ? `<div class="profil"><h2>Profil</h2><p>${esc(cv.summary)}</p></div>` : ""}
    <div class="cols">
      <div class="lcol">
        ${blk("Kontak", `${row("phone", p.phone)}${row("globe", p.website || p.portfolio || p.linkedin)}${row("mail", p.email)}${row("pin", p.address)}`)}
        ${blk(
          "Pendidikan",
          cv.education
            .map(
              (e) =>
                `<div class="ed" style="margin-bottom:8px"><b>${[e.school, e.endDate].filter(Boolean).map(esc).join(" | ")}</b><span>${[e.degree, e.field].filter(Boolean).map(esc).join(" ")}</span></div>`,
            )
            .join(""),
        )}
        ${blk("Kemampuan", cv.skills.length ? `<ul>${cv.skills.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>` : "")}
        ${blk(
          "Bahasa",
          cv.languages.length
            ? `<ul>${cv.languages.map((l) => `<li>${esc(l.name)}${l.level ? ` – ${esc(l.level)}` : ""}</li>`).join("")}</ul>`
            : "",
        )}
      </div>
      <div class="rcol">
        ${blk(
          "Pengalaman",
          cv.experience
            .map(
              (e) => `<div class="job"><div class="jt">${[e.position, e.company].filter(Boolean).map(esc).join(" – ")} (${esc(
                period(e.startDate, e.endDate, e.current),
              )})</div>${e.description ? `<ul>${bullets(e.description)}</ul>` : ""}</div>`,
            )
            .join(""),
        )}
        ${blk(
          "Kursus & Sertifikat",
          cv.certificates.length
            ? `<ul>${cv.certificates
                .map((c) => `<li>${[c.name, c.issuer, c.date].filter(Boolean).map(esc).join(" – ")}</li>`)
                .join("")}</ul>`
            : "",
        )}
        ${blk(
          "Proyek",
          cv.projects
            .map(
              (c) => `<div class="job"><div class="jt">${[c.name, c.role].filter(Boolean).map(esc).join(" – ")}</div>${
                c.description ? `<ul>${bullets(c.description)}</ul>` : ""
              }</div>`,
            )
            .join(""),
        )}
        ${blk(
          "Organisasi",
          cv.organizations
            .map(
              (o) => `<div class="job"><div class="jt">${esc(o.role)} – ${esc(o.name)} (${esc(period(o.startDate, o.endDate))})</div>${
                o.description ? `<ul>${bullets(o.description)}</ul>` : ""
              }</div>`,
            )
            .join(""),
        )}
        ${blk(
          "Referensi",
          cv.references
            .map(
              (r) =>
                `<div class="job"><div class="jt">${esc(r.name)}</div><div>${[r.position, r.company].filter(Boolean).map(esc).join(", ")}</div><div>${esc(r.contact)}</div></div>`,
            )
            .join(""),
        )}
      </div>
    </div>
  </div>`;
  return doc(p.fullName, css, body);
}
