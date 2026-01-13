const router = require('express').Router();
const c = require('../controllers/receiptController');
const auth = require('../middlewares/authMiddleware');

router.get('/:id', auth, c.generateReceipt);

module.exports = router;
