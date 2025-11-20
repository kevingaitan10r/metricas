// modules/inventory.js
const db = require('../database/db');

// Obtener todo el inventario
function getAllInventory() {
  const stmt = db.prepare('SELECT * FROM inventory');
  return stmt.all();
}

// Registrar un nuevo ítem
function addInventoryItem(name, stock, img, price) {
  return db.prepare(
    'INSERT INTO inventory (name, stock, img, price) VALUES (?, ?, ?, ?)'
  ).run(name, stock, img, price);
}

// Editar ítem existente
function updateInventoryItem(id, name, stock, img, price) {
  console.log('🟦 Ejecutando updateInventoryItem con:', { id, name, stock, img, price });
  return db.prepare(
    'UPDATE inventory SET name = ?, stock = ?, img = ?, price = ? WHERE id = ?'
  ).run(name, stock, img, price, id);
}

// Obtener ítem por ID (síncrono)
function getProductById(id) {
  const stmt = db.prepare('SELECT * FROM inventory WHERE id = ?');
  return stmt.get(id); // El parámetro debe ser un valor único, no un array
}

// Obtener estadísticas del inventario
function getInventoryStats() {
  return db.prepare('SELECT name, stock FROM inventory').all();
}

module.exports = {
  getAllInventory,
  addInventoryItem,
  updateInventoryItem,
  getProductById,
  getInventoryStats
};