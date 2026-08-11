# Modèle Relationnel — Entreprise Informatique

Notation : `NomTable(clé_primaire, attribut1, attribut2, ..._clé_étrangère)`
Les clés primaires sont soulignées (**gras**), les clés étrangères sont suivies de `#`.

---

**Utilisateur** (**id_utilisateur**, nom, prenom, email, mot_de_passe, telephone, adresse, role, date_creation, statut, reset_token, reset_expire)

**Client** (**id_client**, id_utilisateur#, entreprise, ville, pays)
&nbsp;&nbsp;→ id_utilisateur# référence Utilisateur(id_utilisateur)

**Administrateur** (**id_admin**, id_utilisateur#, fonction)
&nbsp;&nbsp;→ id_utilisateur# référence Utilisateur(id_utilisateur)

**Service** (**id_service**, nom_service, description, prix, categorie, image, statut)

**Commande** (**id_commande**, id_client#, date_commande, montant_total, statut)
&nbsp;&nbsp;→ id_client# référence Client(id_client)

**Detail_Commande** (**id_detail**, id_commande#, id_service#, quantite, prix)
&nbsp;&nbsp;→ id_commande# référence Commande(id_commande)
&nbsp;&nbsp;→ id_service# référence Service(id_service)

**Paiement** (**id_paiement**, id_commande#, montant, devise, mode_paiement, transaction_id, date_paiement, statut)
&nbsp;&nbsp;→ id_commande# référence Commande(id_commande) — relation 1-1

**Contact** (**id_contact**, nom, prenom, email, telephone, sujet, message, date_message, lu)

**Temoignage** (**id_temoignage**, id_client#, commentaire, note, date, approuve)
&nbsp;&nbsp;→ id_client# référence Client(id_client)

**Message** (**id_message**, id_client#, sujet, contenu, date_message, lu)
&nbsp;&nbsp;→ id_client# référence Client(id_client)

**Transaction_Paiement** (**id_transaction**, id_paiement#, stripe_session, stripe_paiement_intent, prestataire, montant, date_transaction, statut, message_erreur, donnees_brutes)
&nbsp;&nbsp;→ id_paiement# référence Paiement(id_paiement)

---

## Cardinalités
- Utilisateur (1,1) — (0,1) Client : un utilisateur *est* un client au maximum une fois
- Utilisateur (1,1) — (0,1) Administrateur : un utilisateur *est* un administrateur au maximum une fois
- Client (1,1) — (0,N) Commande : un client passe zéro ou plusieurs commandes
- Commande (1,1) — (1,N) Detail_Commande : une commande contient au moins un service
- Service (1,1) — (0,N) Detail_Commande : un service peut apparaître dans plusieurs commandes
- Commande (1,1) — (0,1) Paiement : une commande a au plus un paiement
- Paiement (1,1) — (0,N) Transaction_Paiement : un paiement peut avoir plusieurs tentatives de transaction
- Client (1,1) — (0,N) Temoignage : un client peut laisser plusieurs avis
- Client (1,1) — (0,N) Message : un client peut envoyer plusieurs messages internes

## Contraintes d'intégrité
- `Utilisateur.email` est UNIQUE (sert d'identifiant de connexion)
- `Utilisateur.role` ∈ {client, admin}
- `Service.prix` > 0
- `Commande.statut` ∈ {en_attente, payee, annulee}
- `Paiement.mode_paiement` ∈ {stripe, paypal}
- `Paiement.statut` ∈ {en_attente, reussi, echoue, rembourse}
- `Transaction_Paiement.statut` ∈ {en_attente, reussi, echoue, rembourse}
- `Temoignage.note` ∈ [1, 5]
- Suppression en cascade : si un Utilisateur est supprimé → son Client/Administrateur associé est supprimé
- Suppression en cascade : si une Commande est supprimée → ses Detail_Commande et son Paiement sont supprimés
- Suppression en cascade : si un Paiement est supprimé → ses Transaction_Paiement associées sont supprimées
- Suppression restreinte : un Service référencé dans un Detail_Commande ne peut pas être supprimé physiquement (désactivation logique via `statut = inactif` à la place)
