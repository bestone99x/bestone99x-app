"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";

const ADMIN_EMAIL = "bestservice.ci225@gmail.com";

export default function AdminPage() {
  const router = useRouter();
  const [authorized, setAuthorized] = useState(false);
  const [commissionRate, setCommissionRate] = useState("3");
  const [proPrice, setProPrice] = useState("9900");
  const [businessPrice, setBusinessPrice] = useState("24900");
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [stats, setStats] = useState({ stores: 0, products: 0, orders: 0, payouts: 0 });
  const [payouts, setPayouts] = useState<any[]>([]);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const loadAdminData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user || user.email !== ADMIN_EMAIL) {
      router.push("/dashboard");
      return;
    }
    setAuthorized(true);

    const { data: settings } = await supabase.from("platform_settings").select("*").eq("id", 1).single();
    if (settings) {
      setCommissionRate(String(settings.commission_rate));
      setProPrice(String(settings.pro_price));
      setBusinessPrice(String(settings.business_price));
      setMaintenanceMode(Boolean(settings.maintenance_mode));
    }

    const [{ count: sCount }, { count: pCount }, { count: oCount }, { data: payoutList }] = await Promise.all([
      supabase.from("stores").select("*", { count: "exact", head: true }),
      supabase.from("products").select("*", { count: "exact", head: true }),
      supabase.from("orders").select("*", { count: "exact", head: true }),
      supabase.from("payouts").select("*").order("created_at", { ascending: false }),
    ]);

    setStats({
      stores: sCount || 0,
      products: pCount || 0,
      orders: oCount || 0,
      payouts: payoutList?.length || 0,
    });
    if (payoutList) setPayouts(payoutList);
  };

  useEffect(() => { loadAdminData(); }, []);

  const togglePlatform = async () => {
    const next = !maintenanceMode;
    const { error } = await supabase
      .from("platform_settings")
      .update({ maintenance_mode: next, updated_at: new Date().toISOString() })
      .eq("id", 1);
    if (error) {
      setMessage("Erreur : " + error.message);
    } else {
      setMaintenanceMode(next);
      setMessage(next ? "Plateforme FERMÉE au public." : "Plateforme ROUVERTE au public.");
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    const { error } = await supabase
      .from("platform_settings")
      .update({
        commission_rate: Number(commissionRate),
        pro_price: Number(proPrice),
        business_price: Number(businessPrice),
        updated_at: new Date().toISOString(),
      })
      .eq("id", 1);
    setMessage(error ? "Erreur : " + error.message : "Tarifs et commission enregistrés.");
    setSaving(false);
  };

  const handlePayoutStatus = async (id: string, status: string) => {
    await supabase.from("payouts").update({ status }).eq("id", id);
    loadAdminData();
  };

  if (!authorized) {
    return (
      <main className="min-h-screen bg-neutral-950 text-white flex items-center justify-center p-6">
        <p className="text-neutral-400 text-sm">Vérification des droits propriétaire...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-neutral-950 text-white p-6 md:p-10">
      <div className="max-w-5xl mx-auto space-y-6">
        <header className="flex items-center justify-between gap-4 border-b border-neutral-800 pb-5">
          <div>
            <p className="text-xs font-bold uppercase text-amber-400">Espace Propriétaire</p>
            <h1 className="text-2xl font-bold mt-1">Administration BESTONE99X</h1>
          </div>
          <Link href="/dashboard" className="text-sm px-4 py-2 rounded-lg bg-neutral-900 border border-neutral-800">
            ← Tableau de bord
          </Link>
        </header>

        <div className="p-5 rounded-xl border border-amber-500/40 bg-amber-500/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase font-bold text-amber-400">Contrôle maître</p>
            <p className="text-sm mt-1">État : {maintenanceMode ? "FERMÉE au public" : "OUVERTE au public"}</p>
          </div>
          <button type="button" onClick={togglePlatform} className="px-4 py-2.5 rounded-lg font-bold text-xs bg-amber-500 text-black">
            {maintenanceMode ? "Rouvrir la plateforme" : "Fermer la plateforme maintenant"}
          </button>
        </div>

        {message && <p className="text-xs text-emerald-400 bg-emerald-500/10 p-3 rounded-lg">{message}</p>}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4"><p className="text-xs text-neutral-400">Boutiques</p><p className="text-xl font-bold mt-1">{stats.stores}</p></div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4"><p className="text-xs text-neutral-400">Produits</p><p className="text-xl font-bold mt-1">{stats.products}</p></div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4"><p className="text-xs text-neutral-400">Commandes</p><p className="text-xl font-bold text-emerald-400 mt-1">{stats.orders}</p></div>
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-4"><p className="text-xs text-neutral-400">Retraits</p><p className="text-xl font-bold text-amber-400 mt-1">{stats.payouts}</p></div>
        </div>

        <form onSubmit={handleSaveSettings} className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 space-y-3">
          <h2 className="font-bold text-amber-400">Tarifs & Commission</h2>
          <input type="number" step="0.1" value={commissionRate} onChange={(e) => setCommissionRate(e.target.value)} placeholder="Commission (%)" className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-sm" />
          <input type="number" value={proPrice} onChange={(e) => setProPrice(e.target.value)} placeholder="Prix Pro (FCFA)" className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-sm" />
          <input type="number" value={businessPrice} onChange={(e) => setBusinessPrice(e.target.value)} placeholder="Prix Business (FCFA)" className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-sm" />
          <button type="submit" disabled={saving} className="w-full py-2.5 rounded-lg bg-amber-500 text-black font-bold text-sm">
            {saving ? "Enregistrement..." : "Enregistrer les règles"}
          </button>
        </form>

        <div className="space-y-3">
          <h2 className="font-bold">Retraits vendeurs ({payouts.length})</h2>
          {payouts.map((p) => (
            <div key={p.id} className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 flex flex-wrap justify-between items-center gap-3">
              <div>
                <p className="text-xs text-amber-400">{p.status}</p>
                <p className="font-bold text-sm">{Number(p.amount).toLocaleString("fr-FR")} FCFA — {p.method}</p>
                <p className="text-xs text-neutral-400">{p.account_details}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => handlePayoutStatus(p.id, "Validé / Payé")} className="text-xs px-3 py-1.5 rounded-lg bg-emerald-600 font-semibold">Valider</button>
                <button type="button" onClick={() => handlePayoutStatus(p.id, "Refusé")} className="text-xs px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400">Refuser</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
