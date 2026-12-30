import { Router } from 'express';
import { asyncHandler } from '@/middleware/asyncHandler';
import { authenticate } from '@/middleware/auth';
import { validate } from '@/middleware/validate';
import * as addressesController from './addresses.controller';
import { addressSchema, updateAddressSchema } from './addresses.validator';

const router = Router();

router.use(authenticate);
router.get('/', asyncHandler(addressesController.list));
router.post('/', validate({ body: addressSchema }), asyncHandler(addressesController.create));
router.patch('/:id', validate({ body: updateAddressSchema }), asyncHandler(addressesController.update));
router.delete('/:id', asyncHandler(addressesController.remove));

export default router;
