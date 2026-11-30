
import type { Response, NextFunction } from 'express';
import type { AuthRequest } from '../../middleware/auth.middleware.js';

import {
  createAssetSchema,
  updateAssetSchema,
  assetIdParamSchema,
} from './assets.validation.js';

import {
  createAssetService,
  getAssetsService,
  getAssetByIdService,
  updateAssetService,
  deleteAssetService,
} from './assets.service.js';

export const createAssetController = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const input = createAssetSchema.parse(req.body);

    const asset = await createAssetService(
      req.organizationId!,
      req.user!.id,
      input,
    );

    res.status(201).json({
      success: true,
      data: asset,
    });
  } catch (error) {
    next(error);
  }
};

export const getAssetsController = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const assets = await getAssetsService(req.organizationId!);

    res.status(200).json({
      success: true,
      data: assets,
    });
  } catch (error) {
    next(error);
  }
};

export const getAssetByIdController = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = assetIdParamSchema.parse(req.params);

    const asset = await getAssetByIdService(
      req.organizationId!,
      id,
    );

    res.status(200).json({
      success: true,
      data: asset,
    });
  } catch (error) {
    next(error);
  }
};

export const updateAssetController = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction,
  ) => {
    try {
      const { id } = assetIdParamSchema.parse(req.params);
  
      const input = updateAssetSchema.parse(req.body);
  
      const asset = await updateAssetService(
        req.organizationId!,
        id,
        input,
      );
  
      res.status(200).json({
        success: true,
        data: asset,
      });
    } catch (error) {
      next(error);
    }
  };
export const deleteAssetController = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = assetIdParamSchema.parse(req.params);

    const result = await deleteAssetService(
      req.organizationId!,
      id,
    );

    res.status(200).json({
      success: true,
      data: result,
      message: 'Asset deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
