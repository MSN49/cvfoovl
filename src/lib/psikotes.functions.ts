import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Choice } from "./psikotes-types";

export const psikotesGetSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { category: string }) => input)
  .handler(async ({ data, context }) => {
    const { getSession } = await import("./psikotes.server");
    return getSession(context.supabase as never, data.category);
  });

export const psikotesStart = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { category: string }) => input)
  .handler(async ({ data, context }) => {
    const { startAttempt } = await import("./psikotes.server");
    return startAttempt(context.supabase as never, context.userId, data.category);
  });


export const psikotesSaveAnswer = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { attemptId: string; questionId: number; choice: Choice }) => input)
  .handler(async ({ data, context }) => {
    const { saveAnswer } = await import("./psikotes.server");
    return saveAnswer(context.supabase as never, data.attemptId, data.questionId, data.choice);
  });

export const psikotesFinish = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { attemptId: string }) => input)
  .handler(async ({ data, context }) => {
    const { finishAttempt } = await import("./psikotes.server");
    return finishAttempt(context.supabase as never, data.attemptId);
  });

export const psikotesGetResult = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { attemptId: string }) => input)
  .handler(async ({ data, context }) => {
    const { getResult } = await import("./psikotes.server");
    return getResult(context.supabase as never, data.attemptId);
  });

export const psikotesHistory = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { listHistory } = await import("./psikotes.server");
    return listHistory(context.supabase as never);
  });
