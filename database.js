// database.js
const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',      // Changez selon votre config (souvent 'root' sur WAMP/MAMP)
    password: '',      // Changez selon votre config
    database: 'covoiturageDB'
});

connection.connect(error => {
    if (error) throw error;
    console.log("Connecté à la base de données MySQL.");
});

module.exports = connection;