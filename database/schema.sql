-- ============================================================
-- Projet Final - Site Web de Gestion d'une Entreprise Informatique
-- Script de création de la base de données (PostgreSQL 14+)
-- ============================================================
-- Utilisation : psql "$DATABASE_URL" -f database/schema.sql
-- (la base de données est fournie par l'hébergeur, ex. Neon)
-- ============================================================

-- ------------------------------------------------------------
-- Table : Utilisateur
-- Un utilisateur peut être client ou administrateur (role)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS Utilisateur (
    id_utilisateur   SERIAL PRIMARY KEY,
    nom              VARCHAR(100) NOT NULL,
    prenom           VARCHAR(100) NOT NULL,
    email            VARCHAR(150) NOT NULL UNIQUE,
    mot_de_passe     VARCHAR(255) NOT NULL,      -- hash bcrypt
    telephone        VARCHAR(30),
    adresse          VARCHAR(255),
    role             VARCHAR(10) NOT NULL DEFAULT 'client' CHECK (role IN ('client', 'admin')),
    date_creation    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    statut           VARCHAR(10) NOT NULL DEFAULT 'actif' CHECK (statut IN ('actif', 'inactif', 'suspendu')),
    reset_token      VARCHAR(255),
    reset_expire     TIMESTAMP
);

-- ------------------------------------------------------------
-- Table : Client (1-1 avec Utilisateur quand role = 'client')
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS Client (
    id_client        SERIAL PRIMARY KEY,
    id_utilisateur   INT NOT NULL UNIQUE,
    entreprise       VARCHAR(150),
    ville            VARCHAR(100),
    pays             VARCHAR(100),
    FOREIGN KEY (id_utilisateur) REFERENCES Utilisateur(id_utilisateur)
        ON DELETE CASCADE ON UPDATE CASCADE
);

-- ------------------------------------------------------------
-- Table : Administrateur (1-1 avec Utilisateur quand role = 'admin')
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS Administrateur (
    id_admin         SERIAL PRIMARY KEY,
    id_utilisateur   INT NOT NULL UNIQUE,
    fonction         VARCHAR(100),
    FOREIGN KEY (id_utilisateur) REFERENCES Utilisateur(id_utilisateur)
        ON DELETE CASCADE ON UPDATE CASCADE
);

-- ------------------------------------------------------------
-- Table : Service
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS Service (
    id_service       SERIAL PRIMARY KEY,
    nom_service      VARCHAR(150) NOT NULL,
    description      TEXT,
    prix             DECIMAL(10,2) NOT NULL,
    categorie        VARCHAR(100),
    image            VARCHAR(255),
    statut           VARCHAR(10) NOT NULL DEFAULT 'actif' CHECK (statut IN ('actif', 'inactif'))
);

-- ------------------------------------------------------------
-- Table : Commande
-- Une commande appartient à un client, contient plusieurs services
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS Commande (
    id_commande      SERIAL PRIMARY KEY,
    id_client        INT NOT NULL,
    date_commande    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    montant_total    DECIMAL(10,2) NOT NULL DEFAULT 0,
    statut           VARCHAR(12) NOT NULL DEFAULT 'en_attente' CHECK (statut IN ('en_attente', 'payee', 'annulee')),
    FOREIGN KEY (id_client) REFERENCES Client(id_client)
        ON DELETE CASCADE ON UPDATE CASCADE
);

-- ------------------------------------------------------------
-- Table : Detail_Commande (table d'association Commande <-> Service)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS Detail_Commande (
    id_detail        SERIAL PRIMARY KEY,
    id_commande      INT NOT NULL,
    id_service       INT NOT NULL,
    quantite         INT NOT NULL DEFAULT 1,
    prix             DECIMAL(10,2) NOT NULL,   -- prix au moment de l'achat
    FOREIGN KEY (id_commande) REFERENCES Commande(id_commande)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (id_service) REFERENCES Service(id_service)
        ON DELETE RESTRICT ON UPDATE CASCADE
);

-- ------------------------------------------------------------
-- Table : Paiement
-- Une commande possède un paiement (1-1)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS Paiement (
    id_paiement      SERIAL PRIMARY KEY,
    id_commande      INT NOT NULL UNIQUE,
    montant          DECIMAL(10,2) NOT NULL,
    devise           VARCHAR(5) NOT NULL DEFAULT 'USD',
    mode_paiement    VARCHAR(10) NOT NULL CHECK (mode_paiement IN ('stripe')),
    transaction_id   VARCHAR(255),
    date_paiement    TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    statut           VARCHAR(12) NOT NULL DEFAULT 'en_attente' CHECK (statut IN ('en_attente', 'reussi', 'echoue', 'rembourse')),
    FOREIGN KEY (id_commande) REFERENCES Commande(id_commande)
        ON DELETE CASCADE ON UPDATE CASCADE
);

-- ------------------------------------------------------------
-- Table : Contact (messages du formulaire de contact public)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS Contact (
    id_contact       SERIAL PRIMARY KEY,
    nom              VARCHAR(100) NOT NULL,
    prenom           VARCHAR(100) NOT NULL,
    email            VARCHAR(150) NOT NULL,
    telephone        VARCHAR(30),
    sujet            VARCHAR(200),
    message          TEXT NOT NULL,
    date_message     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    lu               BOOLEAN NOT NULL DEFAULT FALSE
);

-- ------------------------------------------------------------
-- Table : Témoignage (avis clients)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS Temoignage (
    id_temoignage    SERIAL PRIMARY KEY,
    id_client        INT NOT NULL,
    commentaire      TEXT NOT NULL,
    note             SMALLINT NOT NULL CHECK (note BETWEEN 1 AND 5),
    date             TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    approuve         BOOLEAN NOT NULL DEFAULT FALSE,
    FOREIGN KEY (id_client) REFERENCES Client(id_client)
        ON DELETE CASCADE ON UPDATE CASCADE
);

-- ------------------------------------------------------------
-- Table : Message (messagerie interne - clients connectés vers l'administration)
-- Différente de Contact (formulaire public, visiteurs non connectés)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS Message (
    id_message       SERIAL PRIMARY KEY,
    id_client        INT NOT NULL,
    sujet            VARCHAR(200) NOT NULL,
    contenu          TEXT NOT NULL,
    date_message     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    lu               BOOLEAN NOT NULL DEFAULT FALSE,
    FOREIGN KEY (id_client) REFERENCES Client(id_client)
        ON DELETE CASCADE ON UPDATE CASCADE
);

-- ------------------------------------------------------------
-- Table : Transaction_Paiement (détail technique des paiements Stripe)
-- Un paiement peut être suivi d'une ou plusieurs tentatives de transaction
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS Transaction_Paiement (
    id_transaction         SERIAL PRIMARY KEY,
    id_paiement            INT NOT NULL,
    stripe_session         VARCHAR(200),
    stripe_paiement_intent VARCHAR(200),
    prestataire            VARCHAR(150),
    montant                DECIMAL(10,2) NOT NULL,
    date_transaction       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    statut                 VARCHAR(12) NOT NULL DEFAULT 'en_attente' CHECK (statut IN ('en_attente', 'reussi', 'echoue', 'rembourse')),
    message_erreur         TEXT,
    donnees_brutes         TEXT,
    FOREIGN KEY (id_paiement) REFERENCES Paiement(id_paiement)
        ON DELETE CASCADE ON UPDATE CASCADE
);

-- ============================================================
-- Index utiles
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_service_categorie ON Service(categorie);
CREATE INDEX IF NOT EXISTS idx_commande_client ON Commande(id_client);
CREATE INDEX IF NOT EXISTS idx_contact_lu ON Contact(lu);
CREATE INDEX IF NOT EXISTS idx_message_client ON Message(id_client);
CREATE INDEX IF NOT EXISTS idx_message_lu ON Message(lu);
CREATE INDEX IF NOT EXISTS idx_transaction_paiement ON Transaction_Paiement(id_paiement);

-- ============================================================
-- Données de départ (services de l'exemple du cahier des charges)
-- ============================================================
INSERT INTO Service (nom_service, description, prix, categorie, statut) VALUES
('Développement Web', 'Création de site web', 800.00, 'Développement', 'actif'),
('Base de données', 'Conception SQL', 500.00, 'Base de données', 'actif'),
('Sécurité informatique', 'Audit de sécurité', 700.00, 'Sécurité', 'actif'),
('Consultation technique', 'Assistance et conseil informatique', 300.00, 'Consultation', 'actif')
ON CONFLICT DO NOTHING;

-- Compte administrateur par défaut
-- mot de passe en clair : Admin@2026  (créé/hashé par le script seed.js : npm run seed)
