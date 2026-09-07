import { Router } from 'express';
import * as inventoryController from './inventory.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import { requireShop } from '../../middlewares/requireShop.js';
import { validateRequest } from '../../middlewares/validateRequest.js';
import { adjustStockSchema } from './inventory.schema.js';

const router = Router();

router.use(authenticate, requireShop);

router.post('/adjust', validateRequest(adjustStockSchema), inventoryController.adjustStock);

export default router;
