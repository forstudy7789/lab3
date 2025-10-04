const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const authMiddleware = require('../middleware/auth');

router.get('/', authMiddleware, cartController.getCart);
router.post('/add', authMiddleware, cartController.addToCart);
router.delete('/remove/:serviceId', authMiddleware, cartController.removeFromCart);
router.put('/update/:serviceId', authMiddleware, cartController.updateCartItem);
router.delete('/clear', authMiddleware, cartController.clearCart);

module.exports = router;