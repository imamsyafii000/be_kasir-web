const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');
const db = require('../config/db');

exports.generateReceipt = (req, res) => {
  const { id } = req.params;

  db.query(
    `SELECT t.id, t.total, t.date, u.username
     FROM transactions t
     JOIN users u ON t.user_id=u.id
     WHERE t.id=?`,
    [id],
    (err, rows) => {
      if (err || rows.length === 0)
        return res.status(404).json({ message: 'Transaksi tidak ditemukan' });

      const trx = rows[0];

      const doc = new PDFDocument();
      const fileName = `struk-${id}.pdf`;
      const filePath = path.join(__dirname, '../receipts', fileName);

      doc.pipe(fs.createWriteStream(filePath));

      doc.fontSize(16).text('STRUK PEMBAYARAN', { align: 'center' });
      doc.moveDown();
      doc.text(`No: ${trx.id}`);
      doc.text(`Tanggal: ${trx.date}`);
      doc.text(`Kasir: ${trx.username}`);
      doc.text(`Total: Rp ${trx.total}`);
      doc.end();

      res.json({
        success: true,
        message: 'Struk berhasil dibuat',
        file: fileName
      });
    }
  );
};
