const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');

router.get('/chart/status', dashboardController.getPaymentStatusChart);
router.get('/chart/daily-sales', dashboardController.getDailySalesChart);

module.exports = router;
