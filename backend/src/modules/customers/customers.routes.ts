
import { Router } from 'express';

import { authenticate } from '../../middleware/auth.middleware.js';
import { authorizePermission } from '../../middleware/authorize-permission.middleware.js';

import {
  createCustomerController,
  getCustomersController,
  getCustomerByIdController,
  updateCustomerController,
  deleteCustomerController,
} from './customers.controller.js';

const router = Router();

// Authenticate every customer request once
router.use(authenticate);

router.post(
  '/',
  authorizePermission('customers.create'),
  createCustomerController,
);

router.get(
  '/',
  authorizePermission('customers.read'),
  getCustomersController,
);

router.get(
  '/:id',
  authorizePermission('customers.read'),
  getCustomerByIdController,
);

router.patch(
  '/:id',
  authorizePermission('customers.update'),
  updateCustomerController,
);

router.delete(
  '/:id',
  authorizePermission('customers.delete'),
  deleteCustomerController,
);

export default router;
