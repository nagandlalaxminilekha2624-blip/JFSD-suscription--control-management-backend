const router = require('express').Router();
const c = require('../controllers/planController');
const { protect, allow } = require('../middleware/auth');

router.use(protect);
router.get('/', c.getPlans);
router.post('/', allow('ADMIN'), c.createPlan);
router.put('/:id', allow('ADMIN'), c.updatePlan);
router.delete('/:id', allow('ADMIN'), c.deletePlan);

module.exports = router;
