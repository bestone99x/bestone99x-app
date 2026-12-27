import type { Metadata } from "next";
import "./globals.css";
import MaintenanceGate from "../components/MaintenanceGate";

export const metadata: Metadata = {
  title: {
    default: "BESTONE99X — Le commerce mondial, autrement",
    template: "%s | BESTONE99X",
  },
  description: "Plateforme commerciale numérique internationale : boutiques, produits physiques et numériques, commandes, paiements et réseaux sociaux.",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" translate="no">
      <body className="bg-neutral-950 text-white antialiased"><MaintenanceGate>{children}</MaintenanceGate></body>
    </html>
  );
}
