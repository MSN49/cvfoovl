const GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";
const MODEL = "openai/gpt-5.6-sol";

export type AtsCheck = { item: string; status: string; note: string };
export type AtsResult = {
  overall: number;
  detail: Record<string, number>;
  checks: AtsCheck[];
  suggestions: string[];
};
export type ScreeningResult = {
  overall: number;
  interviewChance: string;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
};
export type MatchResult = {
  score: number;
  matchedKeywords: string[];
  missingKeywords: string[];
  missingSkills: string[];
  missingExperience: string[];
  suggestions: string[];
};

const num = (v: unknown) => (Number.isFinite(Number(v)) ? Math.max(0, Math.min(100, Math.round(Number(v)))) : 0);
const strList = (v: unknown): string[] =>
  Array.isArray(v) ? v.map((i) => (typeof i === "string" ? i : JSON.stringify(i))).filter(Boolean) : [];

export function toAtsResult(raw: Record<string, unknown>): AtsResult {
  const detailRaw = (raw['detail'] ?? {}) as Record<string, unknown>;
  const detail: Record<string, number> = {};
  Object.keys(detailRaw).forEach((k) => (detail[k] = num(detailRaw[k])));
  const checks = Array.isArray(raw['checks'])
    ? (raw['checks'] as Record<string, unknown>[]).map((c) => ({
        item: String(c?.['item'] ?? ""),
        status: String(c?.['status'] ?? "warning"),
        note: String(c?.['note'] ?? ""),
      }))
    : [];
  return { overall: num(raw['overall']), detail, checks, suggestions: strList(raw['suggestions']) };
}

export function toScreeningResult(raw: Record<string, unknown>): ScreeningResult {
  return {
    overall: num(raw['overall']),
    interviewChance: String(raw['interviewChance'] ?? "Medium"),
    summary: String(raw['summary'] ?? ""),
    strengths: strList(raw['strengths']),
    weaknesses: strList(raw['weaknesses']),
    suggestions: strList(raw['suggestions']),
  };
}

export function toMatchResult(raw: Record<string, unknown>): MatchResult {
  return {
    score: num(raw['score']),
    matchedKeywords: strList(raw['matchedKeywords']),
    missingKeywords: strList(raw['missingKeywords']),
    missingSkills: strList(raw['missingSkills']),
    missingExperience: strList(raw['missingExperience']),
    suggestions: strList(raw['suggestions']),
  };
}

export async function askJson(system: string, user: string): Promise<Record<string, unknown>> {
  const key = process.env['LOVABLE_API_KEY'];
  if (!key) throw new Error("Layanan AI belum dikonfigurasi.");

  const res = await fetch(GATEWAY, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Lovable-API-Key": key },
    body: JSON.stringify({
      model: MODEL,
      reasoning_effort: "none",
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system + "\nSelalu balas HANYA dengan satu objek JSON valid." },
        { role: "user", content: user.slice(0, 60000) },
      ],
    }),
  });

  if (res.status === 429) throw new Error("Terlalu banyak permintaan AI. Coba lagi sebentar lagi.");
  if (res.status === 402) throw new Error("Kredit AI habis. Tambahkan kredit di pengaturan workspace.");
  if (!res.ok) throw new Error(`Layanan AI gagal (${res.status}).`);

  const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const content = json.choices?.[0]?.message?.content ?? "{}";
  try {
    return JSON.parse(content) as Record<string, unknown>;
  } catch {
    const match = content.match(/\{[\s\S]*\}/);
    return match ? (JSON.parse(match[0]) as Record<string, unknown>) : {};
  }
}

export async function askText(system: string, user: string): Promise<string> {
  const key = process.env['LOVABLE_API_KEY'];
  if (!key) throw new Error("Layanan AI belum dikonfigurasi.");
  const res = await fetch(GATEWAY, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Lovable-API-Key": key },
    body: JSON.stringify({
      model: MODEL,
      reasoning_effort: "none",
      messages: [
        { role: "system", content: system },
        { role: "user", content: user.slice(0, 30000) },
      ],
    }),
  });
  if (res.status === 429) throw new Error("Terlalu banyak permintaan AI. Coba lagi sebentar lagi.");
  if (res.status === 402) throw new Error("Kredit AI habis. Tambahkan kredit di pengaturan workspace.");
  if (!res.ok) throw new Error(`Layanan AI gagal (${res.status}).`);
  const json = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  return (json.choices?.[0]?.message?.content ?? "").trim();
}

export const PARSE_SYSTEM = `Kamu adalah parser CV. Ubah teks CV mentah menjadi JSON dengan struktur persis:
{"personal":{"fullName","headline","email","phone","linkedin","portfolio","website","address"},
"summary":"","experience":[{"position","company","location","startDate","endDate","current":false,"description"}],
"education":[{"school","degree","field","location","startDate","endDate","description"}],
"skills":["..."],"languages":[{"name","level"}],"certificates":[{"name","issuer","date"}],
"projects":[{"name","role","link","description"}],"achievements":[{"title","date","description"}],
"organizations":[{"name","role","startDate","endDate","description"}],
"references":[{"name","position","company","contact"}]}
Isi string kosong bila data tidak ada. Jangan mengarang data. Pertahankan bahasa asli CV.`;

export const ATS_SYSTEM = `Kamu adalah mesin analisis ATS profesional. Analisis teks CV lalu balas JSON:
{"overall": 0-100,
"detail":{"keywordMatch":0-100,"formatting":0-100,"experience":0-100,"skills":0-100,"education":0-100,"readability":0-100,"grammar":0-100,"actionVerbs":0-100},
"checks":[{"item":"Nama","status":"good|warning|bad","note":"penjelasan singkat bahasa Indonesia"}],
"suggestions":["saran spesifik dan langsung bisa diterapkan"]}
"checks" WAJIB berisi tepat item berikut secara berurutan: Nama, Kontak, Email, Nomor HP, LinkedIn, Keyword, Section Heading, Font, Ukuran Font, Margin, Spacing, Table, Kolom, Icon, Header, Footer, Grafik, Gambar, Text Box, File Name, Panjang CV, Skill, Experience, Education, Grammar, Readability, Action Verb, Consistency, Formatting.
Gunakan bahasa Indonesia. Beri 6-10 saran.`;

export const SCREENING_SYSTEM = `Kamu adalah HR senior yang melakukan screening CV. Balas JSON:
{"overall":0-100,"interviewChance":"Very High|High|Medium|Low|Very Low",
"summary":"ringkasan HR 2-4 kalimat","strengths":["..."],"weaknesses":["..."],"suggestions":["saran spesifik dan actionable"]}
Beri 4-6 kelebihan, 4-6 kekurangan, 6-8 saran. Gunakan bahasa Indonesia.`;

export const MATCH_SYSTEM = `Kamu adalah mesin job matching. Bandingkan CV dengan posisi/job description. Balas JSON:
{"score":0-100,"matchedKeywords":["..."],"missingKeywords":["..."],"missingSkills":["..."],"missingExperience":["..."],"suggestions":["kata kunci/kalimat yang perlu ditambahkan"]}
Gunakan bahasa Indonesia untuk penjelasan, pertahankan istilah teknis aslinya.`;

export const REWRITE_SYSTEM = `Kamu adalah penulis CV profesional yang ahli ATS. Tulis ulang teks yang diberikan agar:
- memakai action verb kuat, kuantitatif bila memungkinkan
- ramah ATS (tanpa tabel, ikon, simbol aneh)
- ringkas, profesional, dalam bahasa yang sama dengan input
Balas HANYA teks hasil perbaikan tanpa penjelasan, tanpa tanda kutip pembuka/penutup.`;
