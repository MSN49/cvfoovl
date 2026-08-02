import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const parseCvFromText = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { text: string }) => {
    if (!input?.text || input.text.trim().length < 30) throw new Error("Teks CV terlalu pendek atau tidak terbaca.");
    return input;
  })
  .handler(async ({ data }) => {
    const { askJson, PARSE_SYSTEM } = await import("./ai.server");
    return askJson(PARSE_SYSTEM, data.text);
  });

export const runAtsCheck = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { text: string; fileName?: string; cvId?: string }) => {
    if (!input?.text || input.text.trim().length < 30) throw new Error("Isi CV terlalu pendek untuk dianalisis.");
    return input;
  })
  .handler(async ({ data, context }) => {
    const { askJson, ATS_SYSTEM } = await import("./ai.server");
    const result = await askJson(
      ATS_SYSTEM,
      `Nama file: ${data.fileName ?? "cv.pdf"}\n\nIsi CV:\n${data.text}`,
    );
    const overall = Number(result['overall'] ?? 0);
    const { data: row } = await context.supabase
      .from("ats_reports")
      .insert({
        user_id: context.userId,
        cv_id: data.cvId ?? null,
        file_name: data.fileName ?? null,
        overall_score: Math.round(overall),
        detail_scores: (result['detail'] ?? {}) as never,
        checks: (result['checks'] ?? []) as never,
        suggestions: (result['suggestions'] ?? []) as never,
      })
      .select("*")
      .single();
    return { result, row };
  });

export const runScreening = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { text: string; targetRole?: string; fileName?: string; cvId?: string }) => {
    if (!input?.text || input.text.trim().length < 30) throw new Error("Isi CV terlalu pendek untuk di-screening.");
    return input;
  })
  .handler(async ({ data, context }) => {
    const { askJson, SCREENING_SYSTEM } = await import("./ai.server");
    const result = await askJson(
      SCREENING_SYSTEM,
      `Posisi yang dilamar: ${data.targetRole || "tidak disebutkan"}\n\nIsi CV:\n${data.text}`,
    );
    const { data: row } = await context.supabase
      .from("screening_reports")
      .insert({
        user_id: context.userId,
        cv_id: data.cvId ?? null,
        file_name: data.fileName ?? null,
        target_role: data.targetRole ?? null,
        overall_score: Math.round(Number(result['overall'] ?? 0)),
        interview_chance: String(result['interviewChance'] ?? ""),
        hr_summary: String(result['summary'] ?? ""),
        strengths: (result['strengths'] ?? []) as never,
        weaknesses: (result['weaknesses'] ?? []) as never,
        suggestions: (result['suggestions'] ?? []) as never,
      })
      .select("*")
      .single();
    return { result, row };
  });

export const runJobMatch = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { text: string; jobTitle?: string; jobDescription?: string; cvId?: string }) => {
    if (!input?.text) throw new Error("Isi CV kosong.");
    if (!input.jobTitle && !input.jobDescription) throw new Error("Isi nama posisi atau job description.");
    return input;
  })
  .handler(async ({ data, context }) => {
    const { askJson, MATCH_SYSTEM } = await import("./ai.server");
    const result = await askJson(
      MATCH_SYSTEM,
      `Posisi: ${data.jobTitle ?? "-"}\n\nJob Description:\n${data.jobDescription ?? "-"}\n\nIsi CV:\n${data.text}`,
    );
    await context.supabase.from("job_matches").insert({
      user_id: context.userId,
      cv_id: data.cvId ?? null,
      job_title: data.jobTitle ?? null,
      job_description: data.jobDescription ?? null,
      score: Math.round(Number(result['score'] ?? 0)),
      matched_keywords: (result['matchedKeywords'] ?? []) as never,
      missing_keywords: (result['missingKeywords'] ?? []) as never,
      missing_skills: (result['missingSkills'] ?? []) as never,
      suggestions: (result['suggestions'] ?? []) as never,
    });
    return result;
  });

export const improveWithAi = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { kind: string; content: string; context?: string }) => {
    if (!input?.content?.trim()) throw new Error("Tidak ada teks untuk diperbaiki.");
    return input;
  })
  .handler(async ({ data }) => {
    const { askText, REWRITE_SYSTEM } = await import("./ai.server");
    const text = await askText(
      REWRITE_SYSTEM,
      `Bagian CV: ${data.kind}\nKonteks: ${data.context ?? "-"}\n\nTeks asli:\n${data.content}`,
    );
    return { text };
  });
