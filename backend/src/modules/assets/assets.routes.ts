
import { Router } from 'express';

import { authenticate } from '../../middleware/auth.middleware.js';
import { authorizePermission } from '../../middleware/authorize-permission.middleware.js';

import {
  createAssetController,
  getAssetsController,
  getAssetByIdController,
  updateAssetController,
  deleteAssetController,
} from './assets.controller.js';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  authorizePermission('assets.create'),
  createAssetController,
);

router.get(
  '/',
  authorizePermission('assets.read'),
  getAssetsController,
);

router.get(
  '/:id',
  authorizePermission('assets.read'),
  getAssetByIdController,
);

router.patch(
  '/:id',
  authorizePermission('assets.update'),
  updateAssetController,
);

router.delete(
  '/:id',
  authorizePermission('assets.delete'),
  deleteAssetController,
);

export default router;
