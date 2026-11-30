
import { AppError } from '../../errors/app-error.js';

import {
  createAsset,
  findAssets,
  findAssetById,
  updateAsset,
  softDeleteAsset,
} from './assets.repository.js';

import type {
  CreateAssetInput,
  UpdateAssetInput,
} from './assets.validation.js';

type DatabaseError = {
  code?: string;
  constraint?: string;
};

const isDatabaseError = (error: unknown): error is DatabaseError => {
  return typeof error === 'object' && error !== null;
};

const getAssetDatabaseError = (error: unknown): AppError | null => {
  if (!isDatabaseError(error)) {
    return null;
  }

  if (
    error.code === '23505' &&
    error.constraint === 'assets_organization_asset_code_idx'
  ) {
    return new AppError('Asset code already exists', 409);
  }

  if (error.code === '23503') {
    switch (error.constraint) {
      case 'fk_assets_customer':
        return new AppError('Customer not found', 404);

      case 'fk_assets_branch':
        return new AppError('Branch not found', 404);
    }
  }

  return null;
};

const handleAssetDatabaseError = (error: unknown): never => {
  const appError = getAssetDatabaseError(error);

  if (appError) {
    throw appError;
  }

  throw error;
};

export const createAssetService = async (
  organizationId: string,
  userId: string,
  input: CreateAssetInput,
) => {
  try {
    return await createAsset(organizationId, userId, input);
  } catch (error) {
    handleAssetDatabaseError(error);
  }
};

export const getAssetsService = async (organizationId: string) => {
  return findAssets(organizationId);
};

export const getAssetByIdService = async (
  organizationId: string,
  assetId: string,
) => {
  const asset = await findAssetById(organizationId, assetId);

  if (!asset) {
    throw new AppError('Asset not found', 404);
  }

  return asset;
};

export const updateAssetService = async (
  organizationId: string,
  assetId: string,
  input: UpdateAssetInput,
) => {
  try {
    const asset = await updateAsset(organizationId, assetId, input);

    if (!asset) {
      throw new AppError('Asset not found', 404);
    }

    return asset;
  } catch (error) {
    handleAssetDatabaseError(error);
  }
};

export const deleteAssetService = async (
  organizationId: string,
  assetId: string,
) => {
  const asset = await softDeleteAsset(organizationId, assetId);

  if (!asset) {
    throw new AppError('Asset not found', 404);
  }

  return asset;
};
