import { Router } from 'express';
import { createOrder, markFailed, verifyPayment } from '../controllers/paymentController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);
router.post('/create-order', createOrder);
router.post('/verify', verifyPayment);
router.post('/failed', markFailed);

export default router;
