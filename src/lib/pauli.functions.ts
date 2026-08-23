import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { PauliDifficulty, PauliTestType } from "./pauli-types";

export const pauliGetSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { testType: PauliTestType }) => input)
  .handler(async ({ data, context }) => {
    const { getActiveSession } = await import("./pauli.server");
    return getActiveSession(context.supabase as never, data.testType);
  });

export const pauliStart = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    (input: { testType: PauliTestType; difficulty: PauliDifficulty; durationSeconds: number }) => input,
  )
  .handler(async ({ data, context }) => {
    const { startSession } = await import("./pauli.server");
    return startSession(
      context.supabase as never,
      context.userId,
      data.testType,
      data.difficulty,
      data.durationSeconds,
    );
  });

export const pauliSave = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { sessionId: string; answers: Record<string, number> }) => input)
  .handler(async ({ data, context }) => {
    const { saveAnswers } = await import("./pauli.server");
    return saveAnswers(context.supabase as never, data.sessionId, data.answers);
  });

export const pauliFinish = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { sessionId: string; answers?: Record<string, number> }) => input)
  .handler(async ({ data, context }) => {
    const { finishSession } = await import("./pauli.server");
    return finishSession(context.supabase as never, data.sessionId, data.answers);
  });

export const pauliResult = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { sessionId: string }) => input)
  .handler(async ({ data, context }) => {
    const { getSessionResult } = await import("./pauli.server");
    return getSessionResult(context.supabase as never, data.sessionId);
  });

export const pauliHistory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { listPauliHistory } = await import("./pauli.server");
    return listPauliHistory(context.supabase as never);
  });

export const pauliAdminOverview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { adminPauliOverview } = await import("./pauli.server");
    return adminPauliOverview(context.supabase as never);
  });
