const router = require('express').Router();
const c = require('../controllers/reportController');
const auth = require('../middlewares/authMiddleware');

router.get('/daily', auth, c.daily);
router.get('/period', auth, c.period);   // 🔥 BARU
router.get('/best-seller', auth, c.bestSeller);

module.exports = router;
