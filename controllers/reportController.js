const db = require('../config/db');

// ===============================
// LAPORAN HARIAN (SUDAH ADA)
// ===============================
exports.daily = (req, res) => {
  db.query(
    `SELECT DATE(date) as tanggal, SUM(total) as total
     FROM transactions
     GROUP BY DATE(date)
     ORDER BY DATE(date) DESC`,
    (err, rows) => {
      if (err) return res.status(500).json(err);
      res.json(rows);
    }
  );
};

// ===============================
// LAPORAN PERIODE (BARU)
// ===============================
exports.period = (req, res) => {
  const { start, end } = req.query;

  if (!start || !end) {
    return res.status(400).json({
      message: 'Parameter start dan end wajib diisi'
    });
  }

  const sql = `
    SELECT DATE(date) as tanggal, SUM(total) as total
    FROM transactions
    WHERE date BETWEEN ? AND ?
    GROUP BY DATE(date)
    ORDER BY DATE(date)
  `;

  db.query(sql, [start, end], (err, rows) => {
    if (err) return res.status(500).json(err);
    res.json(rows);
  });
};

exports.bestSeller = (req, res) => {
  const limit = req.query.limit || 10;

  const sql = `
    SELECT 
      p.id,
      p.name,
      SUM(ti.qty) AS total_terjual,
      SUM(ti.qty * ti.price) AS total_pendapatan
    FROM transaction_items ti
    JOIN products p ON ti.product_id = p.id
    GROUP BY p.id, p.name
    ORDER BY total_terjual DESC
    LIMIT ?
  `;

  db.query(sql, [parseInt(limit)], (err, rows) => {
    if (err) return res.status(500).json(err);
    res.json(rows);
  });
};
