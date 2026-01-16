import { Router } from 'express';
import { createOrder, getOrderById, getMyOrders, updateOrderStatus, validateCart } from '../controllers/order.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { Role } from '@prisma/client';

const router = Router();

router.post('/', createOrder); // Allows guest checkout (no authenticate)
router.get('/my-orders', authenticate, getMyOrders);
router.get('/:id', getOrderById);
router.post('/validate-cart', validateCart);
router.patch('/:id/status', authenticate, authorize([Role.ROOT_ADMIN, Role.SUB_ADMIN, Role.STAFF, Role.DELIVERY]), updateOrderStatus);

export default router;
