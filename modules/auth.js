// modules/auth.js
const db = require('../database/db');
const bcrypt = require('bcrypt');

// Buscar usuario en la base de datos
async function authenticateUser(username, password) {
  const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
  const user = stmt.get(username);
  if (user && await bcrypt.compare(password, user.password)) {
    return user;
  }
  return null;
}

// Función para hashear contraseña
async function hashPassword(password) {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
}

module.exports = { authenticateUser, hashPassword };
