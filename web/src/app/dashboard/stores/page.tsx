"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";

type Store = {
  id: string;
  name: string;
  description: string | null;
  category: string | null;
  created_at: string;
};

export default function StoresPage() {
  const router = useRouter();
  const [stores, setStores] = useState<Store[]>([]);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Électronique & Téléphones");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [message, setMessage] = useState("");

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const loadStores = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      router.push("/auth");
      return;
    }

    const { data } = await supabase
      .from("stores")
      .select("*")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false });

    if (data) setStores(data);
    setLoading(false);
  };

  useEffect(() => {
    loadStores();
  }, []);

  const handleCreateStore = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setMessage("");

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from("stores").insert({
      owner_id: user.id,
      name,
      category,
      description,
    });

    if (error) {
      setMessage("Erreur : " + error.message);
    } else {
      setMessage("Boutique créée avec succès !");
      setName("");
      setDescription("");
      loadStores();
    }
    setCreating(false);
  };

  return (
    <main className="min-h-screen bg-neutral-950 text-white p-6 md:p-10">
      <div className="max-w-5xl mx-auto">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-neutral-800 pb-6 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-emerald-500">
              BESTONE99X — Mes Boutiques
            </h1>
            <p className="text-sm text-neutral-400 mt-1">
              Créez et gérez vos espaces commerciaux en ligne.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="text-sm px-4 py-2 rounded-lg bg-neutral-900 border border-neutral-800 hover:border-emerald-500 transition self-start"
          >
            ← Retour au tableau de bord
          </Link>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Formulaire de création */}
          <form
            onSubmit={handleCreateStore}
            className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 space-y-4 h-fit"
          >
            <h2 className="font-bold text-lg text-white">Ouvrir une boutique</h2>

            <div>
              <label className="block text-xs text-neutral-400 mb-1">
                Nom commercial *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Abidjan Tech Store"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-sm focus:border-emerald-500 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-neutral-400 mb-1">
                Catégorie principale
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-sm focus:border-emerald-500 outline-none"
              >
                <option>Électronique & Téléphones</option>
                <option>Mode, Vêtements & Chaussures</option>
                <option>Produits Numériques & Formations</option>
                <option>Beauté & Accessoires</option>
                <option>Maison & Équipements</option>
                <option>Autre</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-neutral-400 mb-1">
                Description
              </label>
              <textarea
                rows={3}
                placeholder="Présentez votre activité à vos clients..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-sm focus:border-emerald-500 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={creating}
              className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-semibold text-sm transition disabled:opacity-50"
            >
              {creating ? "Création en cours..." : "+ Créer la boutique"}
            </button>

            {message && (
              <p className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-lg">
                {message}
              </p>
            )}
          </form>

          {/* Liste des boutiques */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="font-bold text-lg text-white">
              Vos boutiques actives ({stores.length})
            </h2>

            {loading ? (
              <p className="text-sm text-neutral-400">Chargement...</p>
            ) : stores.length === 0 ? (
              <div className="bg-neutral-900/50 border border-dashed border-neutral-800 rounded-xl p-8 text-center">
                <p className="text-neutral-400 text-sm">
                  Vous n&apos;avez pas encore de boutique. Utilisez le formulaire pour créer votre première boutique !
                </p>
              </div>
            ) : (
              stores.map((store) => (
                <div
                  key={store.id}
                  className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <span className="text-xs text-emerald-400 font-medium">
                      {store.category}
                    </span>
                    <h3 className="text-lg font-bold text-white mt-0.5">
                      {store.name}
                    </h3>
                    <p className="text-sm text-neutral-400 mt-1">
                      {store.description || "Aucune description."}
                    </p>
                  </div>
                  <Link
                    href={`/shop/${store.id}`} target="_blank" className="text-xs font-semibold px-3 py-2 rounded-lg bg-neutral-950 text-white border border-neutral-700 hover:border-emerald-500 transition">Vitrine client ↗</Link><Link href={`/dashboard/stores/${store.id}`}
                    className="text-xs font-semibold px-4 py-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/20 transition self-start sm:self-center whitespace-nowrap"
                  >
                    Gérer les produits →
                  </Link>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
