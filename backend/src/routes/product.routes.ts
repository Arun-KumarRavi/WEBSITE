import { Router } from 'express';
import { getAllProducts, getProjectById, createProduct, updateProduct, deleteProduct } from '../controllers/product.controller.js';
import { getProductReviews, createReview } from '../controllers/review.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { Role } from '@prisma/client';

const router = Router();

router.get('/', getAllProducts);
router.get('/:id', getProjectById);
router.post('/', authenticate, authorize([Role.ROOT_ADMIN, Role.SUB_ADMIN]), createProduct);
router.put('/:id', authenticate, authorize([Role.ROOT_ADMIN, Role.SUB_ADMIN]), updateProduct);
router.delete('/:id', authenticate, authorize([Role.ROOT_ADMIN, Role.SUB_ADMIN]), deleteProduct);

// Reviews
router.get('/:id/reviews', getProductReviews);
router.post('/:id/reviews', authenticate, createReview);

export default router;
