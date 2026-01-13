const db = require('../config/db');

// ===============================
// GET ALL PRODUCTS
// ===============================
exports.getAll = (req, res) => {
  db.query('SELECT * FROM products', (err, rows) => {
    if (err) return res.status(500).json(err);
    res.json(rows);
  });
};

// ===============================
// GET PRODUCT BY CODE (MANUAL + BARCODE)
// ===============================
exports.getByCode = (req, res) => {
  const { code } = req.params;

  db.query(
    'SELECT * FROM products WHERE code = ?',
    [code],
    (err, rows) => {
      if (err) return res.status(500).json(err);

      if (rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Barang tidak ditemukan'
        });
      }

      res.json({
        success: true,
        data: rows[0]
      });
    }
  );
};

// ===============================
// CREATE PRODUCT
// ===============================
exports.create = (req, res) => {
  const { code, name, price, stock, category } = req.body;

  if (!code || !name || !price) {
    return res.status(400).json({
      message: 'code, name, dan price wajib diisi'
    });
  }

  db.query(
    'INSERT INTO products(code,name,price,stock,category) VALUES (?,?,?,?,?)',
    [code, name, price, stock || 0, category || null],
    err => {
      if (err) {
        if (err.code === 'ER_DUP_ENTRY') {
          return res.status(400).json({
            message: 'Kode barang sudah digunakan'
          });
        }
        return res.status(500).json(err);
      }

      res.json({
        success: true,
        message: 'Product added'
      });
    }
  );
};

// ===============================
// UPDATE PRODUCT
// ===============================
exports.update = (req, res) => {
  const { id } = req.params;
  const { code, name, price, stock, category } = req.body;

  db.query(
    'UPDATE products SET code=?, name=?, price=?, stock=?, category=? WHERE id=?',
    [code, name, price, stock, category, id],
    err => {
      if (err) return res.status(500).json(err);
      res.json({ message: 'Product updated' });
    }
  );
};

// ===============================
// DELETE PRODUCT
// ===============================
exports.delete = (req, res) => {
  db.query('DELETE FROM products WHERE id=?', [req.params.id], err => {
    if (err) return res.status(500).json(err);
    res.json({ message: 'Product deleted' });
  });
};

exports.lowStock = (req, res) => {
  db.query(
    'SELECT * FROM products WHERE stock <= 5',
    (err, rows) => {
      if (err) return res.status(500).json(err);
      res.json({
        success: true,
        message: 'Produk stok menipis',
        data: rows
      });
    }
  );
};

