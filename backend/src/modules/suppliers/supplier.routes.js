import { Router } from 'express';
import * as supplierController from './supplier.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import { requireShop } from '../../middlewares/requireShop.js';
import { validateRequest } from '../../middlewares/validateRequest.js';
import {
  createSupplierSchema,
  updateSupplierSchema,
  restockSchema
} from './supplier.schema.js';

const router = Router();

router.use(authenticate, requireShop);

router.get('/', supplierController.getSuppliers);
router.post('/', validateRequest(createSupplierSchema), supplierController.createSupplier);
router.get('/:id', supplierController.getSupplierById);
router.put('/:id', validateRequest(updateSupplierSchema), supplierController.updateSupplier);
router.delete('/:id', supplierController.deleteSupplier);
router.post('/:id/restock', validateRequest(restockSchema), supplierController.restockProduct);

export default router;
