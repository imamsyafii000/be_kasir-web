const router = require('express').Router();
const c = require('../controllers/transactionController');
const auth = require('../middlewares/authMiddleware');

router.post('/', auth, c.create);

module.exports = router;
