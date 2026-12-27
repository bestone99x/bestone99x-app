"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";

export default function StoresPage() {
  const router = useRouter();
  const [stores, setStores] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Électronique & Téléphones");
  const [description, setDescription] = useState("");
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const loadStores = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return router.push("/auth");
    const { data } = await supabase
      .from("stores")
      .select("*")
      .eq("owner_id", user.id)
      .order("created_at", { ascending: false });
    if (data) setStores(data);
  };

  useEffect(() => { loadStores(); }, []);

  const uploadImage = async (file: File, prefix: string, userId: string) => {
    const ext = file.name.split(".").pop();
    const fileName = `${prefix}-${userId}-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("product-images").upload(fileName, file);
    if (error) throw new Error(error.message);
    const { data } = supabase.storage.from("product-images").getPublicUrl(fileName);
    return data.publicUrl;
  };

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setCategory("Électronique & Téléphones");
    setDescription("");
    setLogoFile(null);
    setBannerFile(null);
  };

  const startEdit = (store: any) => {
    setEditingId(store.id);
    setName(store.name || "");
    setCategory(store.category || "Électronique & Téléphones");
    setDescription(store.description || "");
    setLogoFile(null);
    setBannerFile(null);
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: string, storeName: string) => {
    if (!confirm(`Supprimer la boutique « ${storeName} » et tous ses produits ?`)) return;
    await supabase.from("stores").delete().eq("id", id);
    if (editingId === id) resetForm();
    setMessage("Boutique supprimée.");
    loadStores();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    try {
      const payload: any = { name, category, description };
      if (logoFile) payload.logo_url = await uploadImage(logoFile, "logo", user.id);
      if (bannerFile) payload.banner_url = await uploadImage(bannerFile, "banner", user.id);

      if (editingId) {
        const { error } = await supabase.from("stores").update(payload).eq("id", editingId);
        if (error) throw new Error(error.message);
        setMessage("Boutique mise à jour avec succès !");
      } else {
        const { error } = await supabase.from("stores").insert({ ...payload, owner_id: user.id });
        if (error) throw new Error(error.message);
        setMessage("Boutique créée avec succès !");
      }
      resetForm();
      loadStores();
    } catch (err: any) {
      setMessage("Erreur : " + err.message);
    }
    setSaving(false);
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
              Créez, personnalisez (logo et bannière) et gérez vos boutiques en ligne.
            </p>
          </div>
          <Link href="/dashboard" className="text-sm px-4 py-2 rounded-lg bg-neutral-900 border border-neutral-800 hover:border-emerald-500 self-start">
            ← Tableau de bord
          </Link>
        </header>

        <form onSubmit={handleSubmit} className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 space-y-4 mb-10">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-lg">
              {editingId ? "Modifier la boutique" : "Ouvrir une boutique"}
            </h2>
            {editingId && (
              <button type="button" onClick={resetForm} className="text-xs text-neutral-400 hover:text-white">
                Annuler
              </button>
            )}
          </div>
          <input type="text" required placeholder="Nom de la boutique *" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-sm" />
          <input type="text" placeholder="Catégorie" value={category} onChange={(e) => setCategory(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-sm" />
          <textarea rows={2} placeholder="Description de la boutique..." value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-sm" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-neutral-400 mb-1">Logo de la boutique</label>
              <input type="file" accept="image/*" onChange={(e) => setLogoFile(e.target.files?.[0] || null)} className="w-full text-xs text-neutral-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-emerald-600 file:text-white" />
            </div>
            <div>
              <label className="block text-xs text-neutral-400 mb-1">Bannière de couverture</label>
              <input type="file" accept="image/*" onChange={(e) => setBannerFile(e.target.files?.[0] || null)} className="w-full text-xs text-neutral-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-emerald-600 file:text-white" />
            </div>
          </div>
          <button type="submit" disabled={saving} className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-semibold text-sm">
            {saving ? "Enregistrement..." : editingId ? "Enregistrer les modifications" : "+ Créer la boutique"}
          </button>
          {message && <p className="text-xs text-emerald-400 bg-emerald-500/10 p-3 rounded-lg">{message}</p>}
        </form>

        <h2 className="font-bold text-lg mb-4">Vos boutiques actives ({stores.length})</h2>
        <div className="space-y-4">
          {stores.map((store) => (
            <div key={store.id} className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden">
              {store.banner_url && (
                <img src={store.banner_url} alt={store.name} className="w-full h-28 object-cover" />
              )}
              <div className="p-5 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  {store.logo_url && (
                    <img src={store.logo_url} alt={store.name} className="w-12 h-12 rounded-full object-cover border border-neutral-700" />
                  )}
                  <div>
                    <span className="text-xs text-emerald-400">{store.category}</span>
                    <h3 className="font-bold text-lg">{store.name}</h3>
                  </div>
                </div>
                {store.description && <p className="text-xs text-neutral-400">{store.description}</p>}
                <div className="flex flex-wrap gap-2">
                  <Link href={`/shop/${store.id}`} target="_blank" className="text-xs font-semibold px-3 py-2 rounded-lg bg-neutral-950 text-white border border-neutral-700 hover:border-emerald-500">
                    Vitrine client ↗
                  </Link>
                  <Link href={`/dashboard/stores/${store.id}`} className="text-xs font-semibold px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white">
                    Gérer les produits →
                  </Link>
                  <button type="button" onClick={() => startEdit(store)} className="text-xs px-3 py-2 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white">
                    Modifier
                  </button>
                  <button type="button" onClick={() => handleDelete(store.id, store.name)} className="text-xs px-3 py-2 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20">
                    Supprimer
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
