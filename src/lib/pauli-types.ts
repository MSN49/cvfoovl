export type PauliTestType = "pauli" | "kraepelin";
export type PauliDifficulty = "pemula" | "menengah" | "simulasi";

export type PauliSessionState = {
  id: string;
  testType: PauliTestType;
  difficulty: PauliDifficulty;
  durationSeconds: number;
  startedAt: string;
  expiresAt: string;
  numbers: number[];
  answers: Record<string, number>;
};

export type PauliResult = {
  id: string;
  testType: PauliTestType;
  difficulty: PauliDifficulty;
  durationSeconds: number;
  totalQuestions: number;
  answered: number;
  correct: number;
  wrong: number;
  unanswered: number;
  accuracy: number;
  speed: number;
  finishedAt: string;
};

export const DIFFICULTY_LABEL: Record<PauliDifficulty, string> = {
  pemula: "Pemula",
  menengah: "Menengah",
  simulasi: "Simulasi",
};

export const TEST_LABEL: Record<PauliTestType, string> = {
  pauli: "Tes Pauli",
  kraepelin: "Tes Kraepelin",
};

export function accuracyCategory(accuracy: number) {
  if (accuracy >= 90) return { label: "SANGAT BAIK", tone: "success" as const };
  if (accuracy >= 80) return { label: "BAIK", tone: "primary" as const };
  if (accuracy >= 70) return { label: "CUKUP", tone: "warning" as const };
  return { label: "PERLU LATIHAN", tone: "danger" as const };
}

export function recommendation(accuracy: number, speed: number) {
  const fast = speed >= 25;
  const accurate = accuracy >= 80;
  if (accurate && !fast)
    return "Ketelitian Anda sudah baik. Fokus berikutnya adalah meningkatkan kecepatan pengerjaan.";
  if (!accurate && fast)
    return "Kecepatan Anda sudah baik, tetapi perlu lebih fokus agar kesalahan berkurang.";
  if (!accurate && !fast)
    return "Disarankan melakukan latihan dasar terlebih dahulu dengan durasi yang lebih panjang.";
  return "Performa latihan Anda sudah baik. Coba mode simulasi dengan tekanan waktu yang lebih tinggi.";
}
