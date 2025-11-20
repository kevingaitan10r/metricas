const db = require('../database/db');

// Obtener todos los clientes
function getAllClients() {
  return db.prepare('SELECT * FROM clients').all();
}

// Añadir un cliente
function addClient(name, email, phone) {
  const stmt = db.prepare('INSERT INTO clients (name, email, phone) VALUES (?, ?, ?)');
  stmt.run(name, email, phone);
}

// Actualizar un cliente
function updateClient(id, name, email, phone) {
  const stmt = db.prepare('UPDATE clients SET name = ?, email = ?, phone = ? WHERE id = ?');
  stmt.run(name, email, phone, id);
}

// Eliminar un cliente con manejo de excepción por restricción de claves foráneas
function deleteClient(id) {
  try {
    const stmt = db.prepare('DELETE FROM clients WHERE id = ?');
    stmt.run(id);
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT') {
      throw new Error('No se puede eliminar el cliente porque tiene facturas registradas.');
    } else {
      throw err;
    }
  }
}

// Registrar un nuevo cliente (este parece redundante con addClient)
function registerClient(name, contact) {
  const stmt = db.prepare('INSERT INTO clients (name, contact) VALUES (?, ?)');
  stmt.run(name, contact);
}

// Obtener estadísticas de clientes (puedes conectarlo a una consulta real luego)
function getClientStats() {
  const row = db.prepare('SELECT COUNT(*) as total FROM clients').get();
  return {
    totalClients: row.total
  };
}

// Obtener datos de clientes (esta función parece de prueba o simulada)
function getClientData() {
  return [
    { name: 'Cliente 1', email: 'cliente1@example.com' },
    { name: 'Cliente 2', email: 'cliente2@example.com' },
  ];
}

// Editar cliente
function editClient(id, name, email, phone) {
  const stmt = db.prepare('UPDATE clients SET name = ?, email = ?, phone = ? WHERE id = ?');
  stmt.run(name, email, phone, id);
}

module.exports = {
  getAllClients,
  addClient,
  updateClient,
  deleteClient,
  registerClient,
  getClientStats,
  getClientData,
  editClient
};