// route/adminRoutes.js
const express = require('express');
const router = express.Router();
const db = require('../database/db');
const auth = require('../modules/auth');
const inventory = require('../modules/inventory');
const sales = require('../modules/sales');
const clients = require('../modules/clients');
const reports = require('../modules/reports');
const invoicesModule = require('../modules/invoices');

// Middleware para verificar sesión
function requireAuth(req, res, next) {
  if (!req.session.user) {
    return res.redirect('/');
  }
  next();
}

// Aplicar middleware a todas las rutas admin
router.use(requireAuth);

// Dashboard
router.get('/dashboard', (req, res) => {
  try {
    const inventoryStats = inventory.getInventoryStats();
    const invoiceStats = db.prepare("SELECT SUM(total) AS total_sales, COUNT(id) AS total_invoices FROM invoices").get();
    const userStats = db.prepare('SELECT COUNT(*) AS total_users FROM users').get();
    const salesStats = sales.getSalesData ? sales.getSalesData() : {};
    const clientStats = clients.getClientStats ? clients.getClientStats() : {};
    const purchaseStats = reports.getPurchaseData ? reports.getPurchaseData() : {};

    res.render('admin/dashboard', {
      inventoryStats,
      invoiceStats,
      userStats,
      salesStats,
      clientStats,
      purchaseStats
    });
  } catch (err) {
    console.error('Error al cargar el dashboard:', err);
    res.render('admin/dashboard', { error: 'Hubo un problema al cargar el dashboard.' });
  }
});

// Inventario
router.get('/inventory', (req, res) => {
  // Verifica que el usuario esté autenticado
  if (!req.session.user) {
    return res.redirect('/login');
  }

  try {
    const db = require('../database/db');
    // Cambiar "products" por "inventory"
    const inventoryItems = db.prepare('SELECT * FROM inventory').all();
    
    res.render('admin/inventory', { 
      inventoryItems: inventoryItems || [],
      error: null 
    });
  } catch (error) {
    console.error('Error al cargar inventario:', error);
    res.render('admin/inventory', { 
      inventoryItems: [],
      error: 'Error al cargar el inventario' 
    });
  }
});

router.post('/inventory/edit/:id', (req, res) => {
  const { name, stock, img, price } = req.body;
  const id = req.params.id;

  if (!name || !stock || !img || !price) {
    return res.send('<script>alert("Todos los campos son obligatorios."); window.location="/admin/inventory";</script>');
  }

  const stockNumber = Number(stock);
  const priceNumber = Number(price);

  if (isNaN(stockNumber) || isNaN(priceNumber)) {
    return res.send('<script>alert("Stock y precio deben ser números válidos."); window.location="/admin/inventory";</script>');
  }

  try {
    inventory.updateInventoryItem(id, name, stockNumber, img, priceNumber);
    res.redirect('/admin/inventory');
  } catch (err) {
    console.error('Error al actualizar el producto:', err);
    return res.send('<script>alert("Error al actualizar el producto."); window.location="/admin/inventory";</script>');
  }
});

// AGREGAR producto
router.post('/inventory/add', (req, res) => {
  if (!req.session.user) return res.redirect('/login');

  const { name, category, min_players, max_players, duration, age, stock, price, img } = req.body;
  
  try {
    const db = require('../database/db');
    db.prepare(`
      INSERT INTO inventory (name, category, min_players, max_players, duration, age, stock, price, img)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(name, category, min_players, max_players, duration, age, stock, price, img);
    
    res.redirect('/admin/inventory?msg=Juego agregado exitosamente');
  } catch (error) {
    console.error('Error al agregar:', error);
    res.redirect('/admin/inventory?error=Error al agregar juego');
  }
});

// ELIMINAR producto
router.post('/inventory/delete/:id', (req, res) => {
  if (!req.session.user) return res.redirect('/login');

  const { id } = req.params;
  
  try {
    const db = require('../database/db');
    db.prepare('DELETE FROM inventory WHERE id = ?').run(id);
    
    res.redirect('/admin/inventory?msg=Juego eliminado exitosamente');
  } catch (error) {
    console.error('Error al eliminar:', error);
    res.redirect('/admin/inventory?error=Error al eliminar juego');
  }
});

// EDITAR producto (GET - mostrar formulario)
router.get('/inventory/edit/:id', (req, res) => {
  const { id } = req.params;
  
  try {
    const db = require('../database/db');
    const item = db.prepare('SELECT * FROM inventory WHERE id = ?').get(id);
    const inventoryItems = db.prepare('SELECT * FROM inventory').all();
    
    if (!item) {
      return res.redirect('/admin/inventory?error=Juego no encontrado');
    }
    
    res.render('admin/inventory', { 
      inventoryItems, 
      editItem: item,
      error: null 
    });
  } catch (error) {
    console.error('Error al cargar juego:', error);
    res.redirect('/admin/inventory?error=Error al cargar juego');
  }
});

// EDITAR producto (POST - guardar cambios)
router.post('/inventory/update/:id', (req, res) => {
  const { id } = req.params;
  const { name, category, min_players, max_players, duration, age, stock, price, img } = req.body;
  
  try {
    const db = require('../database/db');
    db.prepare(`
      UPDATE inventory 
      SET name=?, category=?, min_players=?, max_players=?, duration=?, age=?, stock=?, price=?, img=?
      WHERE id=?
    `).run(name, category, min_players, max_players, duration, age, stock, price, img, id);
    
    res.redirect('/admin/inventory?msg=Juego actualizado exitosamente');
  } catch (error) {
    console.error('Error al actualizar:', error);
    res.redirect('/admin/inventory?error=Error al actualizar juego');
  }
});

// Facturas
router.get('/invoices', (req, res) => {
  try {
    const invoices = invoicesModule.getAllInvoices();
    if (!invoices || invoices.length === 0) {
      return res.render('admin/invoices', { invoices: [], error: 'No hay facturas disponibles.' });
    }
    res.render('admin/invoices', { invoices });
  } catch (err) {
    console.error('Error al cargar las facturas:', err);
    res.render('admin/invoices', { invoices: [], error: 'Hubo un problema al cargar las facturas.' });
  }
});

// Usuarios
router.get('/users', (req, res) => {
  try {
    const users = db.prepare('SELECT * FROM users').all();
    res.render('admin/users', { users, error: null });
  } catch (err) {
    console.error('Error al cargar los usuarios:', err);
    res.render('admin/users', { users: [], error: 'No se pudieron cargar los usuarios.' });
  }
});

router.post('/users/delete/:id', (req, res) => {
  try {
    db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
    res.redirect('/admin/users');
  } catch (err) {
    console.error('Error al eliminar el usuario:', err);
    res.redirect('/admin/users');
  }
});

// Registro
router.get('/register', (req, res) => res.render('admin/register'));

router.post('/register', async (req, res) => {
  const { username, password, role } = req.body;
  if (!username || !password || !role) {
    const users = db.prepare('SELECT * FROM users').all();
    return res.render('admin/users', { users, error: "Todos los campos son obligatorios." });
  }

  try {
    const hashedPassword = await auth.hashPassword(password);
    db.prepare('INSERT INTO users (username, password, role) VALUES (?, ?, ?)').run(username, hashedPassword, role);
    res.redirect('/admin/users');
  } catch (err) {
    const users = db.prepare('SELECT * FROM users').all();
    if (err.message.includes('UNIQUE constraint')) {
      return res.render('admin/users', { users, error: "El nombre de usuario ya existe." });
    }
    console.error('Error al registrar usuario:', err);
    return res.render('admin/users', { users, error: "Error al registrar usuario." });
  }
});

// Compras
router.get('/purchases', (req, res) => {
  try {
    const purchaseData = reports.getPurchaseData ? reports.getPurchaseData() : [];
    res.render('admin/purchases', { purchaseData });
  } catch (err) {
    console.error('Error al cargar los datos de compra:', err);
    res.render('admin/purchases', { purchaseData: [], error: 'No se pudieron cargar los datos de compra.' });
  }
});

module.exports = router;
