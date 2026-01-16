import { Router } from 'express';
import { getMyAddresses, createAddress, updateAddress, deleteAddress } from '../controllers/address.controller.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);

router.get('/', getMyAddresses);
router.post('/', createAddress);
router.put('/:id', updateAddress);
router.delete('/:id', deleteAddress);

export default router;
