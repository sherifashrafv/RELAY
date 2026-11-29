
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

export const createAssetService = async (
  organizationId: string,
  userId: string,
  input: CreateAssetInput,
) => {
  return createAsset(organizationId, userId, input);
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
  const asset = await updateAsset(organizationId, assetId, input);

  if (!asset) {
    throw new AppError('Asset not found', 404);
  }

  return asset;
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
