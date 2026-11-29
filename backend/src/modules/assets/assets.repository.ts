
import { pool } from '../../config/db.js';
import type {
  CreateAssetInput,
  UpdateAssetInput,
} from './assets.validation.js';

export const createAsset = async (
  organizationId: string,
  userId: string,
  input: CreateAssetInput,
) => {
  const result = await pool.query(
    `INSERT INTO assets (
      organization_id,
      customer_id,
      branch_id,
      name,
      asset_code,
      serial_number,
      category,
      manufacturer,
      model,
      installation_date,
      warranty_expiry,
      status,
      notes,
      created_by
    )
    VALUES (
      $1, $2, $3, $4, $5, $6, $7,
      $8, $9, $10, $11, $12, $13, $14
    )
    RETURNING *`,
    [
      organizationId,
      input.customerId,
      input.branchId ?? null,
      input.name,
      input.assetCode,
      input.serialNumber ?? null,
      input.category ?? null,
      input.manufacturer ?? null,
      input.model ?? null,
      input.installationDate ?? null,
      input.warrantyExpiry ?? null,
      input.status,
      input.notes ?? null,
      userId,
    ],
  );

  return result.rows[0];
};

export const findAssets = async (organizationId: string) => {
  const result = await pool.query(
    `SELECT *
     FROM assets
     WHERE organization_id = $1
       AND deleted_at IS NULL
     ORDER BY created_at DESC`,
    [organizationId],
  );

  return result.rows;
};

export const findAssetById = async (
  organizationId: string,
  assetId: string,
) => {
  const result = await pool.query(
    `SELECT *
     FROM assets
     WHERE id = $1
       AND organization_id = $2
       AND deleted_at IS NULL
     LIMIT 1`,
    [assetId, organizationId],
  );

  return result.rows[0] ?? null;
};

export const updateAsset = async (
  organizationId: string,
  assetId: string,
  input: UpdateAssetInput,
) => {
  const columnMap: Record<keyof UpdateAssetInput, string> = {
    branchId: 'branch_id',
    name: 'name',
    assetCode: 'asset_code',
    serialNumber: 'serial_number',
    category: 'category',
    manufacturer: 'manufacturer',
    model: 'model',
    installationDate: 'installation_date',
    warrantyExpiry: 'warranty_expiry',
    status: 'status',
    notes: 'notes',
  };

  const entries = Object.entries(input).filter(
    ([, value]) => value !== undefined,
  );

  if (entries.length === 0) {
    return findAssetById(organizationId, assetId);
  }

  const values: unknown[] = [assetId, organizationId];

  const setClauses = entries.map(([key, value]) => {
    const column = columnMap[key as keyof UpdateAssetInput];

    values.push(value);

    return `${column} = $${values.length}`;
  });

  setClauses.push('updated_at = NOW()');

  const result = await pool.query(
    `UPDATE assets
     SET ${setClauses.join(', ')}
     WHERE id = $1
       AND organization_id = $2
       AND deleted_at IS NULL
     RETURNING *`,
    values,
  );

  return result.rows[0] ?? null;
};

export const softDeleteAsset = async (
  organizationId: string,
  assetId: string,
) => {
  const result = await pool.query(
    `UPDATE assets
     SET deleted_at = NOW(),
         updated_at = NOW()
     WHERE id = $1
       AND organization_id = $2
       AND deleted_at IS NULL
     RETURNING id`,
    [assetId, organizationId],
  );

  return result.rows[0] ?? null;
};
