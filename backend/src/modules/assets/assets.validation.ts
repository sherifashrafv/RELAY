
import { z } from 'zod';

const assetStatusSchema = z.enum([
  'active',
  'inactive',
  'under_maintenance',
  'retired',
]);

const optionalDateSchema = z
  .string()
  .date()
  .nullable()
  .optional();

const createAssetSchema = z.object({
  customerId: z.string().uuid(),

  branchId: z.string().uuid().nullable().optional(),

  name: z.string().trim().min(2).max(150),

  assetCode: z.string().trim().min(1).max(100),

  serialNumber: z.string().trim().max(150).nullable().optional(),

  category: z.string().trim().max(100).nullable().optional(),

  manufacturer: z.string().trim().max(150).nullable().optional(),

  model: z.string().trim().max(150).nullable().optional(),

  installationDate: optionalDateSchema,

  warrantyExpiry: optionalDateSchema,

  status: assetStatusSchema.default('active'),

  notes: z.string().trim().nullable().optional(),
});


const updateAssetSchema = createAssetSchema
  .omit({
    customerId: true,
    status: true,
  })
  .extend({
    status: assetStatusSchema.optional(),
  })
  .partial()
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: 'At least one field is required for update',
    },
  );

  
const assetIdParamSchema = z.object({
  id: z.string().uuid(),
});

export {
  createAssetSchema,
  updateAssetSchema,
  assetIdParamSchema,
  assetStatusSchema,
};

export type CreateAssetInput = z.infer<typeof createAssetSchema>;
export type UpdateAssetInput = z.infer<typeof updateAssetSchema>;
