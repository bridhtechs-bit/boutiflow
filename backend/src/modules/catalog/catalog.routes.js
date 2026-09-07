import { Router } from 'express';
import * as catalogController from './catalog.controller.js';

const router = Router();

router.get('/:slug', catalogController.getPublicCatalog);
router.get('/:slug/products/:productSlug', catalogController.getPublicProduct);

export default router;
