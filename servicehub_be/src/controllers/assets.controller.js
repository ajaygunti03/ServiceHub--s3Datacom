import * as Assets from '../services/assets.service.js'

// The only values the database CHECK constraints allow
const VALID_CATEGORIES = ['Laptop', 'Desktop', 'Monitor', 'Mobile', 'Printer', 'Other'];
const VALID_STATUSES = ['Available', 'Assigned', 'Maintenance', 'Decommissioned'];

// GET all assets
export const getAllAssets = async (req, res, next) => {
  try {
    const assets = await Assets.getAllAssets(req.query);
    res.status(200).json({
      success: true,
      count: assets.length,
      data: assets
    });
  } catch (error) {
    console.error(error);
    next(error);
  }
}

// GET asset by ID
export const getAssetById = async (req, res, next) => {
  try {
    const asset = await Assets.getAssetById(req.params.id);

    if (!asset) {
      return res.status(404).json({
        success: false,
        message: 'Asset not found'
      });
    }

    res.status(200).json({
      success: true,
      data: asset
    });
  } catch (error) {
    next(error);
  }
}

// CREATE asset (assignedTo is optional — an unassigned asset sends '')
export const createAsset = async (req, res, next) => {
  try {
    const { assetTag, name, category, manufacturer, assignedTo, department, purchaseDate, warrantyExpiry, status } = req.body ?? {};

    const requiredFields = [assetTag, name, category, manufacturer, department, purchaseDate, warrantyExpiry];

    if (
      requiredFields.some(value => typeof value !== 'string' || !value.trim()) ||
      !VALID_CATEGORIES.includes(category) ||
      (status !== undefined && !VALID_STATUSES.includes(status))
    ) {
      return res.status(400).json({
        success: false,
        message: 'Please provide assetTag, name, a valid category, manufacturer, department, purchaseDate and warrantyExpiry.'
      });
    }

    const asset = await Assets.createAsset({
      assetTag: assetTag.trim(),
      name: name.trim(),
      category,
      manufacturer: manufacturer.trim(),
      assignedTo: typeof assignedTo === 'string' ? assignedTo.trim() : '',
      department: department.trim(),
      purchaseDate,
      warrantyExpiry,
      status: status ?? 'Available'
    });

    return res.status(201).json({
      success: true,
      data: asset
    });
  } catch (error) {
    next(error);
  }
}

// UPDATE asset
export const updateAsset = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { assetTag, name, category, manufacturer, assignedTo, department, purchaseDate, warrantyExpiry, status } = req.body ?? {};

    if (
      (category !== undefined && !VALID_CATEGORIES.includes(category)) ||
      (status !== undefined && !VALID_STATUSES.includes(status))
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid category or status.'
      });
    }

    const updatedData = {
      assetTag: assetTag?.trim(),
      name: name?.trim(),
      category,
      manufacturer: manufacturer?.trim(),
      assignedTo: assignedTo?.trim(),
      department: department?.trim(),
      purchaseDate,
      warrantyExpiry,
      status
    };

    const asset = await Assets.updateAsset(id, updatedData);

    if (!asset) {
      return res.status(404).json({
        success: false,
        message: 'Asset not found'
      });
    }

    return res.status(200).json({
      success: true,
      data: asset
    });
  } catch (error) {
    next(error);
  }
}

// DELETE asset
export const deleteAsset = async (req, res, next) => {
  try {
    const deleted = await Assets.deleteAsset(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Asset not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Asset deleted successfully'
    });
  } catch (error) {
    next(error);
  }
}