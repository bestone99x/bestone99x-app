"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";

export default function HomePage() {
  const [products, setProducts] = useState<any[]>([]);
  const [stores, setStores] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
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
          .limit(30),
        supabase
          .from("stores")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(12),
      ]);

      if (prodList) setProducts(prodList);
      if (storeList) setStores(storeList);
      setLoading(false);
    };
    loadMarketplace();
  }, []);

  const filteredProducts = products.filter((item) => {
    const matchesType = filterType === "all" || item.product_type === filterType;
    const q = search.trim().toLowerCase();
    const matchesQuery =
      !q ||
      String(item.name || "").toLowerCase().includes(q) ||
      String(item.description || "").toLowerCase().includes(q);
    return matchesType && matchesQuery;
  });

  return (
    <main className="min-h-screen bg-neutral-950 text-white">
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

      <section id="catalogue" className="max-w-6xl mx-auto px-6 py-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl font-bold">Catalogue ({filteredProducts.length})</h2>
            <p className="text-sm text-neutral-400 mt-1">
              Articles physiques et contenus numériques disponibles immédiatement.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-2 w-full md:w-auto">
            <input
              type="search"
              placeholder="Rechercher un produit..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="px-3.5 py-2 rounded-lg bg-neutral-900 border border-neutral-800 text-sm outline-none focus:border-emerald-500"
            />
            <div className="flex gap-1.5">
              {[
                { key: "all", label: "Tous" },
                { key: "physical", label: "Physique" },
                { key: "digital", label: "Numérique" },
              ].map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilterType(tab.key)}
                  className={`text-xs px-3 py-2 rounded-lg border transition ${
                    filterType === tab.key
                      ? "bg-emerald-600 border-emerald-500 text-white font-semibold"
                      : "bg-neutral-900 border-neutral-800 text-neutral-400"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <p className="text-neutral-400 text-sm">Chargement du catalogue...</p>
        ) : filteredProducts.length === 0 ? (
          <p className="text-neutral-400 text-sm bg-neutral-900 border border-neutral-800 rounded-xl p-6 text-center">
            Aucun produit ne correspond à votre recherche.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProducts.map((item) => (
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
                <div className="flex items-center gap-3">
                  {store.logo_url && (
                    <img src={store.logo_url} alt={store.name} className="w-11 h-11 rounded-full object-cover border border-neutral-700" />
                  )}
                  <div>
                    <span className="text-xs text-emerald-400 font-medium">{store.category}</span>
                    <h3 className="font-bold text-lg">{store.name}</h3>
                  </div>
                </div>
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
