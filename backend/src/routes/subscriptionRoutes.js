const router = require('express').Router();
const c = require('../controllers/subscriptionController');
const { protect, allow } = require('../middleware/auth');

router.use(protect);
router.post('/', allow('USER'), c.subscribe);
router.get('/me', allow('USER'), c.myStatus);
router.patch('/me/cancel', allow('USER'), c.cancelMine);
router.get('/', allow('ADMIN'), c.getAll);

module.exports = router;
