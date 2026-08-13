# Dictionnaire de données — Entreprise Informatique

> SGBD : **PostgreSQL**. Les clés primaires auto-incrémentées utilisent le type `SERIAL`.
> Les champs à valeurs contrôlées utilisent une contrainte `CHECK (... IN (...))`.

## Table : Utilisateur
| Champ | Type | Contrainte | Description |
|---|---|---|---|
| id_utilisateur | SERIAL | PK | Identifiant unique |
| nom | VARCHAR(100) | NOT NULL | Nom de famille |
| prenom | VARCHAR(100) | NOT NULL | Prénom |
| email | VARCHAR(150) | UNIQUE, NOT NULL | Adresse courriel (login) |
| mot_de_passe | VARCHAR(255) | NOT NULL | Mot de passe hashé (bcrypt) |
| telephone | VARCHAR(30) | | Numéro de téléphone |
| adresse | VARCHAR(255) | | Adresse postale |
| role | VARCHAR(10) | CHECK IN (client, admin), DEFAULT client | Type d'utilisateur |
| date_creation | TIMESTAMP | DEFAULT NOW | Date d'inscription |
| statut | VARCHAR(10) | CHECK IN (actif, inactif, suspendu), DEFAULT actif | État du compte |

## Table : Client
| Champ | Type | Contrainte | Description |
|---|---|---|---|
| id_client | SERIAL | PK | Identifiant client |
| id_utilisateur | INT | FK → Utilisateur, UNIQUE | Lien vers le compte utilisateur |
| entreprise | VARCHAR(150) | | Entreprise du client |
| ville | VARCHAR(100) | | Ville |
| pays | VARCHAR(100) | | Pays |

## Table : Administrateur
| Champ | Type | Contrainte | Description |
|---|---|---|---|
| id_admin | SERIAL | PK | Identifiant admin |
| id_utilisateur | INT | FK → Utilisateur, UNIQUE | Lien vers le compte utilisateur |
| fonction | VARCHAR(100) | | Fonction/poste de l'admin |

## Table : Service
| Champ | Type | Contrainte | Description |
|---|---|---|---|
| id_service | SERIAL | PK | Identifiant service |
| nom_service | VARCHAR(150) | NOT NULL | Nom du service |
| description | TEXT | | Description détaillée |
| prix | DECIMAL(10,2) | NOT NULL | Prix en $ |
| categorie | VARCHAR(100) | | Catégorie (dev, sécurité...) |
| image | VARCHAR(255) | | Chemin de l'image |
| statut | VARCHAR(10) | CHECK IN (actif, inactif), DEFAULT actif | Visibilité du service |

## Table : Commande
| Champ | Type | Contrainte | Description |
|---|---|---|---|
| id_commande | SERIAL | PK | Identifiant commande |
| id_client | INT | FK → Client | Client ayant commandé |
| date_commande | TIMESTAMP | DEFAULT NOW | Date de la commande |
| montant_total | DECIMAL(10,2) | NOT NULL | Total à payer |
| statut | VARCHAR(12) | CHECK IN (en_attente, payee, annulee), DEFAULT en_attente | État de la commande |

## Table : Detail_Commande
| Champ | Type | Contrainte | Description |
|---|---|---|---|
| id_detail | SERIAL | PK | Identifiant ligne |
| id_commande | INT | FK → Commande | Commande liée |
| id_service | INT | FK → Service | Service commandé |
| quantite | INT | DEFAULT 1 | Quantité |
| prix | DECIMAL(10,2) | NOT NULL | Prix au moment de l'achat |

## Table : Paiement
| Champ | Type | Contrainte | Description |
|---|---|---|---|
| id_paiement | SERIAL | PK | Identifiant paiement |
| id_commande | INT | FK → Commande, UNIQUE | Commande payée |
| montant | DECIMAL(10,2) | NOT NULL | Montant payé |
| devise | VARCHAR(5) | NOT NULL, DEFAULT 'USD' | Devise du paiement |
| mode_paiement | VARCHAR(10) | CHECK IN (stripe), NOT NULL | Passerelle utilisée |
| transaction_id | VARCHAR(255) | | Référence transaction externe |
| date_paiement | TIMESTAMP | DEFAULT NOW | Date du paiement |
| statut | VARCHAR(12) | CHECK IN (en_attente, reussi, echoue, rembourse), DEFAULT en_attente | État du paiement |

## Table : Contact
| Champ | Type | Contrainte | Description |
|---|---|---|---|
| id_contact | SERIAL | PK | Identifiant message |
| nom | VARCHAR(100) | NOT NULL | Nom |
| prenom | VARCHAR(100) | NOT NULL | Prénom |
| email | VARCHAR(150) | NOT NULL | Courriel |
| telephone | VARCHAR(30) | | Téléphone |
| sujet | VARCHAR(200) | | Sujet du message |
| message | TEXT | NOT NULL | Contenu |
| date_message | TIMESTAMP | DEFAULT NOW | Date d'envoi |
| lu | BOOLEAN | DEFAULT FALSE | Lu par l'admin |

## Table : Temoignage (bonus)
| Champ | Type | Contrainte | Description |
|---|---|---|---|
| id_temoignage | SERIAL | PK | Identifiant |
| id_client | INT | FK → Client | Auteur |
| commentaire | TEXT | NOT NULL | Contenu de l'avis |
| note | SMALLINT | CHECK (note BETWEEN 1 AND 5) | Note donnée |
| date | TIMESTAMP | DEFAULT NOW | Date |
| approuve | BOOLEAN | DEFAULT FALSE | Validé par l'admin avant affichage |

## Table : Message
| Champ | Type | Contrainte | Description |
|---|---|---|---|
| id_message | SERIAL | PK | Identifiant du message |
| id_client | INT | FK → Client, NOT NULL | Client connecté qui envoie le message |
| sujet | VARCHAR(200) | NOT NULL | Objet du message |
| contenu | TEXT | NOT NULL | Contenu du message |
| date_message | TIMESTAMP | DEFAULT NOW | Date d'envoi |
| lu | BOOLEAN | DEFAULT FALSE | Lu par l'administrateur |

*Différence avec Contact : Message est une messagerie interne réservée aux clients connectés (espace client → "Contacter l'administration"), alors que Contact est le formulaire public accessible à tout visiteur non connecté.*

## Table : Transaction_Paiement
| Champ | Type | Contrainte | Description |
|---|---|---|---|
| id_transaction | SERIAL | PK | Identifiant de la transaction |
| id_paiement | INT | FK → Paiement, NOT NULL | Paiement associé |
| stripe_session | VARCHAR(200) | | Identifiant de session Stripe Checkout (si utilisé) |
| stripe_paiement_intent | VARCHAR(200) | | Identifiant du PaymentIntent Stripe |
| prestataire | VARCHAR(150) | | Nom du prestataire de paiement (Stripe) |
| montant | DECIMAL(10,2) | NOT NULL | Montant de la transaction |
| date_transaction | TIMESTAMP | DEFAULT NOW | Date de la transaction |
| statut | VARCHAR(12) | CHECK IN (en_attente, reussi, echoue, rembourse), DEFAULT en_attente | État de la transaction |
| message_erreur | TEXT | | Détail de l'erreur retournée par le prestataire en cas d'échec |
| donnees_brutes | TEXT | | Réponse brute (JSON) du prestataire, conservée pour audit/débogage |

*Table nommée `Transaction_Paiement` plutôt que `Transaction` (mot réservé en SQL) : elle trace le détail technique de chaque tentative de paiement auprès du prestataire, alors que `Paiement` reste l'enregistrement métier (montant dû, mode, statut global) rattaché à la commande.*

---

## Relations (résumé)
- Utilisateur (1) — (0..1) Client
- Utilisateur (1) — (0..1) Administrateur
- Client (1) — (0..N) Commande
- Commande (1) — (0..N) Detail_Commande — (N..1) Service
- Commande (1) — (0..1) Paiement
- Paiement (1) — (0..N) Transaction_Paiement
- Client (1) — (0..N) Contact *(rattachement logique par email, pas de FK stricte car un visiteur non-inscrit peut aussi contacter)*
- Client (1) — (0..N) Message
- Client (1) — (0..N) Temoignage
