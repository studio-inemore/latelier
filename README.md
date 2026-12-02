# L'Atelier Lift & Drainage

Site de réservation en ligne pour les soins de drainage lymphatique (Méthode Renata França), à domicile sur la presqu'île guérandaise.

## Stack

- Next.js 14 (App Router) + TypeScript + Tailwind CSS
- Stripe (paiement inline via PaymentIntent)
- Google Calendar (créneaux et création des RDV)
- Nodemailer (SMTP) pour les emails
- Cartes cadeaux (stockage fichier en dev, Redis/Upstash en prod)

## Développement

```bash
npm install
cp .env.example .env.local   # puis renseigner les variables
npm run dev
```

## Déploiement

Conçu pour Vercel. Variables d'environnement requises : voir `.env.example`.
