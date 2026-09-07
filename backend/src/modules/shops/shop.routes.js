import { Router } from 'express';
import * as shopController from './shop.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import { validateRequest } from '../../middlewares/validateRequest.js';
import { createShopSchema, updateShopSchema } from './shop.schema.js';

const router = Router();

// Routes commerçant authentifié
router.post('/', authenticate, validateRequest(createShopSchema), shopController.createShop);
router.get('/me', authenticate, shopController.getMyShop);
router.patch('/me', authenticate, validateRequest(updateShopSchema), shopController.updateMyShop);

export default router;
