"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";

export default function HomePage() {
  const [products, setProducts] = useState<any[]>([]);
  const [stores, setStores] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    const loadMarketplace = async () => {
      const [{ data: prodList }, { data: storeList }] = await Promise.all([
        supabase
          .from("products")
          .select("*, stores(id, name)")
          .order("created_at", { ascending: false })
          .limit(6),
        supabase
          .from("stores")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(6),
      ]);

      if (prodList) setProducts(prodList);
      if (storeList) setStores(storeList);
      setLoading(false);
    };
    loadMarketplace();
  }, []);

  return (
    <main className="min-h-screen bg-neutral-950 text-white">
      {/* Barre de navigation */}
      <nav className="border-b border-neutral-800 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-xl font-extrabold tracking-tight text-emerald-500">
            BESTONE99X
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/auth"
              className="text-sm px-4 py-2 rounded-lg bg-neutral-900 border border-neutral-800 hover:border-emerald-500 transition"
            >
              Connexion
            </Link>
            <Link
              href="/dashboard"
              className="text-sm px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-semibold transition"
            >
              Espace Vendeur
            </Link>
          </div>
        </div>
      </nav>

      {/* Bannière principale */}
      <section className="px-6 py-16 text-center border-b border-neutral-900">
        <div className="max-w-3xl mx-auto space-y-5">
          <span className="text-xs font-semibold uppercase tracking-widest text-emerald-400">
            COMMERCE • TECHNOLOGIE • OPPORTUNITÉS
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold leading-tight">
            Le commerce mondial, <span className="text-emerald-500">autrement.</span>
          </h1>
          <p className="text-neutral-400 text-base md:text-lg">
            BESTONE99X connecte les vendeurs, les acheteurs et les créateurs dans un même espace numérique sécurisé.
          </p>
          <div className="pt-2 flex flex-wrap justify-center gap-4">
            <Link
              href="/auth"
              className="px-6 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-semibold text-sm transition"
            >
              Ouvrir ma boutique gratuitement
            </Link>
            <a
              href="#catalogue"
              className="px-6 py-3 rounded-lg bg-neutral-900 border border-neutral-800 hover:border-emerald-500 font-semibold text-sm transition"
            >
              Explorer les produits
            </a>
          </div>
        </div>
      </section>

      {/* Produits en vedette */}
      <section id="catalogue" className="max-w-6xl mx-auto px-6 py-14">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold">Derniers produits publiés</h2>
            <p className="text-sm text-neutral-400 mt-1">
              Articles physiques et contenus numériques disponibles immédiatement.
            </p>
          </div>
        </div>

        {loading ? (
          <p className="text-neutral-400 text-sm">Chargement du catalogue...</p>
        ) : products.length === 0 ? (
          <p className="text-neutral-400 text-sm bg-neutral-900 border border-neutral-800 rounded-xl p-6 text-center">
            Aucun produit publié pour le moment.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((item) => (
              <div
                key={item.id}
                className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div>
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.name} className="w-full h-48 object-cover" />
                  ) : (
                    <div className="w-full h-48 bg-neutral-950 flex items-center justify-center text-neutral-600 text-xs">
                      BESTONE99X Officiel
                    </div>
                  )}
                  <div className="p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400">
                        {item.product_type === "physical" ? "Physique" : "Numérique"}
                      </span>
                      <span className="text-xs text-neutral-400 truncate">
                        Boutique : {item.stores?.name || "Officielle"}
                      </span>
                    </div>
                    <h3 className="font-bold text-lg mt-2">{item.name}</h3>
                    {item.description && (
                      <p className="text-xs text-neutral-400 mt-1.5 line-clamp-2">{item.description}</p>
                    )}
                  </div>
                </div>
                <div className="p-5 pt-0 flex items-center justify-between gap-3">
                  <span className="font-bold text-emerald-400">
                    {Number(item.price).toLocaleString("fr-FR")} FCFA
                  </span>
                  <Link
                    href={`/shop/${item.store_id}`}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold transition"
                  >
                    Voir & Commander
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Boutiques partenaires */}
      {stores.length > 0 && (
        <section className="max-w-6xl mx-auto px-6 pb-16">
          <h2 className="text-2xl font-bold mb-6">Boutiques actives</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {stores.map((store) => (
              <Link
                key={store.id}
                href={`/shop/${store.id}`}
                className="bg-neutral-900 border border-neutral-800 hover:border-emerald-500 rounded-xl p-5 transition block"
              >
                <span className="text-xs text-emerald-400 font-medium">{store.category}</span>
                <h3 className="font-bold text-lg mt-1">{store.name}</h3>
                <p className="text-xs text-neutral-400 mt-1 line-clamp-2">
                  {store.description || "Visiter la boutique officielle."}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
