const Database = require('better-sqlite3');
const path = require('path');

const dbPath = path.join(__dirname, 'database', 'erp-perfumeria.db');

// Crear nueva base de datos (si no existe)
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

console.log('Inicializando base de datos...');

// Leer y ejecutar el archivo init.sql
const fs = require('fs');
const initSql = fs.readFileSync(path.join(__dirname, 'database', 'init.sql'), 'utf8');
const statements = initSql.split(';').filter(stmt => stmt.trim().length > 0);

statements.forEach((statement, index) => {
  try {
    db.exec(statement.trim() + ';');
    console.log(`Statement ${index + 1} ejecutado correctamente.`);
  } catch (err) {
    console.error(`Error en statement ${index + 1}:`, err.message);
  }
});

// Insertar usuario administrador por defecto
try {
  const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users (username, password, role) VALUES (?, ?, ?)
  `);
  insertUser.run('admin', 'admin123', 'admin');
  console.log('Usuario administrador creado: admin / admin123');
} catch (err) {
  console.error('Error al crear usuario administrador:', err.message);
}

// Insertar algunos productos de ejemplo
try {
  const insertProduct = db.prepare(`
    INSERT OR IGNORE INTO inventory (name, stock, img, price) VALUES (?, ?, ?, ?)
  `);
  insertProduct.run('Perfume Chanel No. 5', 50, 'https://via.placeholder.com/300x200/FFB6C1/FFFFFF?text=Chanel+No.5', 150.00);
  insertProduct.run('Perfume Dior Sauvage', 30, 'https://via.placeholder.com/300x200/87CEEB/FFFFFF?text=Dior+Sauvage', 120.00);
  insertProduct.run('Perfume Versace Eros', 40, 'https://via.placeholder.com/300x200/DDA0DD/FFFFFF?text=Versace+Eros', 100.00);
  console.log('Productos de ejemplo insertados.');
} catch (err) {
  console.error('Error al insertar productos:', err.message);
}

// Insertar algunos clientes de ejemplo
try {
  const insertClient = db.prepare(`
    INSERT OR IGNORE INTO clients (name, email, phone) VALUES (?, ?, ?)
  `);
  insertClient.run('Juan Pérez', 'juan@example.com', '555-1234');
  insertClient.run('María García', 'maria@example.com', '555-5678');
  console.log('Clientes de ejemplo insertados.');
} catch (err) {
  console.error('Error al insertar clientes:', err.message);
}

db.close();
console.log('Base de datos inicializada correctamente.');
