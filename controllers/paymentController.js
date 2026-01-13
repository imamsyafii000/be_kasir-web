const axios = require('axios');
const crypto = require('crypto');
const db = require('../config/db');

// =====================================
// CREATE PAYMENT - TRIPAY
// =====================================
exports.createTripayPayment = async (req, res) => {
  try {
    const {
      transaction_id,
      amount,
      method,
      customer_name,
      customer_email
    } = req.body;

    // VALIDASI
    if (!transaction_id || !amount || !method) {
      return res.status(400).json({
        success: false,
        message: 'transaction_id, amount, dan method wajib diisi'
      });
    }

    const apiKey = process.env.TRIPAY_API_KEY;
    const privateKey = process.env.TRIPAY_PRIVATE_KEY;
    const merchantCode = process.env.TRIPAY_MERCHANT_CODE;

    if (!apiKey || !privateKey || !merchantCode) {
      return res.status(500).json({
        success: false,
        message: 'Konfigurasi Tripay belum lengkap di .env'
      });
    }

    const merchantRef = 'TRX-' + Date.now();

    const signature = crypto
      .createHmac('sha256', privateKey)
      .update(merchantCode + merchantRef + amount)
      .digest('hex');

    // REQUEST KE TRIPAY
    const response = await axios.post(
      'https://tripay.co.id/api-sandbox/transaction/create',
      {
        method,
        merchant_ref: merchantRef,
        amount,

        customer_name: customer_name || 'Customer',
        customer_email: customer_email || 'customer@example.com',

        order_items: [
          {
            sku: 'TRX',
            name: 'Pembayaran Transaksi',
            price: amount,
            quantity: 1
          }
        ],
        signature
      },
      {
        headers: {
          Authorization: 'Bearer ' + apiKey
        }
      }
    );

    const data = response.data.data;

    // SIMPAN REFERENCE TRIPAY
    db.query(
      'UPDATE transactions SET tripay_reference=? WHERE id=?',
      [data.reference, transaction_id]
    );

    res.json({
      success: true,
      message: 'Payment created',
      reference: data.reference,
      payment_url: data.checkout_url,
      qr_url: data.qr_url
    });
  } catch (err) {
    console.error('TRIPAY ERROR:', err.response?.data || err.message);
    res.status(500).json(err.response?.data || { error: err.message });
  }
};

// =====================================
// CALLBACK / WEBHOOK TRIPAY
// =====================================
exports.tripayCallback = async (req, res) => {
  try {
    const data = req.body;

    console.log('TRIPAY CALLBACK:', data);

    const { reference, status } = data;

    if (!reference || !status) {
      return res.status(400).json({
        success: false,
        message: 'Invalid callback data'
      });
    }

    if (status === 'PAID') {
      db.query(
        'UPDATE transactions SET status=? WHERE tripay_reference=?',
        ['PAID', reference]
      );
    }

    if (status === 'EXPIRED') {
      db.query(
        'UPDATE transactions SET status=? WHERE tripay_reference=?',
        ['EXPIRED', reference]
      );
    }

    res.status(200).json({ success: true });
  } catch (err) {
    console.error('CALLBACK ERROR:', err.message);
    res.status(500).json({ error: err.message });
  }
};
