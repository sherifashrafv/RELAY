
import { z } from 'zod';

export const customersQuerySchema = z.object({
  page: z.coerce
    .number()
    .int()
    .min(1)
    .default(1),

  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(10),

  search: z.string()
    .trim()
    .max(100)
    .optional(),

  type: z.enum([
    'individual',
    'company',
  ]).optional(),

  status: z.enum([
    'active',
    'inactive',
  ]).optional(),

  sortBy: z.enum([
    'name',
    'createdAt',
    'updatedAt',
  ]).default('createdAt'),

  sortOrder: z.enum([
    'asc',
    'desc',
  ]).default('desc'),
});

export type CustomersQuery = z.infer<
  typeof customersQuerySchema
>;
