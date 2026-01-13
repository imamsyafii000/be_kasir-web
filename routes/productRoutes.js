const router = require('express').Router();
const c = require('../controllers/productController');
const auth = require('../middlewares/authMiddleware');
const role = require('../middlewares/roleMiddleware');

router.get('/', auth, c.getAll);

router.get('/code/:code', auth, c.getByCode); 
router.post('/', auth, role('admin'), c.create);
router.put('/:id', auth, role('admin'), c.update);
router.delete('/:id', auth, role('admin'), c.delete);
router.get('/low-stock', auth, role('admin'), c.lowStock);


module.exports = router;
