const express = require('express');
const router = express.Router();
const db = require('../database/db');
const inventory = require('../modules/inventory');
const sales = require('../modules/sales');
const clients = require('../modules/clients');
const invoices = require('../modules/invoices');

// Middleware para verificar sesión
function requireAuth(req, res, next) {
  if (!req.session.user) {
    return res.redirect('/');
  }
  next();
}

// Aplicar middleware a todas las rutas employee
router.use(requireAuth);

// Dashboard de empleado
router.get('/dashboard', (req, res) => {
  const inventoryItems = inventory.getAllInventory();
  res.render('employee/dashboard', { inventoryItems });
});

// Formulario y listado de ventas
router.get('/sales', (req, res) => {
  const salesData = sales.getAllSales();
  const inventoryItems = inventory.getAllInventory();
  const clientList = clients.getAllClients();
  res.render('employee/sales', {
    salesData,
    inventory: inventoryItems,
    clients: clientList
  });
});

// Registrar venta
router.post('/sales', (req, res) => {
  try {
    const { client_id, product_id = [], quantity = [] } = req.body;

    if (!Array.isArray(product_id) || !Array.isArray(quantity)) {
      return res.status(400).send('Datos de productos inválidos');
    }

    let grandTotal = 0;

    for (let i = 0; i < product_id.length; i++) {
      const prodId = product_id[i];
      const qty = parseInt(quantity[i], 10);
      const product = inventory.getProductById(prodId);
      if (!product || product.stock < qty) continue;

      const lineTotal = product.price * qty;
      grandTotal += lineTotal;

      sales.registerSale(client_id, prodId, qty, lineTotal);

      inventory.updateInventoryItem(
        prodId,
        product.name,
        product.stock - qty,
        product.img,
        product.price
      );
    }

    if (grandTotal > 0) {
      invoices.addInvoice(client_id, grandTotal);
    }

    res.redirect('/employee/sales');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al registrar la venta');
  }
});

// Gestión de clientes

// Ver listado
router.get('/clients', (req, res) => {
  const clientList = clients.getAllClients();
  const error = req.query.error || null;

  res.render('employee/clients', {
    clients: clientList,
    editClient: null,
    error
  });
});

// Registrar nuevo
router.post('/clients', (req, res) => {
  const { name, email, phone } = req.body;
  clients.addClient(name, email, phone);
  res.redirect('/employee/clients');
});

// Editar cliente (mostrar formulario)
router.get('/clients/edit/:id', (req, res) => {
  const clientId = parseInt(req.params.id, 10);
  const clientList = clients.getAllClients();
  const client = clientList.find(c => c.id === clientId);

  if (client) {
    res.render('employee/clients', { clients: clientList, editClient: client });
  } else {
    res.status(404).send('Cliente no encontrado');
  }
});

// Guardar cliente editado
router.post('/clients/edit/:id', (req, res) => {
  const { name, email, phone } = req.body;
  const clientId = parseInt(req.params.id, 10);
  clients.updateClient(clientId, name, email, phone);
  res.redirect('/employee/clients');
});

// Eliminar cliente con validación de dependencias
router.post('/clients/delete/:id', (req, res) => {
  const clientId = req.params.id; // Obtener el id del cliente desde los parámetros de la ruta

  try {
    // Verificar si el cliente tiene facturas asociadas
    const hasInvoices = db.prepare('SELECT COUNT(*) as count FROM invoices WHERE client_id = ?').get(clientId);

    if (hasInvoices.count > 0) {
      return res.redirect('/employee/clients?error=No se puede eliminar el cliente porque tiene facturas asociadas.');
    }

    // Eliminar el cliente si no tiene facturas asociadas
    db.prepare('DELETE FROM clients WHERE id = ?').run(clientId);

    // Redirigir después de eliminar
    res.redirect('/employee/clients');
  } catch (err) {
    console.error("Error al eliminar cliente:", err.message);
    res.redirect('/employee/clients?error=Ocurrió un error inesperado al eliminar el cliente.');
  }
});

module.exports = router;