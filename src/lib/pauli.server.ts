import type { SupabaseClient } from "@supabase/supabase-js";
import type { PauliDifficulty, PauliResult, PauliSessionState, PauliTestType } from "./pauli-types";

type DB = SupabaseClient<any, any, any>;

const TABLE = "pauli_sessions";

type Row = {
  id: string;
  user_id: string;
  test_type: PauliTestType;
  difficulty: PauliDifficulty;
  duration_seconds: number;
  numbers: number[] | null;
  answers: Record<string, number> | null;
  status: string;
  started_at: string;
  expires_at: string;
  finished_at: string | null;
  total_questions: number;
  answered_count: number | null;
  correct_count: number | null;
  wrong_count: number | null;
  unanswered_count: number | null;
  accuracy: number | null;
  speed: number | null;
  created_at: string;
};

const MIN_DURATION = 60;
const MAX_DURATION = 60 * 60;

function generateNumbers(count: number) {
  const out: number[] = [];
  let prev = -1;
  for (let i = 0; i < count; i += 1) {
    let n = Math.floor(Math.random() * 10);
    if (n === prev) n = (n + 1 + Math.floor(Math.random() * 9)) % 10;
    out.push(n);
    prev = n;
  }
  return out;
}

function toState(row: Row): PauliSessionState {
  return {
    id: row.id,
    testType: row.test_type,
    difficulty: row.difficulty,
    durationSeconds: row.duration_seconds,
    startedAt: row.started_at,
    expiresAt: row.expires_at,
    numbers: row.numbers ?? [],
    answers: row.answers ?? {},
  };
}

function resultOf(row: Row): PauliResult {
  return {
    id: row.id,
    testType: row.test_type,
    difficulty: row.difficulty,
    durationSeconds: row.duration_seconds,
    totalQuestions: row.total_questions,
    answered: row.answered_count ?? 0,
    correct: row.correct_count ?? 0,
    wrong: row.wrong_count ?? 0,
    unanswered: row.unanswered_count ?? 0,
    accuracy: Number(row.accuracy ?? 0),
    speed: Number(row.speed ?? 0),
    finishedAt: row.finished_at ?? row.created_at,
  };
}

async function finalize(db: DB, row: Row) {
  const numbers = row.numbers ?? [];
  const answers = row.answers ?? {};
  const total = Math.max(0, numbers.length - 1);
  let correct = 0;
  let answered = 0;
  for (let i = 0; i < total; i += 1) {
    const given = answers[String(i)];
    if (given === undefined || given === null) continue;
    answered += 1;
    if (Number(given) === ((numbers[i] ?? 0) + (numbers[i + 1] ?? 0)) % 10) correct += 1;
  }
  const wrong = answered - correct;
  const unanswered = total - answered;
  const now = new Date();
  const expires = new Date(row.expires_at);
  const end = now > expires ? expires : now;
  const usedSeconds = Math.max(
    1,
    Math.min(row.duration_seconds, Math.round((end.getTime() - new Date(row.started_at).getTime()) / 1000)),
  );
  const accuracy = answered ? Math.round((correct / answered) * 1000) / 10 : 0;
  const speed = Math.round((answered / (usedSeconds / 60)) * 10) / 10;

  const { data, error } = await db
    .from(TABLE)
    .update({
      status: "finished",
      finished_at: end.toISOString(),
      answered_count: answered,
      correct_count: correct,
      wrong_count: wrong,
      unanswered_count: unanswered,
      accuracy,
      speed,
    })
    .eq("id", row.id)
    .eq("status", "in_progress")
    .select()
    .maybeSingle();
  if (error) throw new Error(error.message);
  return (data as Row | null) ?? { ...row, status: "finished" };
}

export async function getActiveSession(db: DB, testType: PauliTestType) {
  const { data, error } = await db
    .from(TABLE)
    .select("*")
    .eq("status", "in_progress")
    .eq("test_type", testType)
    .order("created_at", { ascending: false })
    .limit(1);
  if (error) throw new Error(error.message);
  const row = (data?.[0] as Row | undefined) ?? null;
  if (!row) return { active: null as PauliSessionState | null, expiredSessionId: null as string | null };
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    const done = await finalize(db, row);
    return { active: null, expiredSessionId: done.id };
  }
  return { active: toState(row), expiredSessionId: null };
}

export async function startSession(
  db: DB,
  userId: string,
  testType: PauliTestType,
  difficulty: PauliDifficulty,
  durationSeconds: number,
) {
  const duration = Math.max(MIN_DURATION, Math.min(MAX_DURATION, Math.round(durationSeconds)));

  const { data: existing } = await db
    .from(TABLE)
    .select("*")
    .eq("status", "in_progress")
    .eq("test_type", testType);
  for (const row of (existing as Row[] | null) ?? []) await finalize(db, row);

  const perMinute = difficulty === "pemula" ? 45 : difficulty === "menengah" ? 65 : 90;
  const count = Math.max(120, Math.ceil((duration / 60) * perMinute) + 60);
  const numbers = generateNumbers(count);
  const startedAt = new Date();
  const expiresAt = new Date(startedAt.getTime() + duration * 1000);

  const { data, error } = await db
    .from(TABLE)
    .insert({
      user_id: userId,
      test_type: testType,
      difficulty,
      duration_seconds: duration,
      numbers,
      answers: {},
      status: "in_progress",
      started_at: startedAt.toISOString(),
      expires_at: expiresAt.toISOString(),
      total_questions: numbers.length - 1,
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  return toState(data as Row);
}

export async function saveAnswers(db: DB, sessionId: string, answers: Record<string, number>) {
  const { data, error } = await db.from(TABLE).select("*").eq("id", sessionId).single();
  if (error) throw new Error(error.message);
  const row = data as Row;
  if (row.status !== "in_progress") return { saved: false, expired: true };
  if (new Date(row.expires_at).getTime() <= Date.now()) {
    await finalize(db, row);
    return { saved: false, expired: true };
  }
  const total = Math.max(0, (row.numbers ?? []).length - 1);
  const clean: Record<string, number> = { ...(row.answers ?? {}) };
  for (const [k, v] of Object.entries(answers)) {
    const idx = Number(k);
    const val = Number(v);
    if (!Number.isInteger(idx) || idx < 0 || idx >= total) continue;
    if (!Number.isInteger(val) || val < 0 || val > 9) continue;
    clean[String(idx)] = val;
  }
  const { error: upErr } = await db.from(TABLE).update({ answers: clean }).eq("id", sessionId);
  if (upErr) throw new Error(upErr.message);
  return { saved: true, expired: false };
}

export async function finishSession(db: DB, sessionId: string, answers?: Record<string, number>) {
  if (answers && Object.keys(answers).length) await saveAnswers(db, sessionId, answers).catch(() => null);
  const { data, error } = await db.from(TABLE).select("*").eq("id", sessionId).single();
  if (error) throw new Error(error.message);
  const row = data as Row;
  const done = row.status === "in_progress" ? await finalize(db, row) : row;
  return resultOf(done);
}

export async function getSessionResult(db: DB, sessionId: string) {
  const { data, error } = await db.from(TABLE).select("*").eq("id", sessionId).single();
  if (error) throw new Error(error.message);
  let row = data as Row;
  if (row.status === "in_progress") row = await finalize(db, row);
  return resultOf(row);
}

export async function listPauliHistory(db: DB) {
  const { data, error } = await db
    .from(TABLE)
    .select("*")
    .eq("status", "finished")
    .order("finished_at", { ascending: false })
    .limit(60);
  if (error) throw new Error(error.message);
  const rows = ((data as Row[] | null) ?? []).map(resultOf);
  const stats = rows.length
    ? {
        total: rows.length,
        bestAccuracy: Math.max(...rows.map((r) => r.accuracy)),
        bestSpeed: Math.max(...rows.map((r) => r.speed)),
        avgAccuracy: Math.round((rows.reduce((s, r) => s + r.accuracy, 0) / rows.length) * 10) / 10,
        avgSpeed: Math.round((rows.reduce((s, r) => s + r.speed, 0) / rows.length) * 10) / 10,
        lastAt: rows[0]!.finishedAt,
      }
    : null;
  return { history: rows, stats };
}

export async function adminPauliOverview(db: DB) {
  const { data, error } = await db
    .from(TABLE)
    .select("*")
    .eq("status", "finished")
    .order("finished_at", { ascending: false })
    .limit(200);
  if (error) throw new Error(error.message);
  const rows = ((data as Row[] | null) ?? []).map((r) => ({ ...resultOf(r), userId: r.user_id }));
  const users = new Set(rows.map((r) => r.userId));
  return {
    sessions: rows.slice(0, 50),
    stats: {
      totalSessions: rows.length,
      totalUsers: users.size,
      pauli: rows.filter((r) => r.testType === "pauli").length,
      kraepelin: rows.filter((r) => r.testType === "kraepelin").length,
      avgAccuracy: rows.length
        ? Math.round((rows.reduce((s, r) => s + r.accuracy, 0) / rows.length) * 10) / 10
        : 0,
      avgSpeed: rows.length ? Math.round((rows.reduce((s, r) => s + r.speed, 0) / rows.length) * 10) / 10 : 0,
    },
  };
}
