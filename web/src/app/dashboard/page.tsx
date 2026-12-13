import Link from "next/link";

export default function DashboardPage() {
  const modules = [
    {
      title: "Boutiques",
      description: "Créez et personnalisez vos boutiques en ligne.",
      status: "À venir",
    },
    {
      title: "Produits & Stocks",
      description: "Gérez vos articles physiques et fichiers numériques.",
      status: "À venir",
    },
    {
      title: "Commandes",
      description: "Suivez vos ventes, livraisons et remboursements.",
      status: "À venir",
    },
    {
      title: "Paiements & Revenus",
      description: "Consultez vos soldes, retraits et commissions (3 %).",
      status: "À venir",
    },
    {
      title: "Réseaux Sociaux",
      description: "Connectez vos comptes et programmez vos publications.",
      status: "À venir",
    },
    {
      title: "Abonnements",
      description: "Gérez votre formule gratuite ou vos offres premium.",
      status: "À venir",
    },
  ];

  return (
    <main className="min-h-screen bg-neutral-950 text-white p-6 md:p-10">
      <div className="max-w-6xl mx-auto">
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-neutral-800 pb-6 mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-emerald-500">
              BESTONE99X — Tableau de bord
            </h1>
            <p className="text-sm text-neutral-400 mt-1">
              Bienvenue dans votre espace professionnel de gestion commerciale.
            </p>
          </div>
          <Link
            href="/"
            className="text-sm px-4 py-2 rounded-lg bg-neutral-900 border border-neutral-800 hover:border-emerald-500 transition self-start"
          >
            Retour à l&apos;accueil
          </Link>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((mod) => (
            <div
              key={mod.title}
              className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 flex flex-col justify-between"
            >
              <div>
                <h2 className="font-bold text-lg text-white">{mod.title}</h2>
                <p className="text-sm text-neutral-400 mt-2">
                  {mod.description}
                </p>
              </div>
              <div className="mt-4">
                <span className="inline-block text-xs font-medium px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {mod.status}
                </span>
              </div>
            </div>
          ))}
        </section>
      </div>
    </main>
  );
}
