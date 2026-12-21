"use client";
import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";

function StoreProductsContent() {
  const params = useParams();
  const storeId = params?.id as string;
  const router = useRouter();
  const [storeName, setStoreName] = useState("");
  const [products, setProducts] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [productType, setProductType] = useState("physical");
  const [stock, setStock] = useState("10");
  const [digitalUrl, setDigitalUrl] = useState("");
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return router.push("/auth");
    const { data: store } = await supabase.from("stores").select("name").eq("id", storeId).single();
    if (store) setStoreName(store.name);
    const { data: items } = await supabase.from("products").select("*").eq("store_id", storeId).order("created_at", { ascending: false });
    if (items) setProducts(items);
  };

  useEffect(() => { if (storeId) loadData(); }, [storeId]);

  const resetForm = () => {
    setEditingId(null);
    setName("");
    setPrice("");
    setProductType("physical");
    setStock("10");
    setDigitalUrl("");
    setDescription("");
    setImageFile(null);
  };

  const startEdit = (item: any) => {
    setEditingId(item.id);
    setName(item.name);
    setPrice(String(item.price));
    setProductType(item.product_type || "physical");
    setStock(String(item.stock ?? 10));
    setDigitalUrl(item.digital_url || "");
    setDescription(item.description || "");
    setImageFile(null);
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id: string, itemName: string) => {
    if (!confirm(`Supprimer définitivement « ${itemName} » ?`)) return;
    await supabase.from("products").delete().eq("id", id);
    if (editingId === id) resetForm();
    loadData();
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    let publicImageUrl: string | undefined = undefined;

    if (imageFile) {
      const fileExt = imageFile.name.split(".").pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from("product-images")
        .upload(fileName, imageFile);

      if (uploadError) {
        setMessage("Erreur photo : " + uploadError.message);
        setSaving(false);
        return;
      }

      const { data: urlData } = supabase.storage
        .from("product-images")
        .getPublicUrl(fileName);
      publicImageUrl = urlData.publicUrl;
    }

    const payload: any = {
      name,
      description,
      price: Number(price),
      product_type: productType,
      stock: productType === "physical" ? Number(stock) : null,
      digital_url: productType === "digital" ? digitalUrl : null,
    };
    if (publicImageUrl) payload.image_url = publicImageUrl;

    if (editingId) {
      const { error } = await supabase.from("products").update(payload).eq("id", editingId);
      if (error) {
        setMessage("Erreur : " + error.message);
      } else {
        setMessage("Produit mis à jour avec succès !");
        resetForm();
        loadData();
      }
    } else {
      const { error } = await supabase.from("products").insert({
        ...payload,
        store_id: storeId,
        owner_id: user.id,
        image_url: publicImageUrl || null,
      });
      if (error) {
        setMessage("Erreur : " + error.message);
      } else {
        setMessage("Produit ajouté avec succès !");
        resetForm();
        loadData();
      }
    }
    setSaving(false);
  };

  return (
    <main className="min-h-screen bg-neutral-950 text-white p-6 md:p-10">
      <div className="max-w-5xl mx-auto">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-neutral-800 pb-6 mb-8">
          <div>
            <p className="text-xs text-emerald-400 uppercase font-semibold">Catalogue Boutique</p>
            <h1 className="text-2xl font-bold mt-1">{storeName || "Ma Boutique"}</h1>
          </div>
          <Link href="/dashboard/stores" className="text-sm px-4 py-2 rounded-lg bg-neutral-900 border border-neutral-800 hover:border-emerald-500 self-start">
            ← Mes boutiques
          </Link>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <form onSubmit={handleSaveProduct} className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 space-y-4 h-fit">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg">{editingId ? "Modifier le produit" : "Ajouter un produit"}</h2>
              {editingId && (
                <button type="button" onClick={resetForm} className="text-xs text-neutral-400 hover:text-white">
                  Annuler
                </button>
              )}
            </div>

            <select value={productType} onChange={(e) => setProductType(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-sm">
              <option value="physical">Produit Physique (Colis / Stock)</option>
              <option value="digital">Produit Numérique (Fichier / Lien)</option>
            </select>
            <input type="text" required placeholder="Nom du produit *" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-sm" />
            <input type="number" required min="0" placeholder="Prix (FCFA) *" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-sm" />
            
            <div>
              <label className="block text-xs text-neutral-400 mb-1">
                {editingId ? "Nouvelle photo (laisser vide pour garder l'actuelle)" : "Photo du produit"}
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-neutral-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-emerald-600 file:text-white hover:file:bg-emerald-500"
              />
            </div>

            {productType === "physical" ? (
              <input type="number" min="0" placeholder="Stock" value={stock} onChange={(e) => setStock(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-sm" />
            ) : (
              <input type="url" placeholder="Lien du fichier (https://...)" value={digitalUrl} onChange={(e) => setDigitalUrl(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-sm" />
            )}
            <textarea rows={2} placeholder="Description..." value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-sm" />
            <button type="submit" disabled={saving} className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-semibold text-sm">
              {saving ? "Enregistrement..." : editingId ? "Enregistrer les modifications" : "+ Publier le produit"}
            </button>
            {message && <p className="text-xs text-emerald-400 bg-emerald-500/10 p-3 rounded-lg">{message}</p>}
          </form>

          <div className="lg:col-span-2 space-y-4">
            <h2 className="font-bold text-lg">Produits en vente ({products.length})</h2>
            {products.length === 0 ? (
              <p className="text-neutral-400 text-sm bg-neutral-900/50 border border-dashed border-neutral-800 rounded-xl p-8 text-center">
                Aucun produit dans cette boutique. Ajoutez votre premier article !
              </p>
            ) : (
              products.map((item) => (
                <div key={item.id} className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="flex items-center gap-4">
                    {item.image_url && (
                      <img src={item.image_url} alt={item.name} className="w-16 h-16 object-cover rounded-lg border border-neutral-800" />
                    )}
                    <div>
                      <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400">
                        {item.product_type === "physical" ? `Physique (Stock: ${item.stock})` : "Numérique"}
                      </span>
                      <h3 className="font-bold mt-1">{item.name}</h3>
                      {item.description && <p className="text-xs text-neutral-400 mt-1">{item.description}</p>}
                    </div>
                  </div>
                  <div className="flex flex-col sm:items-end gap-2 w-full sm:w-auto">

                    <div className="text-emerald-400 font-bold whitespace-nowrap">{Number(item.price).toLocaleString("fr-FR")} FCFA</div>
                    <div className="flex gap-2">
                      <button onClick={() => startEdit(item)} className="text-xs px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white">
                        Modifier
                      </button>
                      <button onClick={() => handleDelete(item.id, item.name)} className="text-xs px-3 py-1.5 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20">
                        Supprimer
                      </button>
                    </div>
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

export default function StoreProductsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-neutral-950 text-emerald-400 flex items-center justify-center">Chargement de la boutique...</div>}>
      <StoreProductsContent />
    </Suspense>
  );
}
