import { Router } from 'express';
import { getDashboardStats, getProductionQueue, updateOrderStatus, getPendingCustomizations, updateCustomizationStatus } from '../controllers/admin.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { Role } from '@prisma/client';

const router = Router();

// Protect all admin routes with RBAC
router.use(authenticate);
router.use(authorize([Role.ROOT_ADMIN, Role.SUB_ADMIN]));

router.get('/stats', getDashboardStats);
router.get('/production-queue', getProductionQueue);
router.patch('/orders/:id/status', updateOrderStatus);
router.get('/customizations/pending', getPendingCustomizations);
router.patch('/customizations/:id/status', updateCustomizationStatus);

export default router;
