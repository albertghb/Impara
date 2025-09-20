import express, { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { body, query, validationResult } from 'express-validator';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticateToken, requireEditor, AuthenticatedRequest } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// Get all breaking news (public endpoint)
router.get('/', [
  query('limit').optional().isInt({ min: 1, max: 50 }),
  query('active').optional().isBoolean()
], asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation errors',
      errors: errors.array()
    });
  }

  const limit = parseInt(req.query.limit as string) || 10;
  const active = req.query.active !== 'false'; // Default to true

  const where: any = {};
  if (active) where.isActive = true;

  const breakingNews = await prisma.breakingNews.findMany({
    where,
    take: limit,
    orderBy: [
      { priority: 'asc' }, // URGENT first, then IMPORTANT, then NORMAL
      { createdAt: 'desc' }
    ]
  });

  res.json({
    success: true,
    data: { breakingNews }
  });
}));

// Get single breaking news by ID
router.get('/:id', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const breakingNews = await prisma.breakingNews.findUnique({
    where: { id }
  });

  if (!breakingNews) {
    return res.status(404).json({
      success: false,
      message: 'Breaking news not found'
    });
  }

  // Increment view count
  await prisma.breakingNews.update({
    where: { id },
    data: { views: { increment: 1 } }
  });

  res.json({
    success: true,
    data: { breakingNews }
  });
}));

// Create new breaking news
router.post('/', [
  authenticateToken,
  requireEditor,
  body('title').notEmpty().trim().isLength({ min: 10, max: 200 }),
  body('content').notEmpty().trim().isLength({ min: 20, max: 1000 }),
  body('category').isIn(['POLITICS', 'ECONOMY', 'HEALTH', 'TECHNOLOGY', 'SPORTS', 'ENTERTAINMENT', 'EDUCATION', 'CULTURE', 'INTERNATIONAL', 'LOCAL']),
  body('priority').optional().isIn(['URGENT', 'IMPORTANT', 'NORMAL']),
  body('image').optional().isURL(),
  body('trending').optional().isBoolean(),
  body('isActive').optional().isBoolean()
], asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation errors',
      errors: errors.array()
    });
  }

  const {
    title,
    content,
    category,
    priority = 'IMPORTANT',
    image,
    trending = false,
    isActive = true
  } = req.body;

  const breakingNews = await prisma.breakingNews.create({
    data: {
      title,
      content,
      category,
      priority,
      image,
      trending,
      isActive
    }
  });

  res.status(201).json({
    success: true,
    message: 'Breaking news created successfully',
    data: { breakingNews }
  });
}));

// Update breaking news
router.put('/:id', [
  authenticateToken,
  requireEditor,
  body('title').optional().trim().isLength({ min: 10, max: 200 }),
  body('content').optional().trim().isLength({ min: 20, max: 1000 }),
  body('category').optional().isIn(['POLITICS', 'ECONOMY', 'HEALTH', 'TECHNOLOGY', 'SPORTS', 'ENTERTAINMENT', 'EDUCATION', 'CULTURE', 'INTERNATIONAL', 'LOCAL']),
  body('priority').optional().isIn(['URGENT', 'IMPORTANT', 'NORMAL']),
  body('image').optional().isURL(),
  body('trending').optional().isBoolean(),
  body('isActive').optional().isBoolean()
], asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation errors',
      errors: errors.array()
    });
  }

  const { id } = req.params;

  const existingNews = await prisma.breakingNews.findUnique({
    where: { id }
  });

  if (!existingNews) {
    return res.status(404).json({
      success: false,
      message: 'Breaking news not found'
    });
  }

  const breakingNews = await prisma.breakingNews.update({
    where: { id },
    data: req.body
  });

  res.json({
    success: true,
    message: 'Breaking news updated successfully',
    data: { breakingNews }
  });
}));

// Delete breaking news
router.delete('/:id', [
  authenticateToken,
  requireEditor
], asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;

  const breakingNews = await prisma.breakingNews.findUnique({
    where: { id }
  });

  if (!breakingNews) {
    return res.status(404).json({
      success: false,
      message: 'Breaking news not found'
    });
  }

  await prisma.breakingNews.delete({
    where: { id }
  });

  res.json({
    success: true,
    message: 'Breaking news deleted successfully'
  });
}));

// Toggle active status
router.patch('/:id/toggle-active', [
  authenticateToken,
  requireEditor
], asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;

  const breakingNews = await prisma.breakingNews.findUnique({
    where: { id }
  });

  if (!breakingNews) {
    return res.status(404).json({
      success: false,
      message: 'Breaking news not found'
    });
  }

  const updatedNews = await prisma.breakingNews.update({
    where: { id },
    data: { isActive: !breakingNews.isActive }
  });

  res.json({
    success: true,
    message: `Breaking news ${updatedNews.isActive ? 'activated' : 'deactivated'} successfully`,
    data: { breakingNews: updatedNews }
  });
}));

// Toggle trending status
router.patch('/:id/toggle-trending', [
  authenticateToken,
  requireEditor
], asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;

  const breakingNews = await prisma.breakingNews.findUnique({
    where: { id }
  });

  if (!breakingNews) {
    return res.status(404).json({
      success: false,
      message: 'Breaking news not found'
    });
  }

  const updatedNews = await prisma.breakingNews.update({
    where: { id },
    data: { trending: !breakingNews.trending }
  });

  res.json({
    success: true,
    message: `Breaking news ${updatedNews.trending ? 'marked as trending' : 'unmarked as trending'} successfully`,
    data: { breakingNews: updatedNews }
  });
}));

export default router;
