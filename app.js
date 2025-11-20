// app.js
const express = require('express');
const bodyParser = require('body-parser');
const session = require('express-session');
const db = require('./database');
const app = express();

// Configuration
app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(session({
    secret: 'secret_key_hai726i',
    resave: false,
    saveUninitialized: true
}));

// Middleware pour vérifier si l'utilisateur est connecté
const requireLogin = (req, res, next) => {
    if (!req.session.user) {
        return res.redirect('/');
    }
    next();
};

// --- ROUTES ---

// 1. Page de connexion
app.get('/', (req, res) => {
    res.render('login', { error: null });
});

// Traitement de la connexion
app.post('/login', (req, res) => {
    const { email, password } = req.body;
    const sql = 'SELECT * FROM Internautes WHERE email = ? AND motDePasse = ?';
    
    db.query(sql, [email, password], (err, results) => {
        if (err) throw err;
        if (results.length > 0) {
            req.session.user = results[0]; // On stocke tout l'objet utilisateur
            res.redirect('/dashboard');
        } else {
            res.render('login', { error: 'Email ou mot de passe incorrect.' });
        }
    });
});

// 2. Tableau de bord (Recherche & Liste)
app.get('/dashboard', requireLogin, (req, res) => {
    // Par défaut, on ne montre rien ou toutes les offres futures
    // Pour l'exercice, on envoie une liste vide ou le résultat d'une recherche précédente
    res.render('dashboard', { 
        user: req.session.user, 
        results: [], 
        message: null 
    });
});

// 3. Rechercher un covoiturage
app.post('/search', requireLogin, (req, res) => {
    const { villeDepart, villeArrivee, date, prixMax } = req.body;
    
    // Conversion date HTML (YYYY-MM-DD) vers format AAMMJJ
    // Ex: 2025-12-30 -> 251230
    let dateInt = 0;
    if(date) {
        const d = new Date(date);
        const yy = d.getFullYear().toString().substr(-2);
        const mm = ('0' + (d.getMonth() + 1)).slice(-2);
        const dd = ('0' + d.getDate()).slice(-2);
        dateInt = parseInt(yy + mm + dd);
    }

    // Construction de la requête
    let sql = `SELECT * FROM Propositions WHERE villeDepart = ? AND villeArrivee = ? AND date >= ? AND nbPlaces > 0`;
    let params = [villeDepart, villeArrivee, dateInt];

    if (prixMax) {
        sql += ` AND prix <= ?`;
        params.push(prixMax);
    }

    // Exclusion de ses propres propositions (optionnel mais logique)
    sql += ` AND emailConducteur != ?`;
    params.push(req.session.user.email);

    db.query(sql, params, (err, results) => {
        if (err) throw err;
        res.render('dashboard', { 
            user: req.session.user, 
            results: results, 
            message: results.length === 0 ? "Aucun trajet trouvé." : null 
        });
    });
});

// 4. Proposer un covoiturage
app.post('/propose', requireLogin, (req, res) => {
    const { villeDepart, villeArrivee, date, nbPlaces, prix } = req.body;

    // Conversion date vers AAMMJJ
    const d = new Date(date);
    const dateInt = parseInt(d.getFullYear().toString().substr(-2) + 
                             ('0' + (d.getMonth() + 1)).slice(-2) + 
                             ('0' + d.getDate()).slice(-2));

    const sql = `INSERT INTO Propositions (emailConducteur, villeDepart, villeArrivee, date, nbPlaces, prix) VALUES (?, ?, ?, ?, ?, ?)`;
    
    db.query(sql, [req.session.user.email, villeDepart, villeArrivee, dateInt, nbPlaces, prix], (err, result) => {
        if (err) throw err;
        res.render('dashboard', { 
            user: req.session.user, 
            results: [], 
            message: "Votre trajet a été publié avec succès !" 
        });
    });
});

// 5. Réserver (Sélectionner) un covoiturage
app.post('/book/:id', requireLogin, (req, res) => {
    const idProposition = req.params.id;
    const emailPassager = req.session.user.email;

    // Transaction simple : Ajouter Transport -> Décrémenter Places
    const sqlInsert = `INSERT INTO Transports (idProposition, emailPassager) VALUES (?, ?)`;
    
    db.query(sqlInsert, [idProposition, emailPassager], (err, result) => {
        if (err) throw err;

        const sqlUpdate = `UPDATE Propositions SET nbPlaces = nbPlaces - 1 WHERE idProposition = ?`;
        db.query(sqlUpdate, [idProposition], (err, result) => {
            if (err) throw err;
            res.render('dashboard', { 
                user: req.session.user, 
                results: [], 
                message: "Réservation confirmée ! Une place a été déduite." 
            });
        });
    });
});

// Déconnexion
app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/');
});

app.listen(3000, () => {
    console.log('Serveur lancé sur http://localhost:3000');
});