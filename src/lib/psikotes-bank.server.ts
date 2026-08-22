import type { PublicQuestion } from "./psikotes-types";
import { NUMERIK_QUESTIONS, type FullQuestion } from "./psikotes-questions.server";
import { LOGIKA_QUESTIONS } from "./psikotes-logika.server";

export type PsikotesCategory = "numerik" | "logika";

type Bank = { category: PsikotesCategory; testName: string; questions: FullQuestion[] };

export const BANKS: Record<PsikotesCategory, Bank> = {
  numerik: { category: "numerik", testName: "Tes Kemampuan Numerik", questions: NUMERIK_QUESTIONS },
  logika: { category: "logika", testName: "Tes Logika dan Penalaran", questions: LOGIKA_QUESTIONS },
};

export function getBank(category: string): Bank {
  return BANKS[(category as PsikotesCategory) in BANKS ? (category as PsikotesCategory) : "numerik"];
}

export function bankPublicQuestions(category: string): PublicQuestion[] {
  return getBank(category).questions.map(({ correct_answer: _a, explanation: _e, ...rest }) => rest);
}
