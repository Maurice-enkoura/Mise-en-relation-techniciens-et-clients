# 🔧 DEPANTECH

# Plateforme de mise en relation entre Clients et Techniciens

---

# 📚 TABLE DES MATIÈRES

1. Présentation du projet
2. Analyse fonctionnelle
3. Acteurs du système
4. Cas d'utilisation
5. Règles métier
6. Architecture générale
7. Conception de la base de données
8. Relations entre les tables
9. Contraintes d'intégrité
10. API REST et Endpoints
11. Technologies utilisées
12. Structure du projet
13. Installation du projet
14. Bonnes pratiques Git et GitHub
15. Critères d'évaluation
16. Évolutions futures
17. Auteur

---

# 1. PRÉSENTATION DU PROJET

## Contexte

De nombreux particuliers et entreprises rencontrent régulièrement des problèmes techniques nécessitant l'intervention d'un professionnel qualifié.

Cependant, trouver rapidement un technicien compétent, obtenir un devis transparent et suivre l'intervention reste souvent compliqué.

DepanTech a été conçu pour résoudre ce problème.

## Description

DepanTech est une plateforme web permettant :

* aux clients de publier leurs besoins ou pannes ;
* aux techniciens de proposer leurs services sous forme de devis ;
* aux administrateurs de superviser toute la plateforme.

Le système permet un suivi complet :

Publication ➜ Devis ➜ Intervention ➜ Évaluation

---

# 2. ANALYSE FONCTIONNELLE

## Objectifs

### Pour les clients

* Trouver rapidement un technicien
* Comparer plusieurs devis
* Suivre les interventions
* Évaluer les prestations

### Pour les techniciens

* Recevoir des demandes
* Envoyer des devis
* Gérer les interventions
* Développer leur réputation

### Pour les administrateurs

* Superviser la plateforme
* Valider les techniciens
* Gérer les catégories
* Consulter les statistiques

---

# 3. ACTEURS DU SYSTÈME

## 👤 Client

Le client est un particulier ou une entreprise qui a besoin d'un service.

Fonctionnalités :

* Inscription
* Connexion
* Publication de demande
* Consultation des devis
* Acceptation de devis
* Suivi des interventions
* Évaluation du technicien

---

## 👨‍🔧 Technicien

Le technicien est un professionnel qualifié.

Fonctionnalités :

* Inscription
* Consultation des demandes
* Envoi de devis
* Gestion des interventions
* Consultation des évaluations

---

## 👑 Administrateur

Responsable du bon fonctionnement de la plateforme.

Fonctionnalités :

* Validation des techniciens
* Gestion des utilisateurs
* Gestion des catégories
* Gestion des bannières
* Consultation des statistiques

---

# 4. CAS D'UTILISATION

## CLIENT

### S'inscrire

Créer un compte.

### Se connecter

Accéder à son espace.

### Publier une demande

Informations :

* titre
* description
* catégorie
* adresse
* photos

### Voir les devis

Consulter les devis reçus.

### Accepter un devis

Sélectionner un technicien.

### Suivre l'intervention

Visualiser l'avancement.

### Évaluer

Attribuer une note de 1 à 5.

---

## TECHNICIEN

### Consulter les demandes

Voir les demandes disponibles.

### Envoyer un devis

Indiquer :

* montant
* délai
* date
* commentaire

### Gérer les interventions

* démarrer
* terminer
* annuler

---

## ADMINISTRATEUR

### Approuver un technicien

Valider ou rejeter une inscription.

### Gérer les catégories

Créer, modifier, supprimer.

### Gérer les bannières

Ajouter des bannières promotionnelles.

### Consulter les statistiques

* nombre d'utilisateurs
* demandes
* devis
* interventions

---

# 5. RÈGLES MÉTIER

## Authentification

RB-01 : Les mots de passe doivent être chiffrés.

RB-02 : Authentification JWT.

RB-03 : Un technicien doit être approuvé.

---

## Demandes

RB-04 : Une demande doit avoir une catégorie.

RB-05 : Une demande doit avoir une adresse.

RB-06 : Une demande ne peut recevoir plus de 5 devis.

---

## Devis

RB-07 : Un technicien ne peut envoyer qu'un devis.

RB-08 : Le premier devis accepté bloque les autres.

---

## Interventions

RB-09 : Une intervention est créée automatiquement.

RB-10 : Statuts :

* en_attente
* en_cours
* terminee
* annulee

---

## Évaluations

RB-11 : Une seule évaluation par intervention.

RB-12 : Note comprise entre 1 et 5.

---

# 6. ARCHITECTURE GÉNÉRALE

Frontend (Vue.js)

↓

API REST (Express.js)

↓

MySQL

---

# 7. CONCEPTION DE LA BASE DE DONNÉES

## Table users

* id
* nom
* email
* telephone
* password_hash
* role
* is_active
* is_approved
* photo_url
* created_at

---

## Table categories

* id
* name
* description
* icon

---

## Table banners

Gestion des bannières affichées sur l'accueil.

* id
* titre
* image_url
* lien
* statut
* created_at

---

## Table demandes

* id
* client_id
* category_id
* titre
* description
* adresse
* latitude
* longitude
* type
* statut
* created_at

---

## Table devis

* id
* demande_id
* technicien_id
* montant
* delai_jours
* date_visite
* commentaire
* statut

---

## Table interventions

* id
* devis_id
* statut
* date_debut
* date_fin

---

## Table evaluations

* id
* intervention_id
* note
* commentaire

---

# 8. RELATIONS ENTRE LES TABLES

users 1 → N demandes

users 1 → N devis

categories 1 → N demandes

demandes 1 → N devis

devis 1 → 1 intervention

interventions 1 → 1 evaluation

---

# 9. CONTRAINTES D'INTÉGRITÉ

## Clés primaires

Toutes les tables possèdent :

id AUTO_INCREMENT

## Clés étrangères

client_id → users.id

category_id → categories.id

demande_id → demandes.id

technicien_id → users.id

devis_id → devis.id

intervention_id → interventions.id

## Contraintes

* Email unique
* Note comprise entre 1 et 5
* Rôle obligatoire
* Catégorie obligatoire

---

# 10. API REST ET ENDPOINTS

## Authentification

POST /api/auth/register

POST /api/auth/login

GET /api/auth/profile

PUT /api/auth/profile

---

## Demandes

GET /api/demandes

POST /api/demandes

GET /api/demandes/:id

PUT /api/demandes/:id

DELETE /api/demandes/:id

---

## Devis

POST /api/devis

GET /api/devis

POST /api/devis/:id/accepter

POST /api/devis/:id/refuser

---

## Interventions

GET /api/interventions

PATCH /api/interventions/:id/statut

---

## Évaluations

POST /api/evaluations

GET /api/evaluations

---

## Catégories

GET /api/categories

POST /api/categories

PUT /api/categories/:id

DELETE /api/categories/:id

---

## Bannières

GET /api/banners

POST /api/banners

PUT /api/banners/:id

DELETE /api/banners/:id

---

# 11. TECHNOLOGIES UTILISÉES

## Backend

* Node.js
* Express.js
* MySQL
* Sequelize
* JWT
* Multer
* Bcrypt
* Swagger

## Frontend

* Vue.js 3
* Vue Router
* Pinia
* Axios
* Tailwind CSS
* Vite

---

# 12. STRUCTURE DU PROJET

depantech/

backend/

config/

controllers/

middleware/

models/

routes/

services/

uploads/

frontend/

src/

components/

pages/

router/

stores/

assets/

README.md

---

# 13. INSTALLATION

git clone projet

npm install

Créer :

.env

PORT=5000

DB_HOST=localhost

DB_USER=root

DB_PASSWORD=

DB_NAME=depantech_db

JWT_SECRET=secret

npm run dev

---



# 16. ÉVOLUTIONS FUTURES

* Paiement en ligne
* Chat temps réel
* Notifications push
* Application mobile Flutter
* Géolocalisation avancée
* Intelligence artificielle
* Système de recommandation
* Tableau de bord analytique

---

# 17. AUTEUR

Projet : DepanTech

Plateforme de mise en relation entre clients et techniciens.

Développé avec : Maurice Enkoura

* Vue.js 3
* Node.js
* Express.js
* MySQL
* Tailwind CSS

Licence : MIT
