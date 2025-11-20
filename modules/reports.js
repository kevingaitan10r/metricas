const db = require('../database/db');

// Obtener resumen de ventas y total generado
function getSalesSummary() {
  const sales = db.prepare('SELECT client_id, product_id, quantity, total_price FROM sales').all();
  let total = 0;
  const summary = sales.map(s => {
    total += s.total_price;
    return `Cliente ${s.client_id} compró ${s.quantity} x Producto ${s.product_id} - $${s.total_price.toFixed(2)}`;
  });
  return { summary, total };
}

// Obtener estado actual del inventario
function getInventoryReport() {
  return db.prepare('SELECT name, stock FROM inventory').all();
}

function getReportStats() {
    // Aquí puedes devolver las estadísticas de los reportes
    return {
      totalReports: 100,  // Ejemplo de número total de reportes
    };
  }

  function getReportData() {
    // Función para obtener los datos de los reportes
    return [
      { title: 'Reporte 1', date: '2025-04-01' },
      { title: 'Reporte 2', date: '2025-04-02' },
    ];
  }

  const getPurchaseData = () => {
    // Simular datos de compras ya que no hay tabla purchases
    return [
      { id: 1, product: 'Perfume Chanel', quantity: 10, date: '2025-01-01' },
      { id: 2, product: 'Perfume Dior', quantity: 5, date: '2025-01-02' },
    ];
  };

module.exports = {
  getSalesSummary,
  getReportStats,
  getReportData,
  getInventoryReport,
  getPurchaseData
};
