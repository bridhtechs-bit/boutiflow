import { Router } from 'express';
import * as categoryController from './category.controller.js';
import { authenticate } from '../../middlewares/authenticate.js';
import { requireShop } from '../../middlewares/requireShop.js';
import { validateRequest } from '../../middlewares/validateRequest.js';
import { createCategorySchema, updateCategorySchema } from './category.schema.js';

const router = Router();

// Toutes les routes catégories exigent l'authentification et une boutique active
router.use(authenticate, requireShop);

router.get('/', categoryController.getCategories);
router.post('/', validateRequest(createCategorySchema), categoryController.createCategory);
router.patch('/:id', validateRequest(updateCategorySchema), categoryController.updateCategory);
router.delete('/:id', categoryController.deleteCategory);

export default router;
