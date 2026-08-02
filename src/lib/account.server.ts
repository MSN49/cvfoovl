import { supabaseAdmin } from "@/integrations/supabase/client.server";

export type AccountStatus = "pending" | "member" | "rejected" | "suspended";
export type AppRole = "pending" | "member" | "admin";

export type Me = {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  avatarUrl: string;
  status: AccountStatus;
  role: AppRole;
};

/**
 * Ensures the signed-in user has a profile + role row.
 * The very first account to sign up becomes the admin (and is auto-approved).
 */
export async function ensureAccount(userId: string, email: string, fullName: string): Promise<Me> {
  const { data: existing } = await supabaseAdmin
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  let profile = existing;

  if (!profile) {
    const { count } = await supabaseAdmin
      .from("profiles")
      .select("id", { count: "exact", head: true });
    const isFirst = (count ?? 0) === 0;

    const { data: inserted, error } = await supabaseAdmin
      .from("profiles")
      .insert({
        id: userId,
        email,
        full_name: fullName || email.split("@")[0] || "Pengguna",
        status: isFirst ? "member" : "pending",
      })
      .select("*")
      .single();
    if (error) throw new Error(error.message);
    profile = inserted;

    const roleRows: { user_id: string; role: AppRole }[] = isFirst
      ? [
          { user_id: userId, role: "admin" },
          { user_id: userId, role: "member" },
        ]
      : [{ user_id: userId, role: "pending" }];
    await supabaseAdmin.from("user_roles").insert(roleRows);

    await supabaseAdmin.from("activity_logs").insert({
      user_id: userId,
      action: isFirst ? "admin_bootstrap" : "user_registered",
      meta: { email },
    });
  }

  const { data: roles } = await supabaseAdmin.from("user_roles").select("role").eq("user_id", userId);
  const roleSet = new Set((roles ?? []).map((r) => r.role));
  const role: AppRole = roleSet.has("admin") ? "admin" : roleSet.has("member") ? "member" : "pending";

  return {
    id: userId,
    email: profile!.email ?? email,
    fullName: profile!.full_name ?? "",
    phone: profile!.phone ?? "",
    avatarUrl: profile!.avatar_url ?? "",
    status: profile!.status as AccountStatus,
    role,
  };
}

export async function assertAdmin(userId: string) {
  const { data } = await supabaseAdmin.from("user_roles").select("role").eq("user_id", userId).eq("role", "admin");
  if (!data || data.length === 0) throw new Error("Forbidden: hanya admin yang dapat mengakses data ini.");
}

export async function setUserStatus(adminId: string, targetId: string, status: AccountStatus) {
  await assertAdmin(adminId);
  const { error } = await supabaseAdmin.from("profiles").update({ status }).eq("id", targetId);
  if (error) throw new Error(error.message);

  await supabaseAdmin.from("user_roles").delete().eq("user_id", targetId).in("role", ["member", "pending"]);
  await supabaseAdmin
    .from("user_roles")
    .insert({ user_id: targetId, role: status === "member" ? "member" : "pending" });

  await supabaseAdmin.from("activity_logs").insert({
    user_id: adminId,
    action: `status_${status}`,
    meta: { target: targetId },
  });
  return { ok: true };
}

export async function adminOverview(adminId: string) {
  await assertAdmin(adminId);
  const [profiles, cvs, ats, screening, matches, feedback, logs] = await Promise.all([
    supabaseAdmin.from("profiles").select("*").order("created_at", { ascending: false }),
    supabaseAdmin.from("cvs").select("id,title,template,user_id,updated_at").order("updated_at", { ascending: false }).limit(100),
    supabaseAdmin.from("ats_reports").select("id,user_id,file_name,overall_score,created_at").order("created_at", { ascending: false }).limit(100),
    supabaseAdmin.from("screening_reports").select("id,user_id,overall_score,interview_chance,created_at").order("created_at", { ascending: false }).limit(100),
    supabaseAdmin.from("job_matches").select("id,user_id,job_title,score,created_at").order("created_at", { ascending: false }).limit(100),
    supabaseAdmin.from("feedback").select("*").order("created_at", { ascending: false }).limit(100),
    supabaseAdmin.from("activity_logs").select("*").order("created_at", { ascending: false }).limit(100),
  ]);

  const users = (profiles.data ?? []).map((p) => ({
    id: p.id,
    email: p.email ?? "",
    fullName: p.full_name ?? "",
    status: p.status as AccountStatus,
    createdAt: p.created_at,
  }));
  const nameOf = (id: string | null) => users.find((u) => u.id === id)?.fullName || users.find((u) => u.id === id)?.email || "-";

  return {
    users,
    stats: {
      total: users.length,
      pending: users.filter((u) => u.status === "pending").length,
      member: users.filter((u) => u.status === "member").length,
      suspended: users.filter((u) => u.status === "suspended").length,
      rejected: users.filter((u) => u.status === "rejected").length,
      cvs: cvs.data?.length ?? 0,
      atsRuns: ats.data?.length ?? 0,
      screenings: screening.data?.length ?? 0,
    },
    cvs: (cvs.data ?? []).map((c) => ({ ...c, owner: nameOf(c.user_id) })),
    ats: (ats.data ?? []).map((c) => ({ ...c, owner: nameOf(c.user_id) })),
    screening: (screening.data ?? []).map((c) => ({ ...c, owner: nameOf(c.user_id) })),
    matches: (matches.data ?? []).map((c) => ({ ...c, owner: nameOf(c.user_id) })),
    feedback: (feedback.data ?? []).map((c) => ({ ...c, owner: nameOf(c.user_id) })),
    logs: (logs.data ?? []).map((c) => ({ ...c, owner: nameOf(c.user_id) })),
  };
}
