import type { SupabaseClient } from "@supabase/supabase-js";
import { KEPRIBADIAN_QUESTIONS, TRAITS, type Likert } from "./kepribadian-questions.server";
import type {
  KepribadianResult,
  KepribadianReviewItem,
  KepribadianSession,
  PublicStatement,
  TraitScore,
} from "./kepribadian-types";

type DB = SupabaseClient<any, any, any>;

const TABLE = "psikotes_attempts";
export const CATEGORY = "kepribadian";
export const TEST_NAME = "Tes Kepribadian Kerja";
export const DURATION_SECONDS = 1800;

type Row = {
  id: string;
  category: string;
  test_name: string;
  total_questions: number;
  duration_seconds: number;
  started_at: string;
  expires_at: string;
  finished_at: string | null;
  status: string;
  answers: Record<string, Likert> | null;
  score: number | null;
  correct_count: number | null;
  unanswered_count: number | null;
  time_used_seconds: number | null;
  created_at: string;
};

const VALUE: Record<Likert, number> = { A: 1, B: 2, C: 3, D: 4, E: 5 };
const traitLabel = (key: string) => TRAITS.find((t) => t.key === key)?.label ?? key;

function publicQuestions(): PublicStatement[] {
  return KEPRIBADIAN_QUESTIONS.map((q) => ({
    id: q.id,
    statement: q.statement,
    trait: q.trait,
    traitLabel: traitLabel(q.trait),
  }));
}

function toSession(row: Row): KepribadianSession {
  return {
    id: row.id,
    startedAt: row.started_at,
    expiresAt: row.expires_at,
    durationSeconds: row.duration_seconds,
    answers: row.answers ?? {},
    questions: publicQuestions(),
  };
}

function scoreOf(answer: Likert, isReverse: boolean) {
  const v = VALUE[answer];
  return isReverse ? 6 - v : v;
}

function profile(answers: Record<string, Likert>): TraitScore[] {
  return TRAITS.map(({ key, label }) => {
    const qs = KEPRIBADIAN_QUESTIONS.filter((q) => q.trait === key);
    let sum = 0;
    for (const q of qs) {
      const a = answers[String(q.id)];
      sum += a ? scoreOf(a, q.isReverse) : 3;
    }
    // 1..5 per item → 0..100 percent
    const score = Math.round(((sum - qs.length) / (qs.length * 4)) * 100);
    return { key, label, score: Math.max(0, Math.min(100, score)) };
  });
}

function buildSummary(traits: TraitScore[]) {
  const sorted = [...traits].sort((a, b) => b.score - a.score);
  const strengths = sorted.slice(0, 3);
  const developments = [...sorted].reverse().slice(0, 3);
  const summary =
    `Berdasarkan hasil latihan, Anda menunjukkan kecenderungan paling kuat pada aspek ${strengths
      .map((t) => t.label.toLowerCase())
      .join(", ")}. ` +
    `Area yang masih dapat Anda kembangkan adalah ${developments
      .map((t) => t.label.toLowerCase())
      .join(", ")}. ` +
    "Gunakan pembahasan tiap pernyataan untuk memahami kebiasaan kerja yang dapat Anda perkuat.";
  return { strengths, developments, summary };
}

async function finalize(db: DB, row: Row) {
  const answers = row.answers ?? {};
  const answered = KEPRIBADIAN_QUESTIONS.filter((q) => answers[String(q.id)]).length;
  const traits = profile(answers);
  const overall = Math.round(traits.reduce((s, t) => s + t.score, 0) / traits.length);
  const now = new Date();
  const expires = new Date(row.expires_at);
  const end = now > expires ? expires : now;
  const timeUsed = Math.max(
    0,
    Math.min(row.duration_seconds, Math.round((end.getTime() - new Date(row.started_at).getTime()) / 1000)),
  );
  const { data, error } = await db
    .from(TABLE)
    .update({
      status: "finished",
      finished_at: end.toISOString(),
      score: overall,
      correct_count: answered,
      wrong_count: 0,
      unanswered_count: KEPRIBADIAN_QUESTIONS.length - answered,
      time_used_seconds: timeUsed,
    })
    .eq("id", row.id)
    .eq("status", "in_progress")
    .select()
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Row | null) ?? { ...row, status: "finished" };
}

function resultOf(row: Row): KepribadianResult {
  const answers = row.answers ?? {};
  const traits = profile(answers);
  const { strengths, developments, summary } = buildSummary(traits);
  const answered = KEPRIBADIAN_QUESTIONS.filter((q) => answers[String(q.id)]).length;
  return {
    id: row.id,
    testName: row.test_name,
    finishedAt: row.finished_at ?? row.created_at,
    timeUsedSeconds: row.time_used_seconds ?? 0,
    answeredCount: answered,
    unansweredCount: KEPRIBADIAN_QUESTIONS.length - answered,
    totalQuestions: KEPRIBADIAN_QUESTIONS.length,
    overall: row.score ?? Math.round(traits.reduce((s, t) => s + t.score, 0) / traits.length),
    traits,
    strengths,
    developments,
    summary,
  };
}

export async function getSession(db: DB) {
  const { data, error } = await db
    .from(TABLE)
    .select("*")
    .eq("status", "in_progress")
    .eq("category", CATEGORY)
    .order("created_at", { ascending: false })
    .limit(1);
  if (error) throw new Error(error.message);
  const row = (data?.[0] as Row | undefined) ?? null;
  if (!row) return { active: null as KepribadianSession | null, expiredAttemptId: null as string | null };
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    const done = await finalize(db, row);
    return { active: null, expiredAttemptId: done.id };
  }
  return { active: toSession(row), expiredAttemptId: null };
}

export async function startAttempt(db: DB, userId: string) {
  const { data: existing } = await db.from(TABLE).select("*").eq("status", "in_progress").eq("category", CATEGORY);
  for (const row of (existing as Row[] | null) ?? []) await finalize(db, row);

  const startedAt = new Date();
  const expiresAt = new Date(startedAt.getTime() + DURATION_SECONDS * 1000);
  const { data, error } = await db
    .from(TABLE)
    .insert({
      user_id: userId,
      category: CATEGORY,
      test_name: TEST_NAME,
      total_questions: KEPRIBADIAN_QUESTIONS.length,
      duration_seconds: DURATION_SECONDS,
      started_at: startedAt.toISOString(),
      expires_at: expiresAt.toISOString(),
      status: "in_progress",
      answers: {},
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return toSession(data as Row);
}

export async function saveAnswer(db: DB, attemptId: string, questionId: number, choice: Likert) {
  const { data, error } = await db.from(TABLE).select("*").eq("id", attemptId).single();
  if (error) throw new Error(error.message);
  const row = data as Row;
  if (row.status !== "in_progress") return { saved: false, expired: true };
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    await finalize(db, row);
    return { saved: false, expired: true };
  }
  const answers = { ...(row.answers ?? {}), [String(questionId)]: choice };
  const { error: upErr } = await db.from(TABLE).update({ answers }).eq("id", attemptId);
  if (upErr) throw new Error(upErr.message);
  return { saved: true, expired: false };
}

export async function finishAttempt(db: DB, attemptId: string) {
  const { data, error } = await db.from(TABLE).select("*").eq("id", attemptId).single();
  if (error) throw new Error(error.message);
  const row = data as Row;
  const done = row.status === "in_progress" ? await finalize(db, row) : row;
  return resultOf(done);
}

export async function getResult(db: DB, attemptId: string) {
  const { data, error } = await db.from(TABLE).select("*").eq("id", attemptId).single();
  if (error) throw new Error(error.message);
  let row = data as Row;
  if (row.status === "in_progress") row = await finalize(db, row);
  const answers = row.answers ?? {};
  const review: KepribadianReviewItem[] = KEPRIBADIAN_QUESTIONS.map((q) => {
    const userAnswer = (answers[String(q.id)] as Likert | undefined) ?? null;
    const value = userAnswer ? scoreOf(userAnswer, q.isReverse) : null;
    const interpretation =
      value === null
        ? "Anda tidak menjawab pernyataan ini, sehingga tidak ada kecenderungan yang dapat diinterpretasikan."
        : value >= 4
          ? `Jawaban Anda menunjukkan kecenderungan positif pada aspek ${traitLabel(q.trait).toLowerCase()}.`
          : value === 3
            ? `Jawaban Anda menunjukkan kecenderungan netral pada aspek ${traitLabel(q.trait).toLowerCase()}, tergantung situasi.`
            : `Jawaban Anda menunjukkan aspek ${traitLabel(q.trait).toLowerCase()} masih dapat dikembangkan.`;
    return {
      id: q.id,
      statement: q.statement,
      trait: q.trait,
      traitLabel: traitLabel(q.trait),
      isReverse: q.isReverse,
      userAnswer,
      explanation: q.explanation,
      tip: q.tip,
      interpretation,
    };
  });
  return { result: resultOf(row), review };
}

export async function listHistory(db: DB) {
  const { data, error } = await db
    .from(TABLE)
    .select("*")
    .eq("status", "finished")
    .eq("category", CATEGORY)
    .order("finished_at", { ascending: false })
    .limit(50);
  if (error) throw new Error(error.message);
  return ((data as Row[] | null) ?? []).map(resultOf);
}
