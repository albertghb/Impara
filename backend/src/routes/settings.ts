import express, { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { body, validationResult } from 'express-validator';
import { asyncHandler } from '../middleware/errorHandler';
import { requireAdmin, AuthenticatedRequest } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// Get all settings
router.get('/', [
  requireAdmin
], asyncHandler(async (req: AuthenticatedRequest, res:Response) => {
  const settings = await prisma.settings.findMany({
    orderBy: { key: 'asc' }
  });

  const settingsObject = settings.reduce((acc, setting) => {
    let value:any = setting.value;
    
    // Parse JSON values
    if (setting.type === 'json') {
      try {
        value = JSON.parse(setting.value);
      } catch (e) {
        value = setting.value;
      }
    } else if (setting.type === 'boolean') {
      value = setting.value === 'true';
    } else if (setting.type === 'number') {
      value = parseFloat(setting.value);
    }
    
    acc[setting.key] = value;
    return acc;
  }, {} as any);

  res.json({
    success: true,
    data: { settings: settingsObject }
  });
}));

// Get single setting
router.get('/:key', [
  requireAdmin
], asyncHandler(async (req: AuthenticatedRequest, res:Response) => {
  const { key } = req.params;

  const setting = await prisma.settings.findUnique({
    where: { key }
  });

  if (!setting) {
    return res.status(404).json({
      success: false,
      message: 'Setting not found'
    });
  }

  let value:any = setting.value;
  
  // Parse value based on type
  if (setting.type === 'json') {
    try {
      value = JSON.parse(setting.value);
    } catch (e) {
      value = setting.value;
    }
  } else if (setting.type === 'boolean') {
    value = setting.value === 'true';
  } else if (setting.type === 'number') {
    value = parseFloat(setting.value);
  }

  res.json({
    success: true,
    data: {
      key: setting.key,
      value,
      type: setting.type
    }
  });
}));

// Update or create setting
router.put('/:key', [
  requireAdmin,
  body('value').exists(),
  body('type').optional().isIn(['string', 'number', 'boolean', 'json'])
], asyncHandler(async (req: AuthenticatedRequest, res:Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation errors',
      errors: errors.array()
    });
  }

  const { key } = req.params;
  const { value, type = 'string' } = req.body;

  let stringValue = value;

  // Convert value to string based on type
  if (type === 'json') {
    stringValue = typeof value === 'string' ? value : JSON.stringify(value);
  } else if (type === 'boolean') {
    stringValue = Boolean(value).toString();
  } else if (type === 'number') {
    stringValue = Number(value).toString();
  } else {
    stringValue = String(value);
  }

  const setting = await prisma.settings.upsert({
    where: { key },
    update: { value: stringValue, type },
    create: { key, value: stringValue, type }
  });

  res.json({
    success: true,
    message: 'Setting updated successfully',
    data: { setting }
  });
}));

// Delete setting
router.delete('/:key', [
  requireAdmin
], asyncHandler(async (req: AuthenticatedRequest, res:Response) => {
  const { key } = req.params;

  const setting = await prisma.settings.findUnique({
    where: { key }
  });

  if (!setting) {
    return res.status(404).json({
      success: false,
      message: 'Setting not found'
    });
  }

  await prisma.settings.delete({
    where: { key }
  });

  res.json({
    success: true,
    message: 'Setting deleted successfully'
  });
}));

// Bulk update settings
router.post('/bulk', [
  requireAdmin,
  body('settings').isObject()
], asyncHandler(async (req: AuthenticatedRequest, res:Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation errors',
      errors: errors.array()
    });
  }

  const { settings } = req.body;

  const updatePromises = Object.entries(settings).map(([key, config]: [string, any]) => {
    const { value, type = 'string' } = config;
    
    let stringValue = value;
    if (type === 'json') {
      stringValue = typeof value === 'string' ? value : JSON.stringify(value);
    } else if (type === 'boolean') {
      stringValue = Boolean(value).toString();
    } else if (type === 'number') {
      stringValue = Number(value).toString();
    } else {
      stringValue = String(value);
    }

    return prisma.settings.upsert({
      where: { key },
      update: { value: stringValue, type },
      create: { key, value: stringValue, type }
    });
  });

  await Promise.all(updatePromises);

  res.json({
    success: true,
    message: 'Settings updated successfully'
  });
}));

export default router;
