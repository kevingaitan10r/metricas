const express = require('express');
const bodyParser = require('body-parser');
const path = require('path');
const session = require('express-session');  // Importar express-session

const app = express();

app.get('/login', (req, res) => {
  res.render('shared/login');  // Asegúrate de que esta vista exista
});

// Configuración de sesión
app.use(session({
  secret: 'your-secret-key', // Cambia esto por una clave segura
  resave: false,
  saveUninitialized: true
}));

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Importar y usar rutas
app.use('/', require('./routes/authRoutes'));
app.use('/admin', require('./routes/adminRoutes'));
app.use('/employee', require('./routes/employeeRoutes'));

app.listen(3000, () => console.log('Servidor corriendo en http://localhost:3000'));

// Ruta para manejar el logout con POST
app.post('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error('Error al cerrar sesión', err);
      return res.redirect('/admin/dashboard');
    }
    res.redirect('/login');  // Redirige al login después de cerrar sesión
  });
});

