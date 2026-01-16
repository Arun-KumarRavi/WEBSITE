import { Router } from 'express';
import { getAllCategories, createCategory, updateCategory, deleteCategory } from '../controllers/category.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { Role } from '@prisma/client';

const router = Router();

router.get('/', getAllCategories);
router.post('/', authenticate, authorize([Role.ROOT_ADMIN, Role.SUB_ADMIN]), createCategory);
router.put('/:id', authenticate, authorize([Role.ROOT_ADMIN, Role.SUB_ADMIN]), updateCategory);
router.delete('/:id', authenticate, authorize([Role.ROOT_ADMIN, Role.SUB_ADMIN]), deleteCategory);

export default router;
