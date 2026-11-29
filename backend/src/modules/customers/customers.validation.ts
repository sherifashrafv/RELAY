
import { z } from 'zod';

const optionalString = (max: number) =>
  z.string().trim().max(max).optional().or(z.literal(''));

export const createCustomerSchema = z.object({
  name: z.string().trim().min(2).max(150),

  customerType: z.enum(['individual', 'company']).default('individual'),

  contactPerson: optionalString(150),

  email: z.string().trim().email().max(255).optional().or(z.literal('')),

  phone: optionalString(30),

  alternatePhone: optionalString(30),

  taxNumber: optionalString(50),    

  notes: z.string().trim().max(5000).optional(),
});

export const updateCustomerSchema = createCustomerSchema
  .omit({ customerType: true })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });

export const customerIdSchema = z.object({
  id: z.string().uuid(),
});

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
