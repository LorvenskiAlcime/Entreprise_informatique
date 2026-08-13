# Site Web de Gestion d'une Entreprise Informatique

Projet final — Université d'État d'Haïti, Campus Henry Christophe de Limonade, Faculté des Sciences et de Génie.

## Présentation
Ce projet est une application web développée par notre équipe pour une entreprise de services informatiques.
Elle permet de présenter les services offerts, de gérer les clients et leurs commandes, de recevoir les messages
du formulaire de contact et de payer les services en ligne avec Stripe.

Démo en ligne : https://entreprise-informatique.onrender.com

## Stack technique
| Catégorie | Technologie |
|---|---|
| Front-end | HTML5 (via EJS), CSS3, JavaScript (vanilla), Bootstrap 5 |
| Back-end | Node.js, Express.js |
| Base de données | PostgreSQL |
| Paiement | Stripe API |
| Graphiques (bonus) | Chart.js |
| Hébergement | Render (application) + Neon (base de données) |

## Structure du projet
```
entreprise-informatique/
├── backend/
│   ├── config/db.js          # Connexion PostgreSQL (pool pg)
│   ├── controllers/          # Logique métier
│   ├── middleware/auth.js    # Authentification JWT
│   ├── models/               # Accès aux données (requêtes SQL)
│   ├── utils/
│   │   ├── seed.js           # Création du compte admin par défaut
│   │   ├── autoMigrate.js    # Création automatique du schéma au démarrage
│   │   ├── mailer.js         # Envoi d'emails (Nodemailer)
│   │   └── facture.js        # Génération des factures PDF (PDFKit)
│   └── server.js             # Point d'entrée
├── frontend/
│   ├── css/style.css
│   ├── js/ (api.js, main.js, illustrations.js)
│   └── views/ (index, about, pricing, contact, signin, pay-now, client-dashboard, admin-dashboard).ejs
├── database/schema.sql       # Script SQL de création de la base (PostgreSQL)
├── docs/ (ERD.mermaid, modele_relationnel.md, dictionnaire_donnees.md, UML.md)
├── render.yaml               # Configuration de déploiement Render
└── README.md
```

Les pages sont rendues côté serveur via **EJS** (moteur de templates Express) : `GET /` sert `views/index.ejs`,
`GET /about` sert `views/about.ejs`, etc. Les fichiers CSS/JS restent servis statiquement sous `/css` et `/js`.

## Installation (en local)

### 1. Prérequis
- Node.js 18+
- PostgreSQL 14+

### 2. Base de données
Créer la base puis importer le schéma :
```bash
createdb entreprise_informatique
psql -d entreprise_informatique -f database/schema.sql
```

### 3. Backend
```bash
cd backend
npm install
cp .env.example .env
# Modifier .env avec vos identifiants PostgreSQL et vos clés Stripe
npm run seed      # crée le compte admin par défaut (admin@entreprise-info.com / Admin@2026)
npm run dev       # démarre le serveur sur http://localhost:5000
```

> Au premier démarrage, si les tables n'existent pas encore, le serveur crée automatiquement
> le schéma à partir de `database/schema.sql` (voir `utils/autoMigrate.js`).

Le frontend est servi automatiquement par Express — ouvrez simplement `http://localhost:5000`.

## Comptes de test
| Rôle | Email | Mot de passe |
|---|---|---|
| Administrateur | admin@entreprise-info.com | Admin@2026 |
| Client | (créer via la page Sign In) | — |

## Fonctionnalités principales
- Pages HOME, ABOUT, PRICING, CONTACT, SIGN IN, PAY NOW
- Authentification JWT (client / administrateur), réinitialisation de mot de passe
- Sélection multiple de services et création de commandes
- Paiement en ligne via **Stripe**
- Génération de factures **PDF**
- Espace client : profil, services achetés, historique des paiements
- Espace admin : gestion des services, clients, commandes, paiements, messages
- Tableau de bord admin avec statistiques et graphiques Chart.js (bonus)
- Mode sombre, design responsive (bonus)

## Déploiement (Render + Neon)

### 1. Base de données — Neon
1. Créer un projet sur [neon.tech](https://neon.tech) (PostgreSQL gratuit).
2. Copier la **chaîne de connexion** (`postgresql://...?sslmode=require`).
3. Importer le schéma : `psql "VOTRE_DATABASE_URL" -f database/schema.sql`.

### 2. Application — Render
1. Créer un service **Web** sur [render.com](https://render.com) connecté à ce dépôt GitHub
   (la configuration de `render.yaml` est détectée automatiquement).
2. Renseigner les variables d'environnement (onglet *Environment*) :
   - `DATABASE_URL` : la chaîne de connexion Neon
   - `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`
   - `SMTP_USER`, `SMTP_PASS` (pour l'envoi d'emails)
3. Après le déploiement, exécuter le seed une fois pour créer l'admin
   (via un *Shell* Render : `npm run seed`).

### 3. Webhook Stripe
Configurer un webhook Stripe pointant vers :
```
https://votre-domaine.onrender.com/api/paiements/stripe/webhook
```
et reporter la clé de signature dans `STRIPE_WEBHOOK_SECRET`.

## Équipe
| Nom | Rôle |
|---|---|
| ALCIME Lorvenski | Chef de projet, développement full-stack |
| SAINTILMOND Frantz | Conception des diagrammes |
| ADOLPHE Leed | Conception de la base de données |

Université d'État d'Haïti — Campus Henry Christophe de Limonade, Faculté des Sciences et de Génie.

## Licence
Projet académique — Université d'État d'Haïti.
