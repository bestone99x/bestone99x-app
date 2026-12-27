"use client";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { createBrowserClient } from "@supabase/ssr";

const OWNER_EMAIL = "bestservice.ci225@gmail.com";

export default function MaintenanceGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    const checkAccess = async () => {
      if (pathname?.startsWith("/auth") || pathname?.startsWith("/dashboard/admin")) {
        setBlocked(false);
        return;
      }
      const supabase = createBrowserClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
      );
      const [{ data: settings }, { data: authData }] = await Promise.all([
        supabase.from("platform_settings").select("maintenance_mode").eq("id", 1).single(),
        supabase.auth.getUser(),
      ]);
      const isOwner = authData?.user?.email === OWNER_EMAIL;
      setBlocked(Boolean(settings?.maintenance_mode) && !isOwner);
    };
    checkAccess();
  }, [pathname]);

  if (blocked) {
    return (
      <main className="min-h-screen bg-neutral-950 text-white flex items-center justify-center p-6 text-center">
        <div className="max-w-md border border-amber-500/40 bg-neutral-900 rounded-2xl p-8 space-y-4">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-400">BESTONE99X</p>
          <h1 className="text-2xl font-extrabold">Plateforme temporairement fermée</h1>
          <p className="text-sm text-neutral-400">
            L&apos;accès public est suspendu par la direction. Revenez très bientôt.
          </p>
          <a href="/auth" className="inline-block text-xs text-amber-400 underline pt-2">
            Accès propriétaire
          </a>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
