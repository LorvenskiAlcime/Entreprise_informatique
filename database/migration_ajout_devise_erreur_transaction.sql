-- ============================================================
-- Migration : ajout de champs supplementaires
--   - Paiement.devise
--   - Transaction_Paiement.message_erreur
--   - Transaction_Paiement.donnees_brutes
-- À exécuter sur une base de données existante (ne supprime rien)
-- ============================================================

USE entreprise_informatique;

ALTER TABLE Paiement
  ADD COLUMN devise VARCHAR(5) NOT NULL DEFAULT 'USD' AFTER montant;

ALTER TABLE Transaction_Paiement
  ADD COLUMN message_erreur TEXT NULL AFTER statut,
  ADD COLUMN donnees_brutes TEXT NULL AFTER message_erreur;
