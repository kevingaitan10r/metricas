// modules/invoices.js
const db = require('../database/db');

function addInvoice(client_id, total) {
  if (!client_id || isNaN(client_id) || client_id <= 0) {
    throw new Error('Cliente no válido');
  }
  if (isNaN(total) || total <= 0) {
    throw new Error('Total no válido');
  }

  const date = new Date().toISOString();
  return db.prepare(`
    INSERT INTO invoices (client_id, date, total)
    VALUES (?, ?, ?)
  `).run(client_id, date, total);
}

function getAllInvoices() {
  return db.prepare(`
    SELECT 
      i.id,
      i.total,
      i.date,
      IFNULL(c.name, 'Cliente no encontrado') AS client_name
    FROM invoices i
    LEFT JOIN clients c ON i.client_id = c.id
    ORDER BY i.date DESC
  `).all();
}

module.exports = { addInvoice, getAllInvoices };
