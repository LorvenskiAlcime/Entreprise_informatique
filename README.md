# Site Web de Gestion d'une Entreprise Informatique

Projet final — Université d'État d'Haïti, Campus Henry Christophe de Limonade, Faculté des Sciences et de Génie.

## Description
Application web complète permettant à une entreprise informatique de présenter ses services, gérer ses clients,
recevoir des messages de contact, et encaisser des paiements en ligne (Stripe et PayPal).

## Stack technique
| Catégorie | Technologie |
|---|---|
| Front-end | HTML5 (via EJS), CSS3, JavaScript (vanilla), Bootstrap 5 |
| Back-end | Node.js, Express.js |
| Base de données | MySQL |
| Paiement | Stripe API |
| Graphiques (bonus) | Chart.js |

## Structure du projet
```
entreprise-informatique/
├── backend/
│   ├── config/db.js          # Connexion MySQL
│   ├── controllers/          # Logique métier
│   ├── middleware/auth.js    # Authentification JWT
│   ├── models/                # Accès aux données
│   ├── routes/                # Endpoints API
│   ├── utils/seed.js          # Création du compte admin par défaut
│   └── server.js              # Point d'entrée
├── frontend/
│   ├── css/style.css
│   ├── js/ (api.js, main.js, illustrations.js)
│   └── views/ (index.ejs, about.ejs, pricing.ejs, contact.ejs, signin.ejs, pay-now.ejs, client-dashboard.ejs, admin-dashboard.ejs)
├── database/schema.sql        # Script de création complet de la BDD
├── database/migration_*.sql   # Scripts de migration incrémentale
├── docs/ (ERD.mermaid, dictionnaire_donnees.md, modele_relationnel.md)
└── README.md
```

Les pages sont rendues côté serveur via **EJS** (moteur de templates Express) : `GET /` sert `views/index.ejs`, `GET /about` sert `views/about.ejs`, etc. Les fichiers CSS/JS restent servis statiquement sous `/css` et `/js`.

## Installation (en local)

### 1. Prérequis
- Node.js 18+
- MySQL 8+

### 2. Base de données
```bash
mysql -u root -p < database/schema.sql
```

### 3. Backend
```bash
cd backend
npm install
cp .env.example .env
# Modifier .env avec vos identifiants MySQL, clés Stripe et PayPal
npm run seed      # crée le compte admin par défaut (admin@entreprise-info.com / Admin@2026)
npm run dev        # démarre le serveur sur http://localhost:5000
```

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
- Paiement en ligne via **Stripe** et **PayPal**
- Espace client : profil, services achetés, historique des paiements
- Espace admin : gestion des services, clients, commandes, paiements, messages
- Tableau de bord admin avec statistiques et graphiques Chart.js (bonus)
- Mode sombre, design responsive (bonus)

## Déploiement
Recommandé : backend + base de données MySQL sur **Railway**. Le frontend est servi directement par Express,
donc un seul service à déployer.

1. Créer un projet Railway, ajouter un plugin MySQL, importer `database/schema.sql`.
2. Déployer le dossier `backend/` en configurant les variables d'environnement du `.env.example`.
3. Configurer les webhooks Stripe pour pointer vers `https://votre-domaine/api/paiements/stripe/webhook`.

## Équipe
## Équipe
| Nom | Rôle |
|---|---|
| ALCIME Lorvenski | Chef de projet, développement full-stack |
| SAINTILMOND Frantz |conceeption diagramme |
| ADOLPHE LEED | Conception base de donnes |

Université d'État d'Haïti — Campus Henry Christophe de Limonade, Faculté des Sciences et de Génie.

## Licence
Projet académique — Université d'État d'Haïti.


