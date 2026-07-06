# Gestion Scolaire — Application Web
**Technologie :** React (frontend) + Python/Flask (backend) + MySQL (base de données)

---

## Résumé des Sprints

| User Story | Description | Sprint |
|---|---|---|
| US 1 | Créer un compte enseignant | **Sprint 1** |
| US 2 | Créer un compte étudiant (manuel) | **Sprint 1** |
| US 3 | Créer une classe (année, niveau, spécialité, groupes) | **Sprint 1** |
| US 4 | Affecter des étudiants à un groupe | **Sprint 1** |
| US 5 | Se connecter avec login/mot de passe | **Sprint 1** |
| US 7 | Ajouter une matière (code et intitulé) | **Sprint 1** |
| US 12 | Se déconnecter de l'application | **Sprint 1** |
| US 16 | Modifier / supprimer un étudiant | **Sprint 1** |
| US 6 | Sélectionner un semestre pour consulter le bulletin | **Sprint 2** |
| US 8 | Planifier une matière par semestre/classe/groupe/enseignant | **Sprint 2** |
| US 9 | Sélectionner semestre, matière, classe et groupe | **Sprint 2** |
| US 10 | Saisir les notes (TPs, Projet, Contrôle, Examen) | **Sprint 2** |
| US 11 | Calcul automatique de la moyenne | **Sprint 2** |
| US 13 | Consulter les notes de tous les semestres passés | **Sprint 2** |
| US 14 | Auto-complete pour matières et enseignants | **Sprint 2** |
| US 15 | Recherche auto-complete pour affecter un étudiant | **Sprint 2** |

> **Note Sprint 1 → Sprint 2 :** En Sprint 1, le Dashboard étudiant/enseignant affiche des données marocaines illustratives (notes fictives) à la place des bulletins réels. En Sprint 2, ces données de substitution sont remplacées par les vraies notes saisies via la planification.

---

## Prérequis

- **Python 3.10+**
- **Node.js 18+** et npm
- **MySQL 8.0+**

---

## 1. Configuration de la base de données MySQL

### 1.1 Installer MySQL (si ce n'est pas déjà fait)

**Ubuntu/Debian :**
```bash
sudo apt update
sudo apt install mysql-server
sudo mysql_secure_installation
```

**macOS (Homebrew) :**
```bash
brew install mysql
brew services start mysql
```

**Windows :**
Téléchargez MySQL Community Server : https://dev.mysql.com/downloads/mysql/

### 1.2 Créer la base et les tables

Connectez-vous à MySQL en tant que root :
```bash
mysql -u root -p
```

Puis exécutez le fichier schema.sql du sprint souhaité :

**Pour Sprint 1 :**
```bash
mysql -u root -p < sprint1/backend/schema.sql
```

**Pour Sprint 2 :**
```bash
mysql -u root -p < sprint2/backend/schema.sql
```

> Le script crée automatiquement la base `gestion_scolaire`, toutes les tables et les données de démonstration.

### 1.3 Créer un utilisateur MySQL dédié (recommandé)

```sql
CREATE USER 'gestion_user'@'localhost' IDENTIFIED BY 'votre_mot_de_passe';
GRANT ALL PRIVILEGES ON gestion_scolaire.* TO 'gestion_user'@'localhost';
FLUSH PRIVILEGES;
```

---

## 2. Configuration du Backend (Flask)

### 2.1 Installer les dépendances Python

```bash
cd sprint1/backend        # ou sprint2/backend
python -m venv venv
source venv/bin/activate  # Windows : venv\Scripts\activate
pip install -r requirements.txt
```

### 2.2 Configurer les variables d'environnement

Créez un fichier `.env` dans le dossier `backend/` :

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=votre_mot_de_passe_mysql
DB_NAME=gestion_scolaire
DB_PORT=3306
```

> Si vous avez créé un utilisateur dédié à l'étape 1.3, remplacez `root` par `gestion_user` et le mot de passe correspondant.

### 2.3 Lancer le serveur Flask

```bash
# Assurez-vous que le virtualenv est activé
source venv/bin/activate

python app.py
```

Le serveur démarre sur **http://localhost:5000**

---

## 3. Configuration du Frontend (React)

### 3.1 Installer les dépendances Node.js

```bash
cd sprint1/frontend        # ou sprint2/frontend
npm install
```

### 3.2 Lancer le serveur de développement

```bash
npm start
```

L'application s'ouvre sur **http://localhost:3000**

> Le fichier `package.json` configure un proxy `"proxy": "http://localhost:5000"` pour rediriger automatiquement les appels `/api/*` vers Flask.

---

## 4. Comptes de démonstration

Tous les comptes utilisent le mot de passe : **Admin1234**

| Email | Rôle | Description |
|---|---|---|
| admin@ecole.ma | Administrateur | Accès complet |
| a.benali@ecole.ma | Enseignant | Ahmed Benali (Mathématiques) |
| f.chraibi@ecole.ma | Enseignant | Fatima Chraibi (Informatique) |
| m.alaoui@student.ma | Élève | Mohammed Alaoui — GI-1A Gr. A |
| s.berrada@student.ma | Élève | Salma Berrada — GI-1A Gr. A |

---

## 5. Structure des fichiers

```
├── sprint1/
│   ├── backend/
│   │   ├── app.py              # API Flask (US 1-5, 7, 12, 16)
│   │   ├── schema.sql          # Schéma MySQL + données démo
│   │   └── requirements.txt
│   └── frontend/
│       ├── public/index.html
│       ├── package.json
│       └── src/
│           ├── App.jsx          # Routage principal
│           ├── index.js
│           ├── contexts/
│           │   └── AuthContext.jsx   # JWT + état utilisateur
│           ├── components/
│           │   └── Layout.jsx        # Sidebar + topbar
│           └── pages/
│               ├── Login.jsx         # US 5 - Authentification
│               ├── Dashboard.jsx     # Tableau de bord (avec placeholders Sprint 2)
│               ├── Enseignants.jsx   # US 1 - CRUD enseignants
│               ├── Etudiants.jsx     # US 2, 4, 16 - CRUD étudiants + affectation
│               ├── Classes.jsx       # US 3 - Classes et groupes
│               └── Matieres.jsx      # US 7 - Matières
│
└── sprint2/
    ├── backend/
    │   ├── app.py              # API Flask complète (Sprint 1 + US 6, 8-11, 13-15)
    │   ├── schema.sql          # Schéma complet + tables planifications & notes
    │   └── requirements.txt
    └── frontend/
        ├── public/index.html
        ├── package.json
        └── src/
            ├── App.jsx
            ├── index.js
            ├── contexts/
            │   └── AuthContext.jsx
            ├── components/
            │   ├── Layout.jsx         # Sidebar mise à jour (nouveaux liens)
            │   └── Autocomplete.jsx   # US 14 & 15 - Composant réutilisable
            └── pages/
                ├── Login.jsx
                ├── Dashboard.jsx      # Données réelles (plus de placeholders)
                ├── Enseignants.jsx    # Identique Sprint 1
                ├── Etudiants.jsx      # Identique Sprint 1
                ├── Classes.jsx        # Identique Sprint 1
                ├── Matieres.jsx       # Identique Sprint 1
                ├── Planification.jsx  # US 8 + autocomplete US 14
                ├── SaisieNotes.jsx    # US 9, 10, 11
                └── Bulletin.jsx       # US 6, 13 + autocomplete US 15
```

---

## 6. Endpoints API

### Authentification
| Méthode | Route | Description |
|---|---|---|
| POST | /api/auth/login | Connexion (retourne JWT) |
| POST | /api/auth/logout | Déconnexion |

### Enseignants
| Méthode | Route | Description |
|---|---|---|
| GET | /api/enseignants | Lister tous les enseignants |
| POST | /api/enseignants | Créer un enseignant |

### Étudiants
| Méthode | Route | Description |
|---|---|---|
| GET | /api/etudiants | Lister tous les étudiants |
| POST | /api/etudiants | Créer un étudiant |
| PUT | /api/etudiants/:id | Modifier un étudiant |
| DELETE | /api/etudiants/:id | Désactiver un étudiant |
| PUT | /api/etudiants/:id/groupe | Affecter à un groupe |

### Classes & Groupes
| Méthode | Route | Description |
|---|---|---|
| GET | /api/classes | Lister les classes |
| POST | /api/classes | Créer une classe |
| GET | /api/classes/:id/groupes | Lister les groupes d'une classe |
| POST | /api/classes/:id/groupes | Créer un groupe |

### Matières
| Méthode | Route | Description |
|---|---|---|
| GET | /api/matieres | Lister les matières |
| POST | /api/matieres | Créer une matière |

### Sprint 2 uniquement
| Méthode | Route | Description |
|---|---|---|
| GET | /api/autocomplete/matieres | Autocomplete matières |
| GET | /api/autocomplete/enseignants | Autocomplete enseignants |
| GET | /api/autocomplete/etudiants | Autocomplete étudiants |
| GET | /api/planifications | Lister les planifications |
| POST | /api/planifications | Créer une planification |
| DELETE | /api/planifications/:id | Supprimer une planification |
| GET | /api/selection/etudiants?groupe_id= | Étudiants d'un groupe |
| GET | /api/notes?planification_id= | Notes d'une planification |
| POST | /api/notes/saisir | Saisir/mettre à jour les notes |
| GET | /api/bulletin | Bulletin d'un étudiant |
| GET | /api/stats | Statistiques du tableau de bord |

---

## 7. Formule de calcul des moyennes (US 11)

```
Moyenne = (TP × 10% + Projet × 15% + Contrôle × 25% + Examen × 50%)
```

Si certaines composantes sont absentes (null), leur pondération est redistribuée proportionnellement parmi les composantes renseignées. Le calcul est effectué **côté backend** (Python) à chaque sauvegarde.

---

## 8. Lancer les deux sprints simultanément (optionnel)

Vous pouvez faire tourner Sprint 1 sur le port 5000/3000 et Sprint 2 sur 5001/3001 en modifiant :
- `app.run(port=5001)` dans sprint2/backend/app.py
- `"proxy": "http://localhost:5001"` dans sprint2/frontend/package.json
- `PORT=3001 npm start` pour le frontend Sprint 2
