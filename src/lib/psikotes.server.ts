import type { SupabaseClient } from "@supabase/supabase-js";
import { bankPublicQuestions, getBank } from "./psikotes-bank.server";
import type { AttemptState, Choice, ReviewQuestion } from "./psikotes-types";

type DB = SupabaseClient<any, any, any>;

const TABLE = "psikotes_attempts";

type Row = {
  id: string;
  user_id: string;
  category: string;
  test_name: string;
  total_questions: number;
  duration_seconds: number;
  started_at: string;
  expires_at: string;
  finished_at: string | null;
  status: string;
  answers: Record<string, Choice> | null;
  score: number | null;
  correct_count: number | null;
  wrong_count: number | null;
  unanswered_count: number | null;
  time_used_seconds: number | null;
  created_at: string;
};

function grade(category: string, answers: Record<string, Choice>) {
  const questions = getBank(category).questions;
  let correct = 0;
  let wrong = 0;
  let unanswered = 0;
  for (const q of questions) {
    const a = answers[String(q.id)];
    if (!a) unanswered += 1;
    else if (a === q.correct_answer) correct += 1;
    else wrong += 1;
  }
  const score = Math.min(100, Math.round((correct / questions.length) * 100));
  return { correct, wrong, unanswered, score };
}

function toState(row: Row): AttemptState {
  return {
    id: row.id,
    category: row.category,
    testName: row.test_name,
    startedAt: row.started_at,
    expiresAt: row.expires_at,
    durationSeconds: row.duration_seconds,
    answers: row.answers ?? {},
    questions: bankPublicQuestions(row.category),
  };
}

async function finalize(db: DB, row: Row) {
  const answers = row.answers ?? {};
  const g = grade(row.category, answers);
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
      score: g.score,
      correct_count: g.correct,
      wrong_count: g.wrong,
      unanswered_count: g.unanswered,
      time_used_seconds: timeUsed,
    })
    .eq("id", row.id)
    .eq("status", "in_progress")
    .select()
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Row | null) ?? { ...row, status: "finished" };
}

export async function getSession(db: DB, category: string) {
  const { data, error } = await db
    .from(TABLE)
    .select("*")
    .eq("status", "in_progress")
    .eq("category", category)
    .order("created_at", { ascending: false })
    .limit(1);
  if (error) throw new Error(error.message);
  const row = (data?.[0] as Row | undefined) ?? null;
  if (!row) return { active: null as AttemptState | null, expiredAttemptId: null as string | null };
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    const done = await finalize(db, row);
    return { active: null, expiredAttemptId: done.id };
  }
  return { active: toState(row), expiredAttemptId: null };
}

export async function startAttempt(db: DB, userId: string, category: string) {
  const bank = getBank(category);
  const { data: existing } = await db
    .from(TABLE)
    .select("*")
    .eq("status", "in_progress")
    .eq("category", bank.category);
  for (const row of (existing as Row[] | null) ?? []) await finalize(db, row);

  const startedAt = new Date();
  const expiresAt = new Date(startedAt.getTime() + bank.durationSeconds * 1000);
  const { data, error } = await db
    .from(TABLE)
    .insert({
      user_id: userId,
      category: bank.category,
      test_name: bank.testName,
      total_questions: bank.questions.length,
      duration_seconds: bank.durationSeconds,
      started_at: startedAt.toISOString(),
      expires_at: expiresAt.toISOString(),
      status: "in_progress",
      answers: {},
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return toState(data as Row);
}

export async function saveAnswer(db: DB, attemptId: string, questionId: number, choice: Choice) {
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

function resultOf(row: Row) {
  return {
    id: row.id,
    category: row.category,
    testName: row.test_name,
    score: row.score ?? 0,
    correctCount: row.correct_count ?? 0,
    wrongCount: row.wrong_count ?? 0,
    unansweredCount: row.unanswered_count ?? 0,
    timeUsedSeconds: row.time_used_seconds ?? 0,
    totalQuestions: row.total_questions,
    finishedAt: row.finished_at ?? row.created_at,
  };
}

export async function getResult(db: DB, attemptId: string) {
  const { data, error } = await db.from(TABLE).select("*").eq("id", attemptId).single();
  if (error) throw new Error(error.message);
  let row = data as Row;
  if (row.status === "in_progress") row = await finalize(db, row);
  const answers = row.answers ?? {};
  const review: ReviewQuestion[] = getBank(row.category).questions.map((q) => {
    const userAnswer = (answers[String(q.id)] as Choice | undefined) ?? null;
    return {
      id: q.id,
      category: q.category,
      type: q.type,
      question: q.question,
      options: q.options,
      difficulty: q.difficulty,
      correctAnswer: q.correct_answer,
      explanation: q.explanation,
      userAnswer,
      status: !userAnswer ? "kosong" : userAnswer === q.correct_answer ? "benar" : "salah",
    };
  });
  return { result: resultOf(row), review };
}

export async function listHistory(db: DB) {
  const { data, error } = await db
    .from(TABLE)
    .select("*")
    .eq("status", "finished")
    .neq("category", "kepribadian")
    .order("finished_at", { ascending: false })
    .limit(50);
  if (error) throw new Error(error.message);
  return ((data as Row[] | null) ?? []).map(resultOf);
}
