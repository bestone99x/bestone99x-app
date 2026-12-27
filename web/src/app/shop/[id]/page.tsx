"use client";
import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";

function PublicShopContent() {
  const params = useParams();
  const storeId = params?.id as string;
  const [store, setStore] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("Espèces à la livraison");
  const [quantity, setQuantity] = useState(1);
  const [ordering, setOrdering] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    const loadShop = async () => {
      const { data: storeData } = await supabase.from("stores").select("*").eq("id", storeId).single();
      if (storeData) setStore(storeData);
      const { data: prodData } = await supabase.from("products").select("*").eq("store_id", storeId).order("created_at", { ascending: false });
      if (prodData) setProducts(prodData);
    };
    if (storeId) loadShop();
  }, [storeId]);

  const handleOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || !store) return;
    setOrdering(true);
    setSuccessMsg("");

    const total = Number(selectedProduct.price) * quantity;
    const commission = Math.round(total * 0.03);

    const { error } = await supabase.from("orders").insert({
      store_id: store.id,
      product_id: selectedProduct.id,
      seller_id: store.owner_id,
      customer_name: customerName,
      customer_phone: customerPhone,
      customer_address: customerAddress,
      payment_method: paymentMethod,
      quantity,
      total_price: total,
      commission_amount: commission,
    });

    if (error) {
      alert("Erreur lors de la commande : " + error.message);
    } else {
      setSuccessMsg(`Commande confirmée (${paymentMethod}) pour ${selectedProduct.name} ! Le vendeur vous contactera au ${customerPhone}.`);
      setSelectedProduct(null);
      setCustomerName("");
      setCustomerPhone("");
      setCustomerAddress("");
      setQuantity(1);
    }
    setOrdering(false);
  };

  if (!store) {
    return (
      <main className="min-h-screen bg-neutral-950 text-white flex items-center justify-center">
        <p className="text-neutral-400">Chargement de la boutique...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-neutral-950 text-white p-6 md:p-10">
      <div className="max-w-5xl mx-auto">
        {store.banner_url && <img src={store.banner_url} alt={store.name} className="w-full h-40 sm:h-52 object-cover rounded-xl mb-6 border border-neutral-800" />}
        <header className="border-b border-neutral-800 pb-6 mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              {store.category || "Boutique Officielle"}
            </span>
            <div className="flex items-center gap-3 mt-1">{store.logo_url && <img src={store.logo_url} alt={store.name} className="w-12 h-12 rounded-full object-cover border border-neutral-700" />}<h1 className="text-3xl font-bold">{store.name}</h1></div>
            {store.description && <p className="text-sm text-neutral-400 mt-2">{store.description}</p>}
          </div>
          <Link href="/" className="text-xs px-4 py-2 rounded-lg bg-neutral-900 border border-neutral-800 hover:border-emerald-500 self-start">
            Propulsé par BESTONE99X
          </Link>
        </header>

        {successMsg && (
          <div className="mb-8 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm">
            {successMsg}
          </div>
        )}

        {selectedProduct && (
          <div className="mb-8 bg-neutral-900 border border-emerald-500/40 rounded-xl p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold text-lg text-emerald-400">
                Commander : {selectedProduct.name}
              </h2>
              <button onClick={() => setSelectedProduct(null)} className="text-xs text-neutral-400 hover:text-white">
                Fermer ✕
              </button>
            </div>
            <form onSubmit={handleOrder} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input type="text" required placeholder="Votre nom complet *" value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-sm" />
              <input type="tel" required placeholder="Numéro de téléphone / WhatsApp *" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className="px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-sm" />
              <input type="text" placeholder="Commune / Quartier de livraison (ex: Abobo, Cocody...)" value={customerAddress} onChange={(e) => setCustomerAddress(e.target.value)} className="px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-sm" />
              <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-sm text-white">
                <option value="Espèces à la livraison">Espèces à la livraison (Cash)</option>
                <option value="Wave / Orange Money / MTN MoMo">Mobile Money (Wave / Orange / MTN)</option>
                <option value="Carte Bancaire">Carte Bancaire</option>
              </select>
              <div className="flex items-center gap-3">
                <label className="text-xs text-neutral-400">Quantité :</label>
                <input type="number" min="1" max={selectedProduct.stock || 99} value={quantity} onChange={(e) => setQuantity(Number(e.target.value))} className="w-24 px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-sm" />
              </div>
              <div className="sm:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-neutral-800">
                <p className="text-sm">
                  Total à payer : <span className="font-bold text-emerald-400 text-lg">{(Number(selectedProduct.price) * quantity).toLocaleString("fr-FR")} FCFA</span>
                </p>
                <button type="submit" disabled={ordering} className="px-6 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-semibold text-sm">
                  {ordering ? "Envoi..." : "Confirmer la commande"}
                </button>
              </div>
            </form>
          </div>
        )}

        <h2 className="font-bold text-xl mb-6">Articles disponibles ({products.length})</h2>
        {products.length === 0 ? (
          <p className="text-neutral-400 text-sm">Cette boutique n&apos;a pas encore publié d&apos;articles.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((item) => (
              <div key={item.id} className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden flex flex-col justify-between">
                <div>
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.name} className="w-full h-48 object-cover" />
                  ) : (
                    <div className="w-full h-48 bg-neutral-950 flex items-center justify-center text-neutral-600 text-xs">
                      Aucune photo
                    </div>
                  )}
                  <div className="p-5">
                    <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400">
                      {item.product_type === "physical" ? "Produit Physique" : "Produit Numérique"}
                    </span>
                    <h3 className="font-bold text-lg mt-2">{item.name}</h3>
                    {item.description && <p className="text-xs text-neutral-400 mt-1.5 line-clamp-3">{item.description}</p>}
                  </div>
                </div>
                <div className="p-5 pt-0 flex items-center justify-between gap-3">
                  <span className="font-bold text-emerald-400">{Number(item.price).toLocaleString("fr-FR")} FCFA</span>
                  <button
                    onClick={() => { setSelectedProduct(item); setSuccessMsg(""); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold"
                  >
                    Commander
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

export default function PublicShopPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-950 text-emerald-400 flex items-center justify-center">Chargement...</div>}>
      <PublicShopContent />
    </Suspense>
  );
}
