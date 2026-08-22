export type Likert = "A" | "B" | "C" | "D" | "E";

export const LIKERT: { key: Likert; label: string }[] = [
  { key: "A", label: "Sangat Tidak Setuju" },
  { key: "B", label: "Tidak Setuju" },
  { key: "C", label: "Netral / Kadang-kadang" },
  { key: "D", label: "Setuju" },
  { key: "E", label: "Sangat Setuju" },
];

export const LIKERT_LABEL: Record<Likert, string> = {
  A: "Sangat Tidak Setuju",
  B: "Tidak Setuju",
  C: "Netral / Kadang-kadang",
  D: "Setuju",
  E: "Sangat Setuju",
};

export type PublicStatement = {
  id: number;
  statement: string;
  trait: string;
  traitLabel: string;
};

export type KepribadianSession = {
  id: string;
  startedAt: string;
  expiresAt: string;
  durationSeconds: number;
  answers: Record<string, Likert>;
  questions: PublicStatement[];
};

export type TraitScore = { key: string; label: string; score: number };

export type KepribadianResult = {
  id: string;
  testName: string;
  finishedAt: string;
  timeUsedSeconds: number;
  answeredCount: number;
  unansweredCount: number;
  totalQuestions: number;
  overall: number;
  traits: TraitScore[];
  strengths: TraitScore[];
  developments: TraitScore[];
  summary: string;
};

export type KepribadianReviewItem = {
  id: number;
  statement: string;
  trait: string;
  traitLabel: string;
  isReverse: boolean;
  userAnswer: Likert | null;
  explanation: string;
  tip: string;
  interpretation: string;
};

export function interpretScore(score: number) {
  if (score >= 85)
    return {
      label: "SANGAT KUAT 🔥",
      tone: "success" as const,
      description:
        "Area ini menunjukkan kecenderungan yang sangat kuat dan dapat menjadi salah satu keunggulan Anda dalam dunia kerja.",
    };
  if (score >= 70)
    return {
      label: "BAIK 👍",
      tone: "success" as const,
      description:
        "Anda menunjukkan kecenderungan yang baik pada area ini. Terus pertahankan dan tingkatkan melalui pengalaman kerja.",
    };
  if (score >= 55)
    return {
      label: "CUKUP 📚",
      tone: "warning" as const,
      description:
        "Area ini sudah cukup berkembang, tetapi masih terdapat kesempatan untuk meningkatkan kemampuan dan kebiasaan kerja.",
    };
  return {
    label: "PERLU DIKEMBANGKAN 💪",
    tone: "destructive" as const,
    description:
      "Area ini dapat menjadi fokus pengembangan Anda. Pelajari kembali pembahasan dan identifikasi kebiasaan yang dapat ditingkatkan.",
  };
}

export function formatClock(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function formatDuration(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds));
  return `${Math.floor(s / 60)} Menit ${s % 60} Detik`;
}
