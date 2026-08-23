export type Experience = {
  id: string;
  position: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current?: boolean;
  description: string;
};

export type Education = {
  id: string;
  school: string;
  degree: string;
  field: string;
  location: string;
  startDate: string;
  endDate: string;
  description: string;
};

export type LanguageItem = { id: string; name: string; level: string };
export type Certificate = { id: string; name: string; issuer: string; date: string };
export type ProjectItem = {
  id: string;
  name: string;
  role: string;
  link: string;
  description: string;
};
export type Achievement = { id: string; title: string; date: string; description: string };
export type Organization = {
  id: string;
  name: string;
  role: string;
  startDate: string;
  endDate: string;
  description: string;
};
export type ReferenceItem = {
  id: string;
  name: string;
  position: string;
  company: string;
  contact: string;
};

export type CvData = {
  personal: {
    fullName: string;
    headline: string;
    photo: string;
    email: string;
    phone: string;
    linkedin: string;
    portfolio: string;
    website: string;
    address: string;
  };
  summary: string;
  experience: Experience[];
  education: Education[];
  skills: string[];
  languages: LanguageItem[];
  certificates: Certificate[];
  projects: ProjectItem[];
  achievements: Achievement[];
  organizations: Organization[];
  references: ReferenceItem[];
};

export const TEMPLATES = [
  { id: "modern", name: "Modern", desc: "Aksen biru, bersih, cocok untuk semua industri" },
  { id: "ats-standard", name: "ATS Standard", desc: "Paling aman untuk sistem ATS" },
  { id: "executive", name: "Executive", desc: "Berwibawa untuk posisi senior" },
  { id: "corporate", name: "Corporate", desc: "Formal dan terstruktur" },
  { id: "professional", name: "Professional", desc: "Seimbang dan mudah dibaca" },
  { id: "clean", name: "Clean", desc: "Tanpa hiasan, fokus konten" },
  { id: "elegant", name: "Elegant", desc: "Tipografi serif yang halus" },
  { id: "minimal", name: "Minimal", desc: "Ruang putih maksimal" },
  { id: "harvard", name: "Harvard Style", desc: "Format akademik klasik" },
  { id: "creative", name: "Creative", desc: "Aksen hijau, tetap ramah ATS" },
  {
    id: "lorna",
    name: "Modern Professional — Lorna",
    desc: "Dua kolom, sidebar abu-abu, header gelap, timeline pengalaman",
  },
  {
    id: "sage",
    name: "Modern Hijau — Sage",
    desc: "Nuansa hijau sage, kontak pill, panel keahlian melengkung",
  },
  {
    id: "mono",
    name: "Mono Marketing",
    desc: "Hitam putih minimalis, garis pemisah tegas, sangat ramah ATS",
  },
  {
    id: "bennett",
    name: "Bennett Sidebar",
    desc: "Sidebar gelap dengan foto bulat dan judul bar hitam",
  },
  {
    id: "samira",
    name: "Netral Minimalis — Samira",
    desc: "Putih bersih, nama berspasi lebar, dua kolom rapi",
  },
] as const;

export type TemplateId = (typeof TEMPLATES)[number]["id"];

export const uid = () => Math.random().toString(36).slice(2, 10);

/** Skill disimpan sebagai teks "Nama (4/5)"; level 0 berarti tanpa rating. */
export function parseSkill(raw: string): { name: string; level: number } {
  const m = /^(.*?)\s*\((\d)\s*\/\s*5\)\s*$/.exec(raw.trim());
  if (m) return { name: (m[1] ?? "").trim(), level: Math.min(5, Math.max(0, Number(m[2]))) };
  return { name: raw.trim(), level: 0 };
}

export function formatSkill(name: string, level: number): string {
  const n = name.trim();
  return level > 0 ? `${n} (${level}/5)` : n;
}

export function emptyCv(): CvData {
  return {
    personal: {
      fullName: "",
      headline: "",
      photo: "",
      email: "",
      phone: "",
      linkedin: "",
      portfolio: "",
      website: "",
      address: "",
    },
    summary: "",
    experience: [],
    education: [],
    skills: [],
    languages: [],
    certificates: [],
    projects: [],
    achievements: [],
    organizations: [],
    references: [],
  };
}

/** Merge unknown/partial data (e.g. AI parsed) into a complete CvData shape. */
export function normalizeCv(input: unknown): CvData {
  const raw = (input ?? {}) as Record<string, unknown>;
  const personal = (raw['personal'] ?? {}) as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" ? v : v == null ? "" : String(v));
  const arr = <T,>(v: unknown, map: (item: Record<string, unknown>) => T): T[] =>
    Array.isArray(v) ? v.map((i) => map((i ?? {}) as Record<string, unknown>)) : [];

  return {
    personal: {
      fullName: str(personal['fullName']),
      headline: str(personal['headline']),
      photo: str(personal['photo']),
      email: str(personal['email']),
      phone: str(personal['phone']),
      linkedin: str(personal['linkedin']),
      portfolio: str(personal['portfolio']),
      website: str(personal['website']),
      address: str(personal['address']),
    },
    summary: str(raw['summary']),
    experience: arr(raw['experience'], (e) => ({
      id: str(e['id']) || uid(),
      position: str(e['position']),
      company: str(e['company']),
      location: str(e['location']),
      startDate: str(e['startDate']),
      endDate: str(e['endDate']),
      current: Boolean(e['current']),
      description: str(e['description']),
    })),
    education: arr(raw['education'], (e) => ({
      id: str(e['id']) || uid(),
      school: str(e['school']),
      degree: str(e['degree']),
      field: str(e['field']),
      location: str(e['location']),
      startDate: str(e['startDate']),
      endDate: str(e['endDate']),
      description: str(e['description']),
    })),
    skills: Array.isArray(raw['skills']) ? (raw['skills'] as unknown[]).map(str).filter(Boolean) : [],
    languages: arr(raw['languages'], (e) => ({
      id: str(e['id']) || uid(),
      name: str(e['name']),
      level: str(e['level']),
    })),
    certificates: arr(raw['certificates'], (e) => ({
      id: str(e['id']) || uid(),
      name: str(e['name']),
      issuer: str(e['issuer']),
      date: str(e['date']),
    })),
    projects: arr(raw['projects'], (e) => ({
      id: str(e['id']) || uid(),
      name: str(e['name']),
      role: str(e['role']),
      link: str(e['link']),
      description: str(e['description']),
    })),
    achievements: arr(raw['achievements'], (e) => ({
      id: str(e['id']) || uid(),
      title: str(e['title']),
      date: str(e['date']),
      description: str(e['description']),
    })),
    organizations: arr(raw['organizations'], (e) => ({
      id: str(e['id']) || uid(),
      name: str(e['name']),
      role: str(e['role']),
      startDate: str(e['startDate']),
      endDate: str(e['endDate']),
      description: str(e['description']),
    })),
    references: arr(raw['references'], (e) => ({
      id: str(e['id']) || uid(),
      name: str(e['name']),
      position: str(e['position']),
      company: str(e['company']),
      contact: str(e['contact']),
    })),
  };
}

/** Plain-text rendering of a CV, used for ATS / screening analysis. */
export function cvToPlainText(cv: CvData): string {
  const lines: string[] = [];
  const p = cv.personal;
  lines.push(p.fullName, p.headline, [p.email, p.phone, p.address].filter(Boolean).join(" | "));
  lines.push([p.linkedin, p.portfolio, p.website].filter(Boolean).join(" | "));
  if (cv.summary) lines.push("\nPROFESSIONAL SUMMARY\n" + cv.summary);
  if (cv.experience.length) {
    lines.push("\nWORK EXPERIENCE");
    cv.experience.forEach((e) =>
      lines.push(
        `${e.position} - ${e.company}, ${e.location} (${e.startDate} - ${e.current ? "Present" : e.endDate})\n${e.description}`,
      ),
    );
  }
  if (cv.education.length) {
    lines.push("\nEDUCATION");
    cv.education.forEach((e) =>
      lines.push(`${e.degree} ${e.field} - ${e.school} (${e.startDate} - ${e.endDate}) ${e.description}`),
    );
  }
  if (cv.skills.length) lines.push("\nSKILLS\n" + cv.skills.join(", "));
  if (cv.languages.length)
    lines.push("\nLANGUAGES\n" + cv.languages.map((l) => `${l.name} (${l.level})`).join(", "));
  if (cv.certificates.length)
    lines.push("\nCERTIFICATIONS\n" + cv.certificates.map((c) => `${c.name} - ${c.issuer} ${c.date}`).join("\n"));
  if (cv.projects.length)
    lines.push("\nPROJECTS\n" + cv.projects.map((c) => `${c.name} (${c.role}) ${c.description}`).join("\n"));
  if (cv.achievements.length)
    lines.push("\nACHIEVEMENTS\n" + cv.achievements.map((c) => `${c.title} ${c.description}`).join("\n"));
  if (cv.organizations.length)
    lines.push("\nORGANIZATIONS\n" + cv.organizations.map((c) => `${c.role} - ${c.name} ${c.description}`).join("\n"));
  if (cv.references.length)
    lines.push("\nREFERENCES\n" + cv.references.map((c) => `${c.name}, ${c.position} ${c.company} ${c.contact}`).join("\n"));
  return lines.filter(Boolean).join("\n");
}
