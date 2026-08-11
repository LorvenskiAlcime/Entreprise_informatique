-- ============================================================
-- Projet Final - Site Web de Gestion d'une Entreprise Informatique
-- Script de création de la base de données (MySQL 8+)
-- ============================================================

CREATE DATABASE IF NOT EXISTS entreprise_informatique
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE entreprise_informatique;

-- ------------------------------------------------------------
-- Table : Utilisateur
-- Un utilisateur peut être client ou administrateur (role)
-- ------------------------------------------------------------
CREATE TABLE Utilisateur (
    id_utilisateur   INT AUTO_INCREMENT PRIMARY KEY,
    nom              VARCHAR(100) NOT NULL,
    prenom           VARCHAR(100) NOT NULL,
    email            VARCHAR(150) NOT NULL UNIQUE,
    mot_de_passe     VARCHAR(255) NOT NULL,      -- hash bcrypt
    telephone        VARCHAR(30),
    adresse          VARCHAR(255),
    role             ENUM('client', 'admin') NOT NULL DEFAULT 'client',
    date_creation    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    statut           ENUM('actif', 'inactif', 'suspendu') NOT NULL DEFAULT 'actif',
    reset_token      VARCHAR(255) NULL,
    reset_expire     DATETIME NULL
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Table : Client (1-1 avec Utilisateur quand role = 'client')
-- ------------------------------------------------------------
CREATE TABLE Client (
    id_client        INT AUTO_INCREMENT PRIMARY KEY,
    id_utilisateur   INT NOT NULL UNIQUE,
    entreprise       VARCHAR(150),
    ville            VARCHAR(100),
    pays             VARCHAR(100),
    FOREIGN KEY (id_utilisateur) REFERENCES Utilisateur(id_utilisateur)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Table : Administrateur (1-1 avec Utilisateur quand role = 'admin')
-- ------------------------------------------------------------
CREATE TABLE Administrateur (
    id_admin         INT AUTO_INCREMENT PRIMARY KEY,
    id_utilisateur   INT NOT NULL UNIQUE,
    fonction         VARCHAR(100),
    FOREIGN KEY (id_utilisateur) REFERENCES Utilisateur(id_utilisateur)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Table : Service
-- ------------------------------------------------------------
CREATE TABLE Service (
    id_service       INT AUTO_INCREMENT PRIMARY KEY,
    nom_service      VARCHAR(150) NOT NULL,
    description      TEXT,
    prix             DECIMAL(10,2) NOT NULL,
    categorie        VARCHAR(100),
    image            VARCHAR(255),
    statut           ENUM('actif', 'inactif') NOT NULL DEFAULT 'actif'
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Table : Commande
-- Une commande appartient à un client, contient plusieurs services
-- ------------------------------------------------------------
CREATE TABLE Commande (
    id_commande      INT AUTO_INCREMENT PRIMARY KEY,
    id_client        INT NOT NULL,
    date_commande    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    montant_total    DECIMAL(10,2) NOT NULL DEFAULT 0,
    statut           ENUM('en_attente', 'payee', 'annulee') NOT NULL DEFAULT 'en_attente',
    FOREIGN KEY (id_client) REFERENCES Client(id_client)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Table : Détail_Commande (table d'association Commande <-> Service)
-- ------------------------------------------------------------
CREATE TABLE Detail_Commande (
    id_detail        INT AUTO_INCREMENT PRIMARY KEY,
    id_commande      INT NOT NULL,
    id_service       INT NOT NULL,
    quantite         INT NOT NULL DEFAULT 1,
    prix             DECIMAL(10,2) NOT NULL,   -- prix au moment de l'achat
    FOREIGN KEY (id_commande) REFERENCES Commande(id_commande)
        ON DELETE CASCADE ON UPDATE CASCADE,
    FOREIGN KEY (id_service) REFERENCES Service(id_service)
        ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Table : Paiement
-- Une commande possède un paiement (1-1), mode_paiement supporte Stripe/PayPal
-- ------------------------------------------------------------
CREATE TABLE Paiement (
    id_paiement      INT AUTO_INCREMENT PRIMARY KEY,
    id_commande      INT NOT NULL UNIQUE,
    montant          DECIMAL(10,2) NOT NULL,
    devise           VARCHAR(5) NOT NULL DEFAULT 'USD',
    mode_paiement    ENUM('stripe', 'paypal') NOT NULL,
    transaction_id   VARCHAR(255),
    date_paiement    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    statut           ENUM('en_attente', 'reussi', 'echoue', 'rembourse') NOT NULL DEFAULT 'en_attente',
    FOREIGN KEY (id_commande) REFERENCES Commande(id_commande)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Table : Contact (messages du formulaire de contact)
-- ------------------------------------------------------------
CREATE TABLE Contact (
    id_contact       INT AUTO_INCREMENT PRIMARY KEY,
    nom              VARCHAR(100) NOT NULL,
    prenom           VARCHAR(100) NOT NULL,
    email            VARCHAR(150) NOT NULL,
    telephone        VARCHAR(30),
    sujet            VARCHAR(200),
    message          TEXT NOT NULL,
    date_message     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    lu               BOOLEAN NOT NULL DEFAULT FALSE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Table : Témoignage (optionnel / bonus)
-- ------------------------------------------------------------
CREATE TABLE Temoignage (
    id_temoignage    INT AUTO_INCREMENT PRIMARY KEY,
    id_client        INT NOT NULL,
    commentaire      TEXT NOT NULL,
    note             TINYINT NOT NULL CHECK (note BETWEEN 1 AND 5),
    date             DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    approuve         BOOLEAN NOT NULL DEFAULT FALSE,
    FOREIGN KEY (id_client) REFERENCES Client(id_client)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Table : Message (messagerie interne - clients connectés vers l'administration)
-- Différente de Contact (formulaire public, visiteurs non connectés)
-- ------------------------------------------------------------
CREATE TABLE Message (
    id_message       INT AUTO_INCREMENT PRIMARY KEY,
    id_client        INT NOT NULL,
    sujet            VARCHAR(200) NOT NULL,
    contenu          TEXT NOT NULL,
    date_message     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    lu               BOOLEAN NOT NULL DEFAULT FALSE,
    FOREIGN KEY (id_client) REFERENCES Client(id_client)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Table : Transaction (détail technique des paiements Stripe/PayPal)
-- Un paiement peut être suivi d'une ou plusieurs tentatives de transaction
-- ------------------------------------------------------------
CREATE TABLE Transaction_Paiement (
    id_transaction         INT AUTO_INCREMENT PRIMARY KEY,
    id_paiement            INT NOT NULL,
    stripe_session         VARCHAR(200),
    stripe_paiement_intent VARCHAR(200),
    prestataire            VARCHAR(150),
    montant                DECIMAL(10,2) NOT NULL,
    date_transaction       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    statut                 ENUM('en_attente', 'reussi', 'echoue', 'rembourse') NOT NULL DEFAULT 'en_attente',
    message_erreur         TEXT,
    donnees_brutes         TEXT,
    FOREIGN KEY (id_paiement) REFERENCES Paiement(id_paiement)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- Index utiles
-- ============================================================
CREATE INDEX idx_service_categorie ON Service(categorie);
CREATE INDEX idx_commande_client ON Commande(id_client);
CREATE INDEX idx_contact_lu ON Contact(lu);
CREATE INDEX idx_message_client ON Message(id_client);
CREATE INDEX idx_message_lu ON Message(lu);
CREATE INDEX idx_transaction_paiement ON Transaction_Paiement(id_paiement);

-- ============================================================
-- Données de départ (services de l'exemple du cahier des charges)
-- ============================================================
INSERT INTO Service (nom_service, description, prix, categorie, statut) VALUES
('Développement Web', 'Création de site web', 800.00, 'Développement', 'actif'),
('Base de données', 'Conception SQL', 500.00, 'Base de données', 'actif'),
('Sécurité informatique', 'Audit de sécurité', 700.00, 'Sécurité', 'actif'),
('Consultation technique', 'Assistance et conseil informatique', 300.00, 'Consultation', 'actif');

-- Compte administrateur par défaut
-- mot de passe en clair : Admin@2026  (sera hashé par le script seed.js, ne pas insérer le hash ici à la main)
