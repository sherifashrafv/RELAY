
import type { Request, Response, NextFunction } from 'express';
import type { AuthRequest } from '../../middleware/auth.middleware.js';
import { AppError } from '../../errors/app-error.js';

import {
  createCustomerService,
  getCustomersService,
  getCustomerByIdService,
  updateCustomerService,
  deleteCustomerService,
} from './customers.service.js';

import {
  createCustomerSchema,
  updateCustomerSchema,
  customerIdSchema,
} from './customers.validation.js';
import { customersQuerySchema } from './customers.query.validation.js';
export const createCustomerController = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.organizationId || !req.user?.id) {
      throw new AppError('Organization context is required', 403);
    }

    const input = createCustomerSchema.parse(req.body);

    const customer = await createCustomerService(
      req.organizationId,
      req.user.id,
      input,
    );

    res.status(201).json({
      success: true,
      message: 'Customer created successfully',
      data: customer,
    });
  } catch (error) {
    next(error);
  }
};


export const getCustomersController = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.organizationId) {
      throw new AppError('Organization context is required', 403);
    }

    // Validate and parse query parameters
    const query = customersQuerySchema.parse(req.query);

    // Fetch customers using filters and pagination
    const result = await getCustomersService(
      req.organizationId,
      query,
    );

    const totalPages = Math.ceil(
      result.total / query.limit,
    );

    res.status(200).json({
      success: true,
      data: result.data,
      meta: {
        page: query.page,
        limit: query.limit,
        total: result.total,
        totalPages,
        hasNextPage: query.page < totalPages,
        hasPreviousPage: query.page > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getCustomerByIdController = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.organizationId) {
      throw new AppError('Organization context is required', 403);
    }

    const { id } = customerIdSchema.parse(req.params);

    const customer = await getCustomerByIdService(
      req.organizationId,
      id,
    );

    res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCustomerController = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.organizationId) {
      throw new AppError('Organization context is required', 403);
    }

    const { id } = customerIdSchema.parse(req.params);
    const input = updateCustomerSchema.parse(req.body);

    const customer = await updateCustomerService(
      req.organizationId,
      id,
      input,
    );

    res.status(200).json({
      success: true,
      message: 'Customer updated successfully',
      data: customer,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCustomerController = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!req.organizationId) {
      throw new AppError('Organization context is required', 403);
    }

    const { id } = customerIdSchema.parse(req.params);

    await deleteCustomerService(req.organizationId, id);

    res.status(200).json({
      success: true,
      message: 'Customer deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
