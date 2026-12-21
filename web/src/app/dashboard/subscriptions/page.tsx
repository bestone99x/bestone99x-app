"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";

export default function SubscriptionsPage() {
  const router = useRouter();
  const [currentPlan, setCurrentPlan] = useState("Gratuit (Starter)");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const plans = [
    {
      name: "Gratuit (Starter)",
      price: 0,
      period: "Pour démarrer",
      features: [
        "1 boutique en ligne",
        "Jusqu'à 10 produits actifs",
        "Commission standard de 3 %",
        "Tableau de bord et suivi des commandes",
      ],
    },
    {
      name: "Pro Entrepreneur",
      price: 9900,
      period: "/ mois",
      features: [
        "Jusqu'à 5 boutiques en ligne",
        "Produits physiques et numériques illimités",
        "Publication multi-réseaux sociaux",
        "Statistiques détaillées des ventes",
      ],
    },
    {
      name: "Business International",
      price: 24900,
      period: "/ mois",
      features: [
        "Boutiques illimitées",
        "Programmation automatique & IA",
        "Support prioritaire 24/7",
        "Outils avancés d'export et d'équipe",
      ],
    },
  ];

  useEffect(() => {
    const loadSub = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return router.push("/auth");

      const { data } = await supabase
        .from("subscriptions")
        .select("*")
        .eq("user_id", user.id)
        .single();

      if (data) setCurrentPlan(data.plan_name);
      setLoading(false);
    };
    loadSub();
  }, []);

  const handleSelectPlan = async (planName: string, price: number) => {
    setSaving(true);
    setMessage("");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from("subscriptions").upsert(
      {
        user_id: user.id,
        plan_name: planName,
        price,
        status: "Actif",
        updated_at: new Date().toISOString(),
      },
      { onConflict: "user_id" }
    );

    if (error) {
      setMessage("Erreur : " + error.message);
    } else {
      setCurrentPlan(planName);
      setMessage(`Formule « ${planName} » activée avec succès (Mode test sans débit réel).`);
    }
    setSaving(false);
  };

  return (
    <main className="min-h-screen bg-neutral-950 text-white p-6 md:p-10">
      <div className="max-w-5xl mx-auto">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-neutral-800 pb-6 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-emerald-500">
              BESTONE99X — Abonnements
            </h1>
            <p className="text-sm text-neutral-400 mt-1">
              Formule actuelle : <span className="text-white font-semibold">{currentPlan}</span>
            </p>
          </div>
          <Link href="/dashboard" className="text-sm px-4 py-2 rounded-lg bg-neutral-900 border border-neutral-800 hover:border-emerald-500 self-start">
            ← Tableau de bord
          </Link>
        </header>

        {message && (
          <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">
            {message}
          </div>
        )}

        {loading ? (
          <p className="text-neutral-400 text-sm">Chargement des offres...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan) => {
              const isCurrent = currentPlan === plan.name;
              return (
                <div
                  key={plan.name}
                  className={`bg-neutral-900 border rounded-xl p-6 flex flex-col justify-between ${
                    isCurrent ? "border-emerald-500" : "border-neutral-800"
                  }`}
                >
                  <div>
                    <div className="flex justify-between items-center">
                      <h2 className="font-bold text-lg text-white">{plan.name}</h2>
                      {isCurrent && (
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400">
                          Actif
                        </span>
                      )}
                    </div>
                    <p className="mt-4">
                      <span className="text-2xl font-bold text-emerald-400">
                        {plan.price === 0 ? "Gratuit" : `${plan.price.toLocaleString("fr-FR")} FCFA`}
                      </span>
                      <span className="text-xs text-neutral-400 ml-1">{plan.period}</span>
                    </p>
                    <ul className="mt-6 space-y-2.5 text-xs text-neutral-300">
                      {plan.features.map((f) => (
                        <li key={f}>✓ {f}</li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => handleSelectPlan(plan.name, plan.price)}
                    disabled={saving || isCurrent}
                    className={`mt-6 w-full py-2.5 rounded-lg font-semibold text-sm transition ${
                      isCurrent
                        ? "bg-neutral-800 text-neutral-400 cursor-default"
                        : "bg-emerald-600 hover:bg-emerald-500 text-white"
                    }`}
                  >
                    {isCurrent ? "Formule active" : "Choisir cette formule"}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
