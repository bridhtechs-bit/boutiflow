import { Router } from 'express';
import * as customerController from './customer.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import { requireShop } from '../../middlewares/requireShop.js';
import { validateRequest } from '../../middlewares/validateRequest.js';
import { createCustomerSchema, recordPaymentSchema } from './customer.schema.js';

const router = Router();

router.use(authenticate, requireShop);

router.get('/', customerController.getCustomers);
router.post('/', validateRequest(createCustomerSchema), customerController.createCustomer);
router.get('/:id', customerController.getCustomerById);
router.post('/:id/payments', validateRequest(recordPaymentSchema), customerController.recordPayment);

export default router;
