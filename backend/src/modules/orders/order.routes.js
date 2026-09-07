import { Router } from 'express';
import * as orderController from './order.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import { requireShop } from '../../middlewares/requireShop.js';
import { validateRequest } from '../../middlewares/validateRequest.js';
import { createOrderSchema } from './order.schema.js';

const router = Router();

router.use(authenticate, requireShop);

router.post('/', validateRequest(createOrderSchema), orderController.createOrder);
router.get('/', orderController.getOrders);
router.get('/:id', orderController.getOrderById);

export default router;
