# Portfolio — Jérémie Boyoma

Portfolio freelance premium construit avec Next.js 15, TypeScript, Tailwind CSS et Framer Motion. Le dépôt fournit une vitrine fonctionnelle, une API de contact, une création de session Stripe Checkout et un schéma Prisma pour MySQL/MariaDB.

> Les paiements réels, la connexion administrateur et l'espace client dépendent de secrets et de services externes. Configurez-les avec les étapes ci-dessous avant tout déploiement. Les portefeuilles crypto ne sont pas activés : choisissez d'abord un prestataire compatible et implémentez sa vérification de webhook.

## Prérequis

- Node.js 20.11 ou supérieur
- npm
- MySQL ou MariaDB (XAMPP convient au développement local)
- Une base MySQL hébergée pour le déploiement Vercel
- Compte Stripe pour les paiements par carte

## Installation locale

```bash
npm install
Copy-Item .env.example .env.local
```

Dans XAMPP, démarrez MySQL et créez une base `portfolio` depuis phpMyAdmin. Renseignez ensuite les variables dans `.env.local` :

| Variable | Utilisation |
| --- | --- |
| `DATABASE_URL` | URL MySQL/MariaDB, par exemple `mysql://root:mot_de_passe@127.0.0.1:3306/portfolio` |
| `JWT_SECRET` | Secret aléatoire d'au moins 32 caractères |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Identifiants initiaux de l'administrateur |
| `STRIPE_SECRET_KEY` | Clé secrète Stripe (test en développement) |
| `STRIPE_WEBHOOK_SECRET` | Secret du webhook Stripe |
| `NEXT_PUBLIC_SITE_URL` | URL publique canonique du site |

Si le compte `root` de XAMPP n'a pas de mot de passe, utilisez `mysql://root@127.0.0.1:3306/portfolio`. Puis synchronisez le schéma et lancez le serveur :

```bash
npx prisma db push
npm run dev
```

Visitez `http://localhost:3000`. Les fiches de démonstration sont déclarées dans `src/lib/content.ts`. Remplacez le nom, les textes et les exemples avant publication.

## Stripe

Dans Stripe, activez les moyens de paiement désirés (carte, Apple Pay, Google Pay selon l'éligibilité du compte et du domaine). Configurez l'URL de webhook `/api/payments/stripe/webhook` pour l'événement `checkout.session.completed`, puis placez sa clé de signature dans `STRIPE_WEBHOOK_SECRET`.

Le webhook vérifie la signature Stripe avant d'enregistrer un paiement et une commande. Les commandes sont créées après confirmation par Stripe, pas à partir du retour navigateur. N'utilisez que les clés de test avant validation complète.

## Déploiement Vercel

1. Importez le dépôt dans Vercel.
2. Créez une base MySQL/MariaDB hébergée. La base locale de XAMPP n'est pas accessible depuis Vercel.
3. Définissez les variables d'environnement ci-dessus dans Vercel et utilisez l'URL MySQL de l'hébergeur pour `DATABASE_URL`.
4. Configurez l'accès réseau de la base pour Vercel et ajoutez l'URL publique comme `NEXT_PUBLIC_SITE_URL`.
5. Synchronisez le schéma avec `npx prisma db push`, puis configurez le webhook Stripe vers `https://votre-domaine/api/payments/stripe/webhook`.
6. Déployez et vérifiez une transaction en mode test avant de basculer en production.

Cloudinary n'est pas encore connecté. Pour la production, stockez les médias dans un service d'upload avec signatures côté serveur et accès privés aux fichiers client ; n'envoyez pas de fichiers confidentiels dans le dépôt.

## Fonctionnalités et limites actuelles

- Pages adaptatives : accueil, portfolio filtrable/recherchable, services, blog, contact, connexion admin, tableau de bord admin et espace client.
- SEO de base : métadonnées, Open Graph, sitemap, robots et JSON-LD.
- API de contact avec validation et limitation de débit en mémoire.
- API Stripe Checkout et webhook signé ; moyens visibles selon configuration Stripe.
- Prisma/MySQL : profils, clients, projets, services, commandes, paiements, articles, témoignages, contacts, notifications et fichiers.
- L'API d'authentification fournit un cookie JWT HttpOnly et protège les routes admin. Créez le compte administrateur avec `npm run db:seed`.
- Les écrans d'administration/client sont un socle UI, pas encore un CMS complet ni un portail de livrables sécurisés. N'y publiez pas de données réelles tant que les API de gestion, le flux d'invitation client, l'autorisation par ressource, l'upload privé, les factures et les tests de sécurité ne sont pas implémentés.
- Aucun paiement crypto/Binance n'est activé. N'acceptez jamais une notification de paiement non vérifiée côté serveur.

## Validation

```bash
npm run lint
npm run build
```
