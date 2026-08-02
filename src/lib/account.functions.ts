import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const getMe = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { ensureAccount } = await import("./account.server");
    const claims = context.claims as { email?: string; user_metadata?: { full_name?: string } };
    return ensureAccount(
      context.userId,
      claims.email ?? "",
      claims.user_metadata?.full_name ?? "",
    );
  });

export const adminGetOverview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { adminOverview } = await import("./account.server");
    return adminOverview(context.userId);
  });

export const adminUpdateStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { userId: string; status: "member" | "rejected" | "suspended" | "pending" }) => input)
  .handler(async ({ data, context }) => {
    const { setUserStatus } = await import("./account.server");
    return setUserStatus(context.userId, data.userId, data.status);
  });
