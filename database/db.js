// database/db.js
const path = require('path');
const Database = require('better-sqlite3');
const dbPath = path.join(__dirname, 'erp-perfumeria.db');

// Abre la conexión (síncrona) y activa WAL para mejorar concurrencia
const db = new Database(dbPath, { verbose: console.log });
db.pragma('journal_mode = WAL');

module.exports = db;
