"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";

export default function FinancesPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [payouts, setPayouts] = useState<any[]>([]);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("Wave / Orange Money / MTN MoMo");
  const [accountDetails, setAccountDetails] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const loadFinances = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return router.push("/auth");

    const { data: orderData } = await supabase
      .from("orders")
      .select("*")
      .eq("seller_id", user.id)
      .neq("status", "Annulée");

    const { data: payoutData } = await supabase
      .from("payouts")
      .select("*")
      .eq("seller_id", user.id)
      .order("created_at", { ascending: false });

    if (orderData) setOrders(orderData);
    if (payoutData) setPayouts(payoutData);
    setLoading(false);
  };

  useEffect(() => { loadFinances(); }, []);

  const grossRevenue = orders.reduce((acc, o) => acc + Number(o.total_price), 0);
  const totalCommissions = orders.reduce((acc, o) => acc + Number(o.commission_amount), 0);
  const netEarnings = grossRevenue - totalCommissions;
  const totalWithdrawn = payouts
    .filter((p) => p.status !== "Refusé")
    .reduce((acc, p) => acc + Number(p.amount), 0);
  const availableBalance = Math.max(0, netEarnings - totalWithdrawn);

  const handleRequestPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage("");
    const reqAmount = Number(amount);

    if (reqAmount <= 0 || reqAmount > availableBalance) {
      setMessage("Montant invalide ou supérieur à votre solde disponible.");
      return;
    }

    setSubmitting(true);
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from("payouts").insert({
      seller_id: user.id,
      amount: reqAmount,
      method,
      account_details: accountDetails,
    });

    if (error) {
      setMessage("Erreur : " + error.message);
    } else {
      setMessage("Demande de retrait enregistrée (Mode test / Validation admin).");
      setAmount("");
      setAccountDetails("");
      loadFinances();
    }
    setSubmitting(false);
  };

  return (
    <main className="min-h-screen bg-neutral-950 text-white p-6 md:p-10">
      <div className="max-w-5xl mx-auto">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-neutral-800 pb-6 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-emerald-500">
              BESTONE99X — Paiements & Revenus
            </h1>
            <p className="text-sm text-neutral-400 mt-1">
              Journal financier, commissions (3 %) et demandes de retrait.
            </p>
          </div>
          <Link href="/dashboard" className="text-sm px-4 py-2 rounded-lg bg-neutral-900 border border-neutral-800 hover:border-emerald-500 self-start">
            ← Tableau de bord
          </Link>
        </header>

        {/* Résumé financier */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5">
            <p className="text-xs text-neutral-400">Chiffre d&apos;affaires brut</p>
            <p className="text-xl font-bold text-white mt-1">{grossRevenue.toLocaleString("fr-FR")} FCFA</p>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5">
            <p className="text-xs text-neutral-400">Commissions plateforme (3 %)</p>
            <p className="text-xl font-bold text-amber-400 mt-1">-{totalCommissions.toLocaleString("fr-FR")} FCFA</p>
          </div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5">
            <p className="text-xs text-neutral-400">Déjà retiré / En cours</p>
            <p className="text-xl font-bold text-neutral-300 mt-1">{totalWithdrawn.toLocaleString("fr-FR")} FCFA</p>
          </div>
          <div className="bg-neutral-900 border border-emerald-500/40 rounded-xl p-5">
            <p className="text-xs text-emerald-400 font-medium">Solde disponible</p>
            <p className="text-2xl font-bold text-emerald-400 mt-1">{availableBalance.toLocaleString("fr-FR")} FCFA</p>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <form onSubmit={handleRequestPayout} className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 space-y-4 h-fit">
            <h2 className="font-bold text-lg">Demander un retrait</h2>
            <div>
              <label className="block text-xs text-neutral-400 mb-1">Montant (FCFA) *</label>
              <input type="number" required min="500" max={availableBalance} placeholder={`Max: ${availableBalance}`} value={amount} onChange={(e) => setAmount(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-sm" />
            </div>
            <div>
              <label className="block text-xs text-neutral-400 mb-1">Moyen de paiement</label>
              <select value={method} onChange={(e) => setMethod(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-sm">
                <option>Wave / Orange Money / MTN MoMo</option>
                <option>Virement Bancaire International</option>
                <option>PayPal / Stripe Connect</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-neutral-400 mb-1">Numéro ou IBAN de réception *</label>
              <input type="text" required placeholder="Ex: +225 07 XX XX XX XX" value={accountDetails} onChange={(e) => setAccountDetails(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-sm" />
            </div>
            <button type="submit" disabled={submitting || availableBalance <= 0} className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-semibold text-sm disabled:opacity-50">
              {submitting ? "Traitement..." : "Valider la demande"}
            </button>
            {message && <p className="text-xs text-emerald-400 bg-emerald-500/10 p-3 rounded-lg">{message}</p>}
          </form>

          <div className="lg:col-span-2 space-y-4">
            <h2 className="font-bold text-lg">Historique des retraits ({payouts.length})</h2>
            {loading ? (
              <p className="text-sm text-neutral-400">Chargement...</p>
            ) : payouts.length === 0 ? (
              <p className="text-neutral-400 text-sm bg-neutral-900/50 border border-dashed border-neutral-800 rounded-xl p-8 text-center">
                Aucune demande de retrait enregistrée.
              </p>
            ) : (
              payouts.map((p) => (
                <div key={p.id} className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 flex justify-between items-center gap-4">
                  <div>
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      {p.status}
                    </span>
                    <h3 className="font-bold mt-1">{p.method}</h3>
                    <p className="text-xs text-neutral-400">Compte : {p.account_details}</p>
                  </div>
                  <div className="text-emerald-400 font-bold text-lg">
                    {Number(p.amount).toLocaleString("fr-FR")} FCFA
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
