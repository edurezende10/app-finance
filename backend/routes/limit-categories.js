const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const limitCtrl = require('../controllers/limitCategoryController');

router.use(authenticateToken);

router.post('/', limitCtrl.createLimit);
router.get('/', limitCtrl.getLimits);
router.get('/:id', limitCtrl.getLimitById);
router.put('/:id', limitCtrl.updateLimit);
router.delete('/:id', limitCtrl.deleteLimit);

module.exports = router;