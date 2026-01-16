import { Router } from 'express';
import { createRazorpayOrder, verifyPayment, handleWebhook } from '../controllers/payment.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.post('/create-order', authenticate, createRazorpayOrder);
router.post('/verify', authenticate, verifyPayment);
router.post('/webhook', handleWebhook); // Non-authenticated for Razorpay servers

export default router;
