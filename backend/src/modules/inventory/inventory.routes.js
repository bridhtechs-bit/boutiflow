import { Router } from 'express';
import * as inventoryController from './inventory.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import { requireShop } from '../../middlewares/requireShop.js';
import { validateRequest } from '../../middlewares/validateRequest.js';
import { adjustStockSchema } from './inventory.schema.js';
import * as receiptController from './receipt.controller.js';
import { createReceiptSchema, listReceiptsSchema } from './receipt.schema.js';

const router = Router();

router.use(authenticate, requireShop);

router.post('/receipts', validateRequest(createReceiptSchema), receiptController.createReceipt);
router.get('/receipts', validateRequest(listReceiptsSchema), receiptController.getReceipts);
router.get('/receipts/:id', receiptController.getReceiptById);
router.post('/adjust', validateRequest(adjustStockSchema), inventoryController.adjustStock);

export default router;
