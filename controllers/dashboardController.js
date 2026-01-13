const db = require('../config/db');

exports.getPaymentStatusChart = (req, res) => {
  const sql = `
    SELECT payment_status AS status, COUNT(*) AS total
    FROM transactions
    GROUP BY payment_status
  `;

  db.query(sql, (err, rows) => {
    if (err) {
      console.error('DB ERROR:', err);
      return res.status(500).json(err);
    }
    res.json(rows);
  });
};


// ===============================
// GRAFIK PENJUALAN HARIAN
// ===============================
exports.getDailySalesChart = (req, res) => {
  const sql = `
    SELECT DATE(date) AS tanggal,
           COUNT(*) AS total_transaksi,
           SUM(total) AS total_omzet
    FROM transactions
    WHERE payment_status = 'PAID'
    GROUP BY DATE(date)
    ORDER BY tanggal ASC
  `;

  db.query(sql, (err, rows) => {
    if (err) {
      console.error('DB ERROR:', err);
      return res.status(500).json(err);
    }
    res.json(rows);
  });
};

