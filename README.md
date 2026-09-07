# BoutiFlow — Application SaaS de Gestion Commerciale Mobile-First

> Solution SaaS légère, robuste et optimisée pour les commerçants, boutiques physiques et créateurs de mode en Afrique subsaharienne.

---

## 🌟 Vue d'ensemble

**BoutiFlow** transforme le smartphone d'un commerçant en une caisse enregistreuse tactile complète, avec gestion des stocks, suivi des crédits clients et vitrine e-commerce connectée à WhatsApp sans aucun frais d'API externe.

### Piliers Fondamentaux
1. **Mobile-First Radical** : Conçu en priorité pour l'utilisation sur smartphone à une main au comptoir (cibles tactiles $\ge 48\text{px}$, contrastes WCAG AA).
2. **Vente Express en 3 Clics** : Sélection du produit $\to$ Quantité $\to$ Validation comptant/crédit $\to$ Reçu WhatsApp prêt à envoyer.
3. **Sécurité Multi-Tenant Stricte** : Isolation absolue des données par boutique résolue côté serveur via JWT (100% protégé contre les attaques IDOR).
4. **Zéro Frais WhatsApp** : Utilisation exclusive des deep links natifs `https://wa.me/` avec messages pré-remplis lisibles.
5. **Calcul de Marge Réel** : Snapshots immuables des prix d'achat à chaque transaction garantissant l'exactitude du bénéfice net.

---

## 🏗️ Architecture Technique

```
BoutiFlow/
├── backend/                  # API REST Node.js & Express
│   ├── src/
│   │   ├── config/           # Validation Zod des variables d'environnement (.env)
│   │   ├── errors/           # Gestion normalisée des erreurs (AppError)
│   │   ├── middlewares/      # Authenticate (JWT), RequireShop, ValidateRequest, RateLimiter
│   │   ├── modules/
│   │   │   ├── auth/         # Authentification, bcrypt 12 rounds
│   │   │   ├── users/        # Gestion utilisateurs
│   │   │   ├── shops/        # Boutiques, onboarding, publication
│   │   │   ├── categories/   # Catégories de produits
│   │   │   ├── products/     # Catalogue produits, calcul marge, alertes stock
│   │   │   ├── inventory/    # Ajustements de stock atomiques conditionnels
│   │   │   ├── orders/       # Moteur de vente, calcul bénéfice brut réel
│   │   │   ├── customers/    # Dettes clients, règlements, relances WhatsApp
│   │   │   ├── suppliers/    # Fournisseurs, réapprovisionnement atomique
│   │   │   └── catalog/      # Catalogue public sécurisé (sans prix d'achat)
│   │   └── server.js         # Point d'entrée HTTP (0.0.0.0:5000)
│
├── frontend/                 # Application SPA React 19 + Vite
│   ├── src/
│   │   ├── app/              # Routes, AuthProvider, guards ProtectedRoute
│   │   ├── components/       # Design System accessible (Boutons, Steppers, Reçus, QR Code)
│   │   ├── features/         # Onboarding boutique
│   │   ├── pages/            # Écrans fonctionnels (Dashboard, Ventes, Clients, Fournisseurs, Catalogue public)
│   │   ├── services/         # Clients API Axios avec gestion token & erreurs
│   │   └── styles/           # CSS Tokens BoutiFlow, Bootstrap 5 pur CSS
│
└── docker-compose.yml        # Conteneur MongoDB 7.0 officiel
```

---

## 🔒 Sécurité & Hardening

* **Bcrypt 12 Rounds** pour le hachage des mots de passe.
* **Résolution ShopId Côté Serveur** : `req.shopId` est toujours extrait de l'utilisateur authentifié en base, jamais accepté depuis le corps ou l'URL de la requête.
* **Rate Limiting** :
  * `30 requêtes / 15 min` sur `/api/auth/register` et `/api/auth/login` (protection brute-force).
  * `500 requêtes / 15 min` sur l'ensemble de l'API (protection DoS).
* **Validation Stricte Zod** sur chaque payload entrant (protection contre l'injection NoSQL).
* **Masquage des Données Confidentielles (DTOs)** : Le prix d'achat (`purchasePrice`) n'est jamais divulgué dans les endpoints publics.

---

## 🚀 Démarrage Rapide

### Prérequis
* Node.js v18+ (testé sur v24.11)
* Docker Desktop fonctionnel

### 1. Démarrer la base de données
```bash
docker compose up -d
```
*Vérifie que MongoDB tourne sur le port `27017`.*

### 2. Démarrer le Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
*Le serveur écoute sur `http://localhost:5000`.*

### 3. Démarrer le Frontend
```bash
cd frontend
npm install
npm run dev
```
*L'application est disponible sur `http://localhost:5173`.*

---

## 📱 Fonctionnalités Clés

| Fonctionnalité | Description |
| :--- | :--- |
| **Tableau de Bord KPI** | Ventes du jour, Bénéfice net estimé, Commandes, Total des crédits en cours. |
| **Nouvelle Vente (3 clics)** | Panier tactile, calcul auto du rendu/dette, génération de reçu WhatsApp en 1 tap. |
| **Gestion des Dettes** | Suivi par client, raccourcis d'encaissement (`Tout solder`, `Moitié`), relance courtoise WhatsApp. |
| **Catalogue Public Web** | Vitrine `/boutique/:slug` avec panier local, commande pré-remplie envoyée sur WhatsApp. |
| **QR Code Comptoir** | Téléchargement PNG et affiche imprimable prête à poser sur le comptoir. |
| **Fournisseurs & Réassort** | Réapprovisionnement en 1 clic avec mise à jour du prix d'achat et du stock disponible. |

---

## 📄 Licence
Propriété exclusive BoutiFlow — Conçu pour l'autonomie et la prospérité des commerçants africains.
