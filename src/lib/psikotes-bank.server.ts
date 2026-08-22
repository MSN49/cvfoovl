import type { PublicQuestion } from "./psikotes-types";
import { NUMERIK_QUESTIONS, type FullQuestion } from "./psikotes-questions.server";
import { LOGIKA_QUESTIONS } from "./psikotes-logika.server";
import { VERBAL_QUESTIONS } from "./psikotes-verbal.server";

export type PsikotesCategory = "numerik" | "logika" | "verbal";

type Bank = {
  category: PsikotesCategory;
  testName: string;
  durationSeconds: number;
  questions: FullQuestion[];
};

export const BANKS: Record<PsikotesCategory, Bank> = {
  numerik: {
    category: "numerik",
    testName: "Tes Kemampuan Numerik",
    durationSeconds: 3000,
    questions: NUMERIK_QUESTIONS,
  },
  logika: {
    category: "logika",
    testName: "Tes Logika dan Penalaran",
    durationSeconds: 3000,
    questions: LOGIKA_QUESTIONS,
  },
  verbal: {
    category: "verbal",
    testName: "Tes Kemampuan Verbal",
    durationSeconds: 1800,
    questions: VERBAL_QUESTIONS,
  },
};

export function getBank(category: string): Bank {
  return BANKS[(category as PsikotesCategory) in BANKS ? (category as PsikotesCategory) : "numerik"];
}

export function bankPublicQuestions(category: string): PublicQuestion[] {
  return getBank(category).questions.map(({ correct_answer: _a, explanation: _e, ...rest }) => rest);
}
