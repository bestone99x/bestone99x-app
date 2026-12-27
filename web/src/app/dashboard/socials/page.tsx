"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createBrowserClient } from "@supabase/ssr";

const PLATFORMS = [
  "Facebook", "Instagram", "WhatsApp", "Telegram",
  "TikTok", "YouTube", "Pinterest", "LinkedIn", "X"
];

export default function SocialsPage() {
  const router = useRouter();
  const [connected, setConnected] = useState<Record<string, string>>({});
  const [selectedPlatform, setSelectedPlatform] = useState("Facebook");
  const [handle, setHandle] = useState("");
  const [content, setContent] = useState("");
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [targetPlatforms, setTargetPlatforms] = useState<string[]>(["Facebook", "WhatsApp"]);
  const [scheduleDate, setScheduleDate] = useState("");
  const [posts, setPosts] = useState<any[]>([]);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const loadData = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return router.push("/auth");

    const { data: accounts } = await supabase.from("social_accounts").select("*").eq("user_id", user.id);
    if (accounts) {
      const map: Record<string, string> = {};
      accounts.forEach((a) => { map[a.platform] = a.account_handle; });
      setConnected(map);
    }

    const { data: postList } = await supabase.from("social_posts").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
    if (postList) setPosts(postList);
  };

  useEffect(() => { loadData(); }, []);

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!handle) return;
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    await supabase.from("social_accounts").upsert(
      { user_id: user.id, platform: selectedPlatform, account_handle: handle, is_connected: true },
      { onConflict: "user_id,platform" }
    );
    setHandle("");
    setMessage(`${selectedPlatform} connecté avec succès !`);
    loadData();
  };

  const toggleTarget = (p: string) => {
    setTargetPlatforms((prev) =>
      prev.includes(p) ? prev.filter((item) => item !== p) : [...prev, p]
    );
  };

  const generateAiDraft = () => {
    setContent("Découvrez nos meilleures offres du moment sur notre boutique officielle BESTONE99X ! Qualité garantie, livraison rapide et paiement sécurisé. Commandez dès maintenant !");
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content || targetPlatforms.length === 0) return;
    setSaving(true);
    setMessage("");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    let publicMediaUrl: string | null = null;
    if (mediaFile) {
      const ext = mediaFile.name.split(".").pop();
      const fileName = `post-${user.id}-${Date.now()}.${ext}`;
      const { error: upErr } = await supabase.storage.from("product-images").upload(fileName, mediaFile);
      if (upErr) {
        setMessage("Erreur média : " + upErr.message);
        setSaving(false);
        return;
      }
      const { data: urlData } = supabase.storage.from("product-images").getPublicUrl(fileName);
      publicMediaUrl = urlData.publicUrl;
    }

    await supabase.from("social_posts").insert({
      user_id: user.id,
      content,
      media_url: publicMediaUrl,
      platforms: targetPlatforms,
      scheduled_at: scheduleDate ? new Date(scheduleDate).toISOString() : null,
      status: scheduleDate ? "Programmée" : "Publiée",
    });

    setContent("");
    setMediaFile(null);
    setScheduleDate("");
    setMessage(scheduleDate ? "Publication programmée avec succès !" : "Publication enregistrée avec succès !");
    setSaving(false);
    loadData();
  };

  const isVideoUrl = (url: string) => /\.(mp4|webm|mov|ogg)(\?|$)/i.test(url);

  return (
    <main className="min-h-screen bg-neutral-950 text-white p-6 md:p-10">
      <div className="max-w-6xl mx-auto">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-neutral-800 pb-6 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-emerald-500">
              BESTONE99X — Réseaux Sociaux & Diffusion
            </h1>
            <p className="text-sm text-neutral-400 mt-1">
              Connectez vos 9 réseaux et préparez vos posts (texte, photo, vidéo) avec assistance IA.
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 space-y-4 h-fit">
            <h2 className="font-bold text-lg">1. Connecter un compte</h2>
            <form onSubmit={handleConnect} className="space-y-3">
              <select value={selectedPlatform} onChange={(e) => setSelectedPlatform(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-sm">
                {PLATFORMS.map((p) => <option key={p}>{p}</option>)}
              </select>
              <input type="text" required placeholder="Nom de page, @pseudo ou numéro" value={handle} onChange={(e) => setHandle(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-sm" />
              <button type="submit" className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-semibold text-xs">
                + Connecter {selectedPlatform}
              </button>
            </form>

            <div className="pt-4 border-t border-neutral-800 space-y-2">
              <p className="text-xs text-neutral-400 font-semibold">État des 9 plateformes :</p>
              <div className="grid grid-cols-2 gap-2">
                {PLATFORMS.map((p) => (
                  <div key={p} className={`text-xs p-2 rounded-lg border ${connected[p] ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" : "bg-neutral-950 border-neutral-800 text-neutral-500"}`}>
                    <p className="font-semibold">{p}</p>
                    <p className="truncate text-[11px]">{connected[p] || "Non connecté"}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <form onSubmit={handlePublish} className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="font-bold text-lg">2. Créer une publication multi-réseaux</h2>
                <button type="button" onClick={generateAiDraft} className="text-xs px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                  Texte IA
                </button>
              </div>

              <textarea rows={4} required placeholder="Rédigez votre publication commerciale..." value={content} onChange={(e) => setContent(e.target.value)} className="w-full px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-sm" />

              <div>
                <label className="block text-xs text-neutral-400 mb-1">Photo ou vidéo (optionnel)</label>
                <input type="file" accept="image/*,video/*" onChange={(e) => setMediaFile(e.target.files?.[0] || null)} className="w-full text-xs text-neutral-400 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-emerald-600 file:text-white" />
              </div>

              <div>
                <p className="text-xs text-neutral-400 mb-2">Réseaux de diffusion :</p>
                <div className="flex flex-wrap gap-2">
                  {PLATFORMS.map((p) => (
                    <button
                      type="button"
                      key={p}
                      onClick={() => toggleTarget(p)}
                      className={`text-xs px-3 py-1.5 rounded-full border transition ${
                        targetPlatforms.includes(p)
                          ? "bg-emerald-600 border-emerald-500 text-white"
                          : "bg-neutral-950 border-neutral-800 text-neutral-400"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs text-neutral-400 mb-1">Programmation (optionnel)</label>
                <input type="datetime-local" value={scheduleDate} onChange={(e) => setScheduleDate(e.target.value)} className="px-3 py-2 rounded-lg bg-neutral-950 border border-neutral-800 text-xs text-white" />
              </div>

              <button type="submit" disabled={saving} className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 font-semibold text-sm">
                {saving ? "Envoi..." : scheduleDate ? "Programmer la diffusion" : "Publier maintenant"}
              </button>
            </form>

            <div className="space-y-3">
              <h2 className="font-bold text-lg">Historique des publications ({posts.length})</h2>
              {posts.length === 0 ? (

                <p className="text-neutral-400 text-sm bg-neutral-900/50 border border-dashed border-neutral-800 rounded-xl p-6 text-center">
                  Aucune publication créée pour le moment.
                </p>
              ) : (
                posts.map((post) => (
                  <div key={post.id} className="bg-neutral-900 border border-neutral-800 rounded-xl p-4 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400">
                        {post.status}
                      </span>
                      <span className="text-xs text-neutral-400">{post.platforms.join(" • ")}</span>
                    </div>
                    {post.media_url && (
                      isVideoUrl(post.media_url) ? (
                        <video src={post.media_url} controls className="w-full max-h-64 rounded-lg border border-neutral-800" />
                      ) : (
                        <img src={post.media_url} alt="Média" className="w-full max-h-64 object-cover rounded-lg border border-neutral-800" />
                      )
                    )}
                    <p className="text-sm text-neutral-200">{post.content}</p>
                    <div className="flex flex-wrap gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => { navigator.clipboard.writeText(post.content); setMessage("Texte copié !"); }}
                        className="text-xs px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-white"
                      >
                        Copier le texte
                      </button>
                      <a
                        href={"https://" + "wa.me/?text=" + encodeURIComponent(post.media_url ? `${post.content}\n${post.media_url}` : post.content)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold"
                      >
                        Partager sur WhatsApp ↗
                      </a>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
