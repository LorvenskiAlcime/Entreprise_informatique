-- ============================================================
-- Migration : ajout des tables Message et Transaction_Paiement
-- À exécuter sur une base de données existante (ne supprime rien)
-- ============================================================

USE entreprise_informatique;

CREATE TABLE IF NOT EXISTS Message (
    id_message       INT AUTO_INCREMENT PRIMARY KEY,
    id_client        INT NOT NULL,
    sujet            VARCHAR(200) NOT NULL,
    contenu          TEXT NOT NULL,
    date_message     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    lu               BOOLEAN NOT NULL DEFAULT FALSE,
    FOREIGN KEY (id_client) REFERENCES Client(id_client)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Transaction_Paiement (
    id_transaction         INT AUTO_INCREMENT PRIMARY KEY,
    id_paiement            INT NOT NULL,
    stripe_session         VARCHAR(200),
    stripe_paiement_intent VARCHAR(200),
    prestataire            VARCHAR(150),
    montant                DECIMAL(10,2) NOT NULL,
    date_transaction       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    statut                 ENUM('en_attente', 'reussi', 'echoue', 'rembourse') NOT NULL DEFAULT 'en_attente',
    FOREIGN KEY (id_paiement) REFERENCES Paiement(id_paiement)
        ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

CREATE INDEX idx_message_client ON Message(id_client);
CREATE INDEX idx_message_lu ON Message(lu);
CREATE INDEX idx_transaction_paiement ON Transaction_Paiement(id_paiement);
