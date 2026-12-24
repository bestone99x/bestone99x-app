"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const loadOrders = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return router.push("/auth");

    const { data } = await supabase
      .from("orders")
      .select("*, products(name), stores(name)")
      .eq("seller_id", user.id)
      .order("created_at", { ascending: false });

    if (data) setOrders(data);
    setLoading(false);
  };

  useEffect(() => { loadOrders(); }, []);

  const updateStatus = async (orderId: string, newStatus: string) => {
    await supabase.from("orders").update({ status: newStatus }).eq("id", orderId);
    loadOrders();
  };

  const getWhatsAppLink = (order: any) => {
    const cleanPhone = String(order.customer_phone || "").replace(/[^0-9]/g, "");
    const phoneWithPrefix = cleanPhone.length === 10 ? `225${cleanPhone}` : cleanPhone;
    const text = encodeURIComponent(
      `Bonjour ${order.customer_name}, merci pour votre commande de "${order.products?.name || "votre article"}" (${Number(order.total_price).toLocaleString("fr-FR")} FCFA - ${order.payment_method || "Espèces"}) sur notre boutique ${order.stores?.name || "BESTONE99X"}. Nous confirmons la prise en charge !`
    );
    return "https://" + "wa.me/" + phoneWithPrefix + "?text=" + text;
  };

  return (
    <main className="min-h-screen bg-neutral-950 text-white p-6 md:p-10">
      <div className="max-w-5xl mx-auto">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-neutral-800 pb-6 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-emerald-500">
              BESTONE99X — Mes Commandes
            </h1>
            <p className="text-sm text-neutral-400 mt-1">
              Suivez les achats de vos clients, vos revenus nets et contactez-les sur WhatsApp.
            </p>
          </div>
          <Link href="/dashboard" className="text-sm px-4 py-2 rounded-lg bg-neutral-900 border border-neutral-800 hover:border-emerald-500 self-start">
            ← Tableau de bord
          </Link>
        </header>

        {loading ? (
          <p className="text-neutral-400 text-sm">Chargement des commandes...</p>
        ) : orders.length === 0 ? (
          <div className="bg-neutral-900/50 border border-dashed border-neutral-800 rounded-xl p-8 text-center">
            <p className="text-neutral-400 text-sm">
              Aucune commande reçue pour le moment. Partagez le lien de votre boutique publique pour recevoir vos premières ventes !
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => {
              const netSeller = Number(order.total_price) - Number(order.commission_amount);
              return (
                <div key={order.id} className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 flex flex-col md:flex-row justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {order.status}
                      </span>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                        {order.payment_method || "Espèces à la livraison"}
                      </span>
                      <span className="text-xs text-neutral-500">
                        Boutique : {order.stores?.name || "Boutique"}
                      </span>
                    </div>
                    <h3 className="font-bold text-lg text-white">
                      {order.products?.name || "Produit"} (x{order.quantity})
                    </h3>
                    <p className="text-xs text-neutral-300">
                      Client : <span className="font-semibold">{order.customer_name}</span> • Tél : <span className="text-emerald-400">{order.customer_phone}</span>
                    </p>
                    {order.customer_address && (
                      <p className="text-xs text-neutral-400">Livraison : {order.customer_address}</p>
                    )}
                    <div className="pt-2">
                      <a
                        href={getWhatsAppLink(order)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block text-xs font-semibold px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition"
                      >
                        Contacter sur WhatsApp ↗
                      </a>
                    </div>
                  </div>

                  <div className="flex flex-col sm:items-end justify-between gap-3">
                    <div className="sm:text-right">
                      <p className="text-lg font-bold text-white">{Number(order.total_price).toLocaleString("fr-FR")} FCFA</p>
                      <p className="text-xs text-neutral-400">
                        Commission (3 %) : -{Number(order.commission_amount).toLocaleString("fr-FR")} FCFA
                      </p>
                      <p className="text-xs font-semibold text-emerald-400">
                        Net vendeur : {netSeller.toLocaleString("fr-FR")} FCFA
                      </p>
                    </div>

                    <select
                      value={order.status}
                      onChange={(e) => updateStatus(order.id, e.target.value)}
                      className="px-3 py-1.5 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white"
                    >
                      <option value="En attente">En attente</option>
                      <option value="Confirmée">Confirmée</option>
                      <option value="En livraison">En livraison</option>
                      <option value="Livrée">Livrée</option>
                      <option value="Annulée">Annulée</option>
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
