import { Router } from 'express';
import * as productController from './product.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import { requireShop } from '../../middlewares/requireShop.js';
import { validateRequest } from '../../middlewares/validateRequest.js';
import { createProductSchema, updateProductSchema } from './product.schema.js';

const router = Router();

// Authentification et boutique requises pour la gestion des produits
router.use(authenticate, requireShop);

router.get('/', productController.getProducts);
router.get('/low-stock', productController.getLowStock);
router.get('/:id', productController.getProductById);
router.post('/', validateRequest(createProductSchema), productController.createProduct);
router.patch('/:id', validateRequest(updateProductSchema), productController.updateProduct);
router.delete('/:id', productController.deleteProduct);

export default router;
