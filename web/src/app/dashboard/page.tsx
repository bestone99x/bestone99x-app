"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";
import type { User } from "@supabase/supabase-js";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    const checkUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push("/auth");
      } else {
        setUser(user);
        setLoading(false);
      }
    };
    checkUser();
  }, [router, supabase]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/auth");
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-neutral-950 text-white flex items-center justify-center">
        <p className="text-emerald-400 animate-pulse">Chargement de votre espace...</p>
      </main>
    );
  }

  const modules = [
    {
      title: "Boutiques",
      description: "Créez et personnalisez vos boutiques en ligne.",
      status: "Ouvrir →",
      href: "/dashboard/stores",
      active: true,
    },
    {
      title: "Produits & Stocks",
      description: "Gérez vos articles physiques et fichiers numériques.",
      status: "Ouvrir →",
      href: "/dashboard/stores",
      active: true,
    },
    {
      title: "Commandes",
      description: "Suivez vos ventes, livraisons et remboursements.",
      status: "Ouvrir →",
      href: "/dashboard/orders",
      active: true,
    },
    {
      title: "Paiements & Revenus",
      description: "Consultez vos soldes, retraits et commissions (3 %).",
      status: "Ouvrir →",
      href: "/dashboard/finances",
      active: true,
    },
    {
      title: "Réseaux Sociaux",
      description: "Connectez vos comptes et programmez vos publications.",
      status: "Ouvrir →",
      href: "/dashboard/socials",
      active: true,
    },
    {
      title: "Abonnements",
      description: "Gérez votre formule gratuite ou vos offres premium.",
      status: "Ouvrir →",
      href: "/dashboard/subscriptions",
      active: true,
    },
  ];

  return (
    <main className="min-h-screen bg-neutral-950 text-white p-6 md:p-10">
      <div className="max-w-6xl mx-auto">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-neutral-800 pb-6 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-emerald-500">
              BESTONE99X — Tableau de bord
            </h1>
            <p className="text-sm text-neutral-400 mt-1">
              Connecté en tant que{" "}
              <span className="text-white font-medium">
                {user?.user_metadata?.full_name || user?.email}
              </span>
            </p>
          </div>
          <div className="flex items-center gap-3 self-start">
            <Link
              href="/"
              className="text-sm px-4 py-2 rounded-lg bg-neutral-900 border border-neutral-800 hover:border-emerald-500 transition"
            >
              Accueil</Link><Link href="/dashboard/profile" className="text-sm px-4 py-2 rounded-lg bg-neutral-900 border border-neutral-800 hover:border-emerald-500 transition">Profil</Link><Link href="/dashboard/admin" className="text-sm px-4 py-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/30 hover:bg-amber-500/20 transition">Admin</Link>
            <button
              onClick={handleLogout}
              className="text-sm px-4 py-2 rounded-lg bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20 transition"
            >
              Déconnexion
            </button>
          </div>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((mod) => (
            <Link
              href={mod.href}
              key={mod.title}
              className={`bg-neutral-900 border rounded-xl p-6 flex flex-col justify-between transition ${
                mod.active
                  ? "border-emerald-500/40 hover:border-emerald-500 cursor-pointer"
                  : "border-neutral-800 cursor-default"
              }`}
            >
              <div>
                <h2 className="font-bold text-lg text-white">{mod.title}</h2>
                <p className="text-sm text-neutral-400 mt-2">
                  {mod.description}
                </p>
              </div>
              <div className="mt-4">
                <span
                  className={`inline-block text-xs font-medium px-3 py-1 rounded-full border ${
                    mod.active
                      ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/40"
                      : "bg-emerald-500/10 text-emerald-400/70 border-emerald-500/20"
                  }`}
                >
                  {mod.status}
                </span>
              </div>
            </Link>
          ))}
        </section>
      </div>
    </main>
  );
}
