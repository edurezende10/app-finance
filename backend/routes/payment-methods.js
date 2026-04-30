const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const pmController = require('../controllers/paymentMethodController');

router.use(authenticateToken);

router.post('/', pmController.createPaymentMethod);
router.get('/', pmController.getPaymentMethods);
router.get('/:id', pmController.getPaymentMethodById);
router.put('/:id', pmController.updatePaymentMethod);
router.delete('/:id', pmController.deletePaymentMethod);

module.exports = router;