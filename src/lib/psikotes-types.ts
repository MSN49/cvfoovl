export type Choice = "A" | "B" | "C" | "D";

export type PublicQuestion = {
  id: number;
  category: string;
  type: string;
  question: string;
  options: Record<Choice, string>;
  difficulty: string;
};

export type ReviewQuestion = PublicQuestion & {
  correctAnswer: Choice;
  explanation: string;
  userAnswer: Choice | null;
  status: "benar" | "salah" | "kosong";
};

export type AttemptState = {
  id: string;
  category: string;
  testName: string;
  startedAt: string;
  expiresAt: string;
  durationSeconds: number;
  answers: Record<string, Choice>;
  questions: PublicQuestion[];
};

export type AttemptResult = {
  id: string;
  category: string;
  testName: string;
  score: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  timeUsedSeconds: number;
  totalQuestions: number;
  finishedAt: string;
};


export function scoreCategory(score: number) {
  if (score >= 90)
    return {
      label: "Sangat Baik 🔥",
      description:
        "Kemampuan numerik Anda sangat baik. Anda sudah memiliki dasar yang kuat untuk menghadapi tes kemampuan numerik dalam proses seleksi kerja.",
      tone: "success" as const,
    };
  if (score >= 75)
    return {
      label: "Baik 👍",
      description:
        "Kemampuan numerik Anda sudah cukup baik. Tetap lakukan latihan pada jenis soal yang masih sering salah.",
      tone: "success" as const,
    };
  if (score >= 60)
    return {
      label: "Cukup 📚",
      description:
        "Anda sudah memiliki pemahaman dasar, tetapi masih perlu meningkatkan kecepatan dan ketelitian dalam mengerjakan soal.",
      tone: "warning" as const,
    };
  return {
    label: "Perlu Lebih Banyak Latihan 💪",
    description:
      "Jangan khawatir. Identifikasi jenis soal yang paling banyak salah dan ulangi latihan secara rutin.",
    tone: "destructive" as const,
  };
}

export function formatClock(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export function formatDuration(totalSeconds: number) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  return `${m} Menit ${s % 60} Detik`;
}
