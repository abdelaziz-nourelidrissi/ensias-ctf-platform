-- ============================================================
--  GESTION SCOLAIRE — Schéma MySQL (Sprint 1)
--  Créez la base puis exécutez ce fichier :
--  mysql -u root -p < schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS gestion_scolaire
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE gestion_scolaire;

-- ─── TABLES ──────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS utilisateurs (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  nom          VARCHAR(100) NOT NULL,
  prenom       VARCHAR(100) NOT NULL,
  email        VARCHAR(150) NOT NULL UNIQUE,
  mot_de_passe VARCHAR(255) NOT NULL,
  role         ENUM('administrateur','enseignant','eleve') NOT NULL,
  actif        TINYINT(1) DEFAULT 1,
  cree_le      DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS enseignants (
  utilisateur_id INT PRIMARY KEY,
  specialite     VARCHAR(150),
  telephone      VARCHAR(20),
  FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS classes (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nom        VARCHAR(100) NOT NULL,
  annee      VARCHAR(10)  NOT NULL,  -- ex: 2025-2026
  niveau     VARCHAR(50)  NOT NULL,  -- ex: 1ère année, 2ème année
  specialite VARCHAR(100),           -- ex: Génie Informatique
  cree_le    DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS groupes (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  nom       VARCHAR(50) NOT NULL,
  classe_id INT NOT NULL,
  FOREIGN KEY (classe_id) REFERENCES classes(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS etudiants (
  utilisateur_id  INT PRIMARY KEY,
  cne             VARCHAR(20) NOT NULL UNIQUE,
  date_naissance  DATE,
  groupe_id       INT,
  FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id) ON DELETE CASCADE,
  FOREIGN KEY (groupe_id)      REFERENCES groupes(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS matieres (
  id       INT AUTO_INCREMENT PRIMARY KEY,
  code     VARCHAR(20) NOT NULL UNIQUE,
  intitule VARCHAR(150) NOT NULL
) ENGINE=InnoDB;

-- ─── DONNÉES INITIALES ───────────────────────────────────────
-- Mot de passe pour tous les comptes de démonstration : Admin1234
-- Hash bcrypt de "Admin1234"

INSERT INTO utilisateurs (nom, prenom, email, mot_de_passe, role) VALUES
('Administrateur', 'Système', 'admin@ecole.ma',
 '$2a$12$awVV3vUBPFDc/i73daX3F.cF7oRFyAzvFTpS0PQs/sjXFYTE1OTx.', 'administrateur');

-- Enseignants de démonstration
INSERT INTO utilisateurs (nom, prenom, email, mot_de_passe, role) VALUES
('Benali', 'Ahmed',   'a.benali@ecole.ma',  '$2a$12$awVV3vUBPFDc/i73daX3F.cF7oRFyAzvFTpS0PQs/sjXFYTE1OTx.', 'enseignant'),
('Chraibi', 'Fatima', 'f.chraibi@ecole.ma', '$2a$12$awVV3vUBPFDc/i73daX3F.cF7oRFyAzvFTpS0PQs/sjXFYTE1OTx.', 'enseignant'),
('Mansouri', 'Youssef','y.mansouri@ecole.ma','$2a$12$awVV3vUBPFDc/i73daX3F.cF7oRFyAzvFTpS0PQs/sjXFYTE1OTx.', 'enseignant');

INSERT INTO enseignants (utilisateur_id, specialite, telephone) VALUES
(2, 'Mathématiques', '0661234567'),
(3, 'Informatique',  '0662345678'),
(4, 'Physique',      '0663456789');

-- Classes de démonstration
INSERT INTO classes (nom, annee, niveau, specialite) VALUES
('GI-1A', '2025-2026', '1ère Année', 'Génie Informatique'),
('GI-2A', '2025-2026', '2ème Année', 'Génie Informatique'),
('GM-1A', '2025-2026', '1ère Année', 'Génie Mécanique');

-- Groupes
INSERT INTO groupes (nom, classe_id) VALUES
('Groupe A', 1), ('Groupe B', 1),
('Groupe A', 2), ('Groupe B', 2),
('Groupe A', 3);

-- Étudiants de démonstration
INSERT INTO utilisateurs (nom, prenom, email, mot_de_passe, role) VALUES
('Alaoui',   'Mohammed', 'm.alaoui@student.ma',   '$2a$12$awVV3vUBPFDc/i73daX3F.cF7oRFyAzvFTpS0PQs/sjXFYTE1OTx.', 'eleve'),
('Berrada',  'Salma',    's.berrada@student.ma',   '$2a$12$awVV3vUBPFDc/i73daX3F.cF7oRFyAzvFTpS0PQs/sjXFYTE1OTx.', 'eleve'),
('Chakir',   'Omar',     'o.chakir@student.ma',    '$2a$12$awVV3vUBPFDc/i73daX3F.cF7oRFyAzvFTpS0PQs/sjXFYTE1OTx.', 'eleve'),
('Drissi',   'Nadia',    'n.drissi@student.ma',    '$2a$12$awVV3vUBPFDc/i73daX3F.cF7oRFyAzvFTpS0PQs/sjXFYTE1OTx.', 'eleve'),
('El Fassi', 'Karim',    'k.elfassi@student.ma',   '$2a$12$awVV3vUBPFDc/i73daX3F.cF7oRFyAzvFTpS0PQs/sjXFYTE1OTx.', 'eleve');

INSERT INTO etudiants (utilisateur_id, cne, date_naissance, groupe_id) VALUES
(5, 'Z123456789', '2003-04-12', 1),
(6, 'Z234567890', '2003-07-22', 1),
(7, 'Z345678901', '2002-11-05', 2),
(8, 'Z456789012', '2003-02-18', 2),
(9, 'Z567890123', '2002-09-30', 3);

-- Matières de démonstration
INSERT INTO matieres (code, intitule) VALUES
('MATH101', 'Analyse Mathématique'),
('INFO101', 'Algorithmique et Programmation'),
('PHYS101', 'Physique Générale'),
('INFO201', 'Bases de Données'),
('MATH201', 'Algèbre Linéaire'),
('ANG101',  'Anglais Technique');
