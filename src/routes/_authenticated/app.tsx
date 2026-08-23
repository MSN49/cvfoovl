import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  LayoutDashboard,
  FilePlus2,
  LayoutTemplate,
  ScanSearch,
  UserSearch,
  History,
  ClipboardList,
  User,
  LifeBuoy,
  ShieldCheck,
  LogOut,
  Menu,
  Brain,
  BarChart3,
  Calculator,
  TrendingUp,
  Loader2,

} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useMe } from "@/hooks/use-me";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/app")({
  component: AppLayout,
});

const NAV = [
  { to: "/app", label: "Home", icon: LayoutDashboard, exact: true },
  { to: "/app/builder", label: "Buat CV Baru", icon: FilePlus2 },
  { to: "/app/templates", label: "Template CV", icon: LayoutTemplate },
  { to: "/app/ats", label: "ATS Checker", icon: ScanSearch },
  { to: "/app/screening", label: "CV Screening AI", icon: UserSearch },
  { to: "/app/psikotes", label: "Latihan Psikotes", icon: Brain, exact: true },
  { to: "/app/pauli", label: "Latihan Pauli & Kraepelin", icon: Calculator, exact: true },
  { to: "/app/pauli-history", label: "Riwayat Pauli", icon: TrendingUp },
  { to: "/app/psikotes-history", label: "Riwayat Latihan", icon: BarChart3 },

  { to: "/app/cv-history", label: "Riwayat CV", icon: History },
  { to: "/app/ats-history", label: "Riwayat ATS", icon: ClipboardList },
  { to: "/app/profile", label: "Profil", icon: User },
  { to: "/app/help", label: "Bantuan", icon: LifeBuoy },
] as const;

function NavLinks({ isAdmin, onNavigate }: { isAdmin: boolean; onNavigate?: () => void }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const items = [...NAV, ...(isAdmin ? [{ to: "/app/admin", label: "Admin Panel", icon: ShieldCheck, exact: false }] : [])];
  return (
    <nav className="space-y-1">
      {items.map((item) => {
        const active = "exact" in item && item.exact ? pathname === item.to : pathname.startsWith(item.to);
        const Icon = item.icon;
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-primary-soft text-primary"
                : "text-muted-foreground hover:bg-sidebar-accent hover:text-foreground",
            )}
          >
            <Icon className="size-4 shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function AppLayout() {
  const { data: me, isLoading, isError } = useMe();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (me && me.status !== "member") navigate({ to: "/pending", replace: true });
  }, [me, navigate]);

  useEffect(() => {
    if (isError) {
      supabase.auth.signOut().then(() => navigate({ to: "/auth", replace: true }));
    }
  }, [isError, navigate]);

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  };

  if (isLoading || !me || me.status !== "member") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="size-6 animate-spin text-primary" />
      </div>
    );
  }

  const isAdmin = me.role === "admin";

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-r bg-sidebar p-4 lg:flex">
        <Link to="/app" className="mb-6 flex items-center gap-2 px-2">
          <span className="flex size-8 items-center justify-center rounded-lg gradient-brand text-sm font-black text-primary-foreground">
            F
          </span>
          <span className="text-lg font-extrabold tracking-tight">FoovlCV AI</span>
        </Link>
        <NavLinks isAdmin={isAdmin} />
        <div className="mt-auto space-y-3 pt-4">
          <div className="rounded-lg bg-muted p-3">
            <p className="truncate text-sm font-semibold">{me.fullName || me.email}</p>
            <p className="truncate text-xs text-muted-foreground">{isAdmin ? "Admin" : "Member"}</p>
          </div>
          <Button variant="ghost" className="w-full justify-start" onClick={signOut}>
            <LogOut className="mr-2 size-4" /> Keluar
          </Button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b bg-background/80 px-4 py-3 backdrop-blur lg:px-8">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-4">
              <SheetTitle className="mb-4 text-lg font-extrabold">FoovlCV AI</SheetTitle>
              <NavLinks isAdmin={isAdmin} onNavigate={() => setOpen(false)} />
              <Button variant="ghost" className="mt-4 w-full justify-start" onClick={signOut}>
                <LogOut className="mr-2 size-4" /> Keluar
              </Button>
            </SheetContent>
          </Sheet>
          <span className="text-sm font-semibold lg:hidden">FoovlCV AI</span>
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
          </div>
        </header>
        <main className="min-w-0 flex-1 p-4 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
