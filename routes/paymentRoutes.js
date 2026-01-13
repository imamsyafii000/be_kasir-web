const express = require('express');
const router = express.Router();

const {
  createTripayPayment,
  tripayCallback
} = require('../controllers/paymentController');

// create payment
router.post('/pay', createTripayPayment);

// webhook / callback dari Tripay
router.post('/callback', tripayCallback);

module.exports = router;
