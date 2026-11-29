
import { AppError } from '../../errors/app-error.js';

import {
  createCustomer,
  findCustomers,
  findCustomerById,
  updateCustomer,
  softDeleteCustomer,
} from './customers.repository.js';

import type {
  CreateCustomerInput,
  UpdateCustomerInput,
} from './customers.validation.js';
import type { CustomersQuery } from './customers.query.validation.js';

export const createCustomerService = async (
  organizationId: string,
  userId: string,
  input: CreateCustomerInput,
) => {
  return createCustomer(organizationId, userId, input);
};

export const getCustomersService = async (
  organizationId: string,
  query: CustomersQuery,
) => {
  return await findCustomers(organizationId , query);
};

export const getCustomerByIdService = async (
  organizationId: string,
  customerId: string,
) => {
  const customer = await findCustomerById(organizationId, customerId);

  if (!customer) {
    throw new AppError('Customer not found', 404);
  }

  return customer;
};

export const updateCustomerService = async (
  organizationId: string,
  customerId: string,
  input: UpdateCustomerInput,
) => {
  const customer = await updateCustomer(
    organizationId,
    customerId,
    input,
  );

  if (!customer) {
    throw new AppError('Customer not found', 404);
  }

  return customer;
};

export const deleteCustomerService = async (
  organizationId: string,
  customerId: string,
) => {
  const deleted = await softDeleteCustomer(
    organizationId,
    customerId,
  );

  if (!deleted) {
    throw new AppError('Customer not found', 404);
  }
};
