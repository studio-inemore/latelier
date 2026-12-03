import type { Metadata } from "next";
import { Asap, Cormorant_Garamond, Lexend } from "next/font/google";
import "./globals.css";

const display = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-display",
});
// Police des textes. « Asap Sharp » n'existe pas chez Google Fonts : on utilise Asap. Pour une police fournie, remplacer par next/font/local.
const sans = Asap({
  subsets: ["latin"],
  variable: "--font-sans",
});
// Police pour accessibilité dyslexie (Lexend est conçue pour la lisibilité)
const dyslexic = Lexend({
  subsets: ["latin"],
  variable: "--font-dyslexic",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  alternates: { canonical: "/" },
  icons: {
    icon: "/images/monogramme-brun.png",
  },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "L'Atelier Lift & Drainage",
    title: "Drainage lymphatique à domicile | Presqu'île guérandaise | L'Atelier Lift & Drainage",
    description: "Drainage lymphatique du corps et du visage, à domicile sur la presqu'île guérandaise. Certifiée Méthode Renata França.",
  },
  title: "Drainage lymphatique à domicile | Presqu'île guérandaise | L'Atelier Lift & Drainage",
  description:
    "Drainage lymphatique du corps et du visage, à domicile sur la presqu'île guérandaise. Praticienne certifiée Méthode Renata França. Réservation en ligne et cartes cadeaux.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${display.variable} ${sans.variable} ${dyslexic.variable}`}>
      <body>{children}</body>
    </html>
  );
}
