-- 1. Création de la base
CREATE DATABASE IF NOT EXISTS covoiturageDB;
USE covoiturageDB;

-- 2. Table Internautes
CREATE TABLE IF NOT EXISTS Internautes (
    email VARCHAR(100) PRIMARY KEY,
    motDePasse VARCHAR(100),
    prenom VARCHAR(50),
    nom VARCHAR(50),
    telephone VARCHAR(15)
);

-- Insertion des utilisateurs de test
INSERT INTO Internautes (email, motDePasse, prenom, nom, telephone) VALUES 
('pierre@test.com', '1234', 'Pierre', 'Pompidor', '0601020304'),
('etudiant@test.com', 'pass', 'Jean', 'Dupont', '0699887766');

-- 3. Table Propositions
CREATE TABLE IF NOT EXISTS Propositions (
    idProposition INT AUTO_INCREMENT PRIMARY KEY,
    emailConducteur VARCHAR(100),
    villeDepart VARCHAR(50) NOT NULL,
    villeArrivee VARCHAR(50) NOT NULL,
    date INT(6), 
    nbPlaces INT,
    prix INT,
    FOREIGN KEY (emailConducteur) REFERENCES Internautes(email)
);

-- 4. Table Transports
CREATE TABLE IF NOT EXISTS Transports (
    idTransport INT AUTO_INCREMENT PRIMARY KEY,
    idProposition INT,
    emailPassager VARCHAR(100),
    FOREIGN KEY (idProposition) REFERENCES Propositions(idProposition),
    FOREIGN KEY (emailPassager) REFERENCES Internautes(email)
);

-- Insertion de quelques trajets pour tester la recherche tout de suite
INSERT INTO Propositions (emailConducteur, villeDepart, villeArrivee, date, nbPlaces, prix) VALUES 
('pierre@test.com', 'Paris', 'Lyon', 251214, 3, 45),
('pierre@test.com', 'Montpellier', 'Nimes', 260101, 2, 10);