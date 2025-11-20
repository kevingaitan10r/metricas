// modules/sales.js
const db = require('../database/db');

function registerSale(client_id, product_id, quantity, total_price) {
  const date = new Date().toISOString();
  return db.prepare(`
    INSERT INTO sales (client_id, product_id, quantity, total_price, sale_date)
    VALUES (?, ?, ?, ?, ?)
  `).run(client_id, product_id, quantity, total_price, date);
}

function getAllSales() {
  return db.prepare(`
    SELECT 
      sales.id,
      inventory.name AS product_name,
      inventory.price AS unit_price,
      sales.quantity,
      sales.total_price,
      sales.sale_date
    FROM sales
    JOIN inventory ON sales.product_id = inventory.id
  `).all();
}

// Borrar todas las ventas
function clearSales() {
  db.prepare('DELETE FROM sales').run();
}

function getSalesData() {
  return { totalSales: 100, totalRevenue: 5000 };
}

module.exports = {
  registerSale,
  getAllSales,
  clearSales,
  getSalesData
};
