import express, { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { body, query, validationResult } from 'express-validator';
import { asyncHandler } from '../middleware/errorHandler';
import { authenticateToken, requireAuthor, AuthenticatedRequest } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// Get all articles (public endpoint with filters)
router.get('/', [
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('category').optional().isIn(['POLITICS', 'ECONOMY', 'HEALTH', 'TECHNOLOGY', 'SPORTS', 'ENTERTAINMENT', 'EDUCATION', 'CULTURE', 'INTERNATIONAL', 'LOCAL']),
  query('status').optional().isIn(['DRAFT', 'PUBLISHED', 'ARCHIVED']),
  query('featured').optional().isBoolean(),
  query('search').optional().isString()
], asyncHandler(async (req: Request, res: Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation errors',
      errors: errors.array()
    });
  }

  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 10;
  const skip = (page - 1) * limit;
  const category = req.query.category as string;
  const status = req.query.status as string || 'PUBLISHED';
  const featured = req.query.featured === 'true';
  const search = req.query.search as string;

  const where: any = { status };

  if (category) where.category = category;
  if (req.query.featured !== undefined) where.featured = featured;
  if (search) {
    where.OR = [
      { title: { contains: search, mode: 'insensitive' } },
      { content: { contains: search, mode: 'insensitive' } },
      { excerpt: { contains: search, mode: 'insensitive' } }
    ];
  }

  const [articles, total] = await Promise.all([
    prisma.article.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            firstName: true,
            lastName: true,
            avatar: true
          }
        },
        _count: {
          select: { comments: true }
        }
      }
    }),
    prisma.article.count({ where })
  ]);

  const totalPages = Math.ceil(total / limit);

  res.json({
    success: true,
    data: {
      articles,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: total,
        itemsPerPage: limit,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    }
  });
}));

// Get single article by ID or slug
router.get('/:identifier', asyncHandler(async (req: Request, res: Response) => {
  const { identifier } = req.params;
  
  const article = await prisma.article.findFirst({
    where: {
      OR: [
        { id: identifier },
        { slug: identifier }
      ]
    },
    include: {
      author: {
        select: {
          id: true,
          username: true,
          firstName: true,
          lastName: true,
          avatar: true
        }
      },
      comments: {
        where: { isApproved: true },
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  if (!article) {
    return res.status(404).json({
      success: false,
      message: 'Article not found'
    });
  }

  // Increment view count
  await prisma.article.update({
    where: { id: article.id },
    data: { views: { increment: 1 } }
  });

  res.json({
    success: true,
    data: { article }
  });
}));

// Create new article
router.post('/', [
  authenticateToken,
  requireAuthor,
  body('title').notEmpty().trim().isLength({ min: 5, max: 200 }),
  body('content').notEmpty().trim().isLength({ min: 50 }),
  body('excerpt').optional().trim().isLength({ max: 500 }),
  body('category').isIn(['POLITICS', 'ECONOMY', 'HEALTH', 'TECHNOLOGY', 'SPORTS', 'ENTERTAINMENT', 'EDUCATION', 'CULTURE', 'INTERNATIONAL', 'LOCAL']),
  body('tags').optional().isArray(),
  body('coverImage').optional().isURL(),
  body('images').optional().isArray(),
  body('status').optional().isIn(['DRAFT', 'PUBLISHED']),
  body('featured').optional().isBoolean(),
  body('priority').optional().isIn(['URGENT', 'IMPORTANT', 'NORMAL'])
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
    excerpt,
    category,
    tags = [],
    coverImage,
    images = [],
    status = 'DRAFT',
    featured = false,
    priority = 'NORMAL'
  } = req.body;

  // Generate slug from title
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

  // Check if slug already exists
  const existingArticle = await prisma.article.findUnique({
    where: { slug }
  });

  if (existingArticle) {
    return res.status(400).json({
      success: false,
      message: 'Article with similar title already exists'
    });
  }

  const article = await prisma.article.create({
    data: {
      title,
      slug,
      content,
      excerpt,
      category,
      tags,
      coverImage,
      images,
      status,
      featured,
      priority,
      authorId: req.user!.id,
      publishedAt: status === 'PUBLISHED' ? new Date() : null
    },
    include: {
      author: {
        select: {
          id: true,
          username: true,
          firstName: true,
          lastName: true,
          avatar: true
        }
      }
    }
  });

  res.status(201).json({
    success: true,
    message: 'Article created successfully',
    data: { article }
  });
}));

// Update article
router.put('/:id', [
  authenticateToken,
  requireAuthor,
  body('title').optional().trim().isLength({ min: 5, max: 200 }),
  body('content').optional().trim().isLength({ min: 50 }),
  body('excerpt').optional().trim().isLength({ max: 500 }),
  body('category').optional().isIn(['POLITICS', 'ECONOMY', 'HEALTH', 'TECHNOLOGY', 'SPORTS', 'ENTERTAINMENT', 'EDUCATION', 'CULTURE', 'INTERNATIONAL', 'LOCAL']),
  body('tags').optional().isArray(),
  body('coverImage').optional().isURL(),
  body('images').optional().isArray(),
  body('status').optional().isIn(['DRAFT', 'PUBLISHED', 'ARCHIVED']),
  body('featured').optional().isBoolean(),
  body('priority').optional().isIn(['URGENT', 'IMPORTANT', 'NORMAL'])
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
  const updateData = { ...req.body };

  // Check if article exists
  const existingArticle = await prisma.article.findUnique({
    where: { id }
  });

  if (!existingArticle) {
    return res.status(404).json({
      success: false,
      message: 'Article not found'
    });
  }

  // Check if user owns the article or is admin/editor
  if (existingArticle.authorId !== req.user!.id && !['ADMIN', 'EDITOR'].includes(req.user!.role)) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to update this article'
    });
  }

  // Update slug if title changed
  if (updateData.title && updateData.title !== existingArticle.title) {
    const newSlug = updateData.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    
    const slugExists = await prisma.article.findFirst({
      where: { slug: newSlug, id: { not: id } }
    });

    if (slugExists) {
      return res.status(400).json({
        success: false,
        message: 'Article with similar title already exists'
      });
    }

    updateData.slug = newSlug;
  }

  // Set publishedAt if status changed to PUBLISHED
  if (updateData.status === 'PUBLISHED' && existingArticle.status !== 'PUBLISHED') {
    updateData.publishedAt = new Date();
  }

  const article = await prisma.article.update({
    where: { id },
    data: updateData,
    include: {
      author: {
        select: {
          id: true,
          username: true,
          firstName: true,
          lastName: true,
          avatar: true
        }
      }
    }
  });

  res.json({
    success: true,
    message: 'Article updated successfully',
    data: { article }
  });
}));

// Delete article
router.delete('/:id', [
  authenticateToken,
  requireAuthor
], asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;

  const article = await prisma.article.findUnique({
    where: { id }
  });

  if (!article) {
    return res.status(404).json({
      success: false,
      message: 'Article not found'
    });
  }

  // Check if user owns the article or is admin/editor
  if (article.authorId !== req.user!.id && !['ADMIN', 'EDITOR'].includes(req.user!.role)) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to delete this article'
    });
  }

  await prisma.article.delete({
    where: { id }
  });

  res.json({
    success: true,
    message: 'Article deleted successfully'
  });
}));

// Like article
router.post('/:id/like', asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const article = await prisma.article.findUnique({
    where: { id }
  });

  if (!article) {
    return res.status(404).json({
      success: false,
      message: 'Article not found'
    });
  }

  const updatedArticle = await prisma.article.update({
    where: { id },
    data: { likes: { increment: 1 } }
  });

  res.json({
    success: true,
    message: 'Article liked successfully',
    data: { likes: updatedArticle.likes }
  });
}));

export default router;
