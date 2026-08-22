import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Likert } from "./kepribadian-types";

export const kepribadianGetSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { getSession } = await import("./kepribadian.server");
    return getSession(context.supabase as never);
  });

export const kepribadianStart = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { startAttempt } = await import("./kepribadian.server");
    return startAttempt(context.supabase as never, context.userId);
  });

export const kepribadianSaveAnswer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { attemptId: string; questionId: number; choice: Likert }) => input)
  .handler(async ({ data, context }) => {
    const { saveAnswer } = await import("./kepribadian.server");
    return saveAnswer(context.supabase as never, data.attemptId, data.questionId, data.choice as never);
  });

export const kepribadianFinish = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { attemptId: string }) => input)
  .handler(async ({ data, context }) => {
    const { finishAttempt } = await import("./kepribadian.server");
    return finishAttempt(context.supabase as never, data.attemptId);
  });

export const kepribadianGetResult = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { attemptId: string }) => input)
  .handler(async ({ data, context }) => {
    const { getResult } = await import("./kepribadian.server");
    return getResult(context.supabase as never, data.attemptId);
  });

export const kepribadianHistory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { listHistory } = await import("./kepribadian.server");
    return listHistory(context.supabase as never);
  });
