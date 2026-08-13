# Diagrammes UML — Entreprise Informatique

Ce document présente les deux diagrammes UML du projet : le **diagramme de classes**
(structure statique) et le **diagramme de cas d'utilisation** (interactions des acteurs).
Les sources Mermaid sont également disponibles dans `diagramme_classes.mermaid` et `cas_utilisation.mermaid`.

---

## 1. Diagramme de classes

Représente les entités du système, leurs attributs, leurs opérations et leurs relations.
Les rôles `Client` et `Administrateur` sont des **spécialisations** de `Utilisateur`.

```mermaid
classDiagram
    class Utilisateur {
        +int id_utilisateur
        +string nom
        +string prenom
        +string email
        +string mot_de_passe
        +string telephone
        +string adresse
        +string role
        +datetime date_creation
        +string statut
        +inscription()
        +connexion()
        +modifierProfil()
        +reinitialiserMotDePasse()
    }

    class Client {
        +int id_client
        +string entreprise
        +string ville
        +string pays
        +passerCommande()
        +consulterServicesAchetes()
        +consulterHistoriquePaiements()
        +envoyerMessage()
        +laisserTemoignage()
    }

    class Administrateur {
        +int id_admin
        +string fonction
        +gererServices()
        +gererClients()
        +gererUtilisateurs()
        +consulterPaiements()
        +consulterMessages()
        +approuverTemoignage()
        +voirStatistiques()
    }

    class Service {
        +int id_service
        +string nom_service
        +string description
        +decimal prix
        +string categorie
        +string image
        +string statut
    }

    class Commande {
        +int id_commande
        +datetime date_commande
        +decimal montant_total
        +string statut
        +calculerTotal()
        +genererFacturePDF()
    }

    class DetailCommande {
        +int id_detail
        +int quantite
        +decimal prix
    }

    class Paiement {
        +int id_paiement
        +decimal montant
        +string devise
        +string mode_paiement
        +string transaction_id
        +datetime date_paiement
        +string statut
        +confirmer()
    }

    class TransactionPaiement {
        +int id_transaction
        +string stripe_paiement_intent
        +string prestataire
        +decimal montant
        +string statut
        +text message_erreur
    }

    class Contact {
        +int id_contact
        +string nom
        +string prenom
        +string email
        +string telephone
        +string sujet
        +text message
        +datetime date_message
        +boolean lu
    }

    class Message {
        +int id_message
        +string sujet
        +text contenu
        +datetime date_message
        +boolean lu
    }

    class Temoignage {
        +int id_temoignage
        +text commentaire
        +int note
        +datetime date
        +boolean approuve
    }

    Utilisateur <|-- Client : spécialisation
    Utilisateur <|-- Administrateur : spécialisation
    Client "1" --> "0..*" Commande : passe
    Commande "1" *-- "1..*" DetailCommande : contient
    Service "1" --> "0..*" DetailCommande : figure dans
    Commande "1" --> "0..1" Paiement : génère
    Paiement "1" *-- "0..*" TransactionPaiement : détaille
    Client "1" --> "0..*" Message : envoie
    Client "1" --> "0..*" Temoignage : laisse
```

---

## 2. Diagramme de cas d'utilisation

Représente les fonctionnalités du système du point de vue des trois acteurs :
le **Visiteur** (non connecté), le **Client** (connecté) et l'**Administrateur**.
Un client hérite des cas d'utilisation du visiteur.

```mermaid
flowchart LR
    Visiteur([Visiteur])
    Client([Client])
    Admin([Administrateur])

    subgraph SYS[Système - Site Web Entreprise Informatique]
        direction TB
        UC1[Consulter les services]
        UC2[Envoyer un message de contact]
        UC3[S'inscrire]
        UC4[Se connecter / Se déconnecter]
        UC5[Réinitialiser le mot de passe]
        UC6[Passer une commande]
        UC7[Payer en ligne via Stripe]
        UC8[Consulter les services achetés]
        UC9[Consulter l'historique des paiements]
        UC10[Télécharger une facture PDF]
        UC11[Modifier son profil]
        UC12[Laisser un témoignage]
        UC13[Gérer les services]
        UC14[Gérer les clients et utilisateurs]
        UC15[Consulter les paiements]
        UC16[Consulter les messages]
        UC17[Approuver les témoignages]
        UC18[Voir le tableau de bord et les statistiques]
    end

    Visiteur -. hérite .-> Client

    Visiteur --> UC1
    Visiteur --> UC2
    Visiteur --> UC3
    Visiteur --> UC4
    Visiteur --> UC5

    Client --> UC6
    Client --> UC7
    Client --> UC8
    Client --> UC9
    Client --> UC10
    Client --> UC11
    Client --> UC12

    Admin --> UC13
    Admin --> UC14
    Admin --> UC15
    Admin --> UC16
    Admin --> UC17
    Admin --> UC18
```
