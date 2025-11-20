const express = require('express');
const router = express.Router();
const db = require('../database/db');
const auth = require('../modules/auth');

// Login
router.get('/', (req, res) => res.render('shared/login'));

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await auth.authenticateUser(username, password);
  if (!user) return res.send('<script>alert("Credenciales incorrectas"); window.location="/";</script>');
  req.session.user = user; // Guardar usuario en sesión
  res.redirect(user.role === 'admin' ? '/admin/dashboard' : '/employee/dashboard');
});

// Registro
router.get('/admin/register', (req, res) => res.render('admin/register'));

router.post('/admin/register', async (req, res) => {
  const { username, password, role } = req.body;
  if (!username || !password || !role) {
    return res.send('<script>alert("Todos los campos son obligatorios."); window.location="/admin/register";</script>');
  }
  try {
    const hashedPassword = await auth.hashPassword(password);
    db.prepare('INSERT INTO users (username, password, role) VALUES (?, ?, ?)').run(username, hashedPassword, role);
    res.redirect('/admin/users');
  } catch (err) {
    if (err.message.includes('UNIQUE constraint failed: users.username')) {
      return res.send('<script>alert("El nombre de usuario ya existe."); window.location="/admin/register";</script>');
    }
    console.error('Error al insertar usuario:', err.message);
    return res.send('<script>alert("Error al registrar usuario."); window.location="/admin/register";</script>');
  }
});

module.exports = router;
