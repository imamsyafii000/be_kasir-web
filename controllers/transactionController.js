const db = require('../config/db');

exports.create = (req, res) => {
  const { items, payment_method, total } = req.body;
  const user_id = req.user.id;

  db.query(
    'INSERT INTO transactions(total,payment_method,user_id) VALUES (?,?,?)',
    [total, payment_method, user_id],
    (err, result) => {
      if (err) return res.status(500).json(err);

      const trxId = result.insertId;

      items.forEach(item => {
        db.query(
          'INSERT INTO transaction_details(transaction_id,product_id,qty,price) VALUES (?,?,?,?)',
          [trxId, item.product_id, item.qty, item.price]
        );

        db.query(
          'UPDATE products SET stock = stock - ? WHERE id=?',
          [item.qty, item.product_id]
        );
      });

      res.json({ message: 'Transaction saved', transaction_id: trxId });
    }
  );
};
