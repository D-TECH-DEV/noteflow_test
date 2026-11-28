# NoteFlow — Mini Notes App (NestJS + EJS)

> **Projet de démonstration DevFest** : Illustration concrète de la standardisation, de la génération et de la réutilisation de workflows CI/CD propulsés par l'intelligence artificielle sur des stacks logicielles hétérogènes.

NoteFlow est une application de prise de notes minimaliste, moderne et soignée, développée avec un unique serveur **NestJS** assurant à la fois l'orchestration métier, les validations d'entrées et le rendu côté serveur (SSR) via **EJS**.

---

## 🎨 Identité visuelle & Expérience utilisateur

- **Direction artistique épurée** : Fond crème / blanc cassé (`#faf9f6`), accent indigo / lavande (`#5551ff`), typographie équilibrée et ombres douces.
- **Palette de pastels harmonieux** : 6 teintes discrètes pour les notes (Blanc crème, Lavande, Sauge, Pêche, Rose poudré, Ciel doux).
- **Interface responsive** : Grille adaptative CSS Grid pensée pour mobile, tablette et desktop.
- **Recherche instantanée** : Filtrage en temps réel côté client et support natif de la requête serveur (`/?q=...`).
- **Modales fluides** : Création et modification dans une boîte de dialogue avec flou d'arrière-plan (`backdrop-filter`) et sélection de couleur.
- **Confirmation discrète de suppression** : Dialogue de confirmation évitant toute suppression accidentelle.
- **Raccourcis clavier** : Touche `/` pour activer la barre de recherche, touche `Échap` pour fermer les modales.

---

## 🧱 Architecture technique

```
noteflow/
├── public/                 # Assets statiques servis par NestJS
│   ├── css/style.css       # Design system CSS moderne & responsive
│   ├── js/app.js           # Interactions Vanilla JavaScript (recherche, modales)
│   └── favicon.svg         # Favicon vectoriel NoteFlow
├── src/
│   ├── notes/
│   │   ├── dto/
│   │   │   ├── create-note.dto.ts  # Validation stricte à la création
│   │   │   └── update-note.dto.ts  # Validation stricte à la mise à jour
│   │   ├── interfaces/
│   │   │   └── note.interface.ts   # Typage TypeScript strict du modèle Note
│   │   ├── notes.controller.ts     # Routes SSR (EJS) et endpoints REST
│   │   ├── notes.service.ts        # Singleton gérant les notes en mémoire
│   │   └── notes.module.ts         # Module NestJS encapsulé
│   ├── app.module.ts       # Module racine
│   └── main.ts             # Point d'entrée, configuration EJS, pipes & assets
├── test/
│   └── app.e2e-spec.ts     # Tests d'intégration et scénarios E2E (Supertest)
└── views/
    └── index.ejs           # Template EJS principal rendu côté serveur
```

### Principes respectés :
- **Aucune base de données** : Données gérées en mémoire par un service singleton (`NotesService`), préchargé avec 6 notes de démonstration réalistes.
- **Validation stricte** : Intégration de `ValidationPipe` (`class-validator` et `class-transformer`) protégeant les opérations CRUD.
- **Formulaires standards & API** : Support fluide des formulaires HTML classiques (POST avec redirections 302) et des requêtes JSON (200 / 201).
- **Zéro dépendance superflue** : Ni React, ni Vue, ni Angular, ni Docker, ni authentification externe.

---

## 🚀 Installation et Lancement

### 1. Prérequis
- **Node.js** >= 18 (testé et validé sur Node v22)
- **npm** >= 9

### 2. Installation des dépendances
```bash
npm install
```

### 3. Lancer l'application en mode développement
```bash
npm run start:dev
```
L'application est immédiatement accessible dans votre navigateur à l'adresse :
👉 **http://localhost:3000**

### 4. Lancer en production
```bash
# Compilation du code TypeScript
npm run build

# Démarrage du serveur compilé
npm run start:prod
```

---

## 🧪 Exécution des tests

Le projet intègre une suite de tests unitaires et de bout-en-bout (E2E) couvrant l'ensemble du cycle de vie des notes :

```bash
# Exécuter les tests unitaires (Service & Contrôleur)
npm test

# Exécuter les tests End-to-End (Rendu EJS, formulaires, routes, validation)
npm run test:e2e

# Vérification du typage et du style (ESLint)
npm run lint
```
