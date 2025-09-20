import express from 'express';
import {Response} from 'express';
import { PrismaClient } from '@prisma/client';
import { query, validationResult } from 'express-validator';
import { asyncHandler } from '../middleware/errorHandler';
import { requireEditor, AuthenticatedRequest } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// Get dashboard statistics
router.get('/dashboard', [
  requireEditor
], asyncHandler(async (req: AuthenticatedRequest, res:Response) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  // Get basic counts
  const [
    totalArticles,
    publishedArticles,
    draftArticles,
    totalUsers,
    activeUsers,
    totalBreakingNews,
    activeBreakingNews
  ] = await Promise.all([
    prisma.article.count(),
    prisma.article.count({ where: { status: 'PUBLISHED' } }),
    prisma.article.count({ where: { status: 'DRAFT' } }),
    prisma.user.count(),
    prisma.user.count({ where: { isActive: true } }),
    prisma.breakingNews.count(),
    prisma.breakingNews.count({ where: { isActive: true } })
  ]);

  // Get articles created this month
  const articlesThisMonth = await prisma.article.count({
    where: {
      createdAt: { gte: startOfMonth }
    }
  });

  // Get most viewed articles
  const mostViewedArticles = await prisma.article.findMany({
    take: 5,
    orderBy: { views: 'desc' },
    select: {
      id: true,
      title: true,
      views: true,
      likes: true,
      createdAt: true,
      author: {
        select: {
          username: true,
          firstName: true,
          lastName: true
        }
      }
    }
  });

  // Get most liked articles
  const mostLikedArticles = await prisma.article.findMany({
    take: 5,
    orderBy: { likes: 'desc' },
    select: {
      id: true,
      title: true,
      views: true,
      likes: true,
      createdAt: true,
      author: {
        select: {
          username: true,
          firstName: true,
          lastName: true
        }
      }
    }
  });

  // Get recent articles
  const recentArticles = await prisma.article.findMany({
    take: 10,
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      title: true,
      status: true,
      views: true,
      likes: true,
      createdAt: true,
      author: {
        select: {
          username: true,
          firstName: true,
          lastName: true
        }
      }
    }
  });

  // Get articles by category
  const articlesByCategory = await prisma.article.groupBy({
    by: ['category'],
    _count: { category: true },
    where: { status: 'PUBLISHED' }
  });

  // Get articles by status
  const articlesByStatus = await prisma.article.groupBy({
    by: ['status'],
    _count: { status: true }
  });

  // Get top authors
  const topAuthors = await prisma.user.findMany({
    take: 5,
    select: {
      id: true,
      username: true,
      firstName: true,
      lastName: true,
      avatar: true,
      _count: {
        select: { articles: true }
      }
    },
    orderBy: {
      articles: { _count: 'desc' }
    }
  });

  res.json({
    success: true,
    data: {
      overview: {
        totalArticles,
        publishedArticles,
        draftArticles,
        totalUsers,
        activeUsers,
        totalBreakingNews,
        activeBreakingNews,
        articlesThisMonth
      },
      mostViewedArticles,
      mostLikedArticles,
      recentArticles,
      articlesByCategory: articlesByCategory.map(item => ({
        category: item.category,
        count: item._count.category
      })),
      articlesByStatus: articlesByStatus.map(item => ({
        status: item.status,
        count: item._count.status
      })),
      topAuthors: topAuthors.map(author => ({
        ...author,
        articleCount: author._count.articles
      }))
    }
  });
}));

// Get article analytics
router.get('/articles', [
  requireEditor,
  query('period').optional().isIn(['day', 'week', 'month', 'year']),
  query('category').optional().isString(),
  query('author').optional().isString()
], asyncHandler(async (req: AuthenticatedRequest, res:Response) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation errors',
      errors: errors.array()
    });
  }

  const period = req.query.period as string || 'month';
  const category = req.query.category as string;
  const authorId = req.query.author as string;

  // Calculate date range
  const now = new Date();
  let startDate: Date;

  switch (period) {
    case 'day':
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      break;
    case 'week':
      startDate = new Date(now.setDate(now.getDate() - 7));
      break;
    case 'year':
      startDate = new Date(now.getFullYear(), 0, 1);
      break;
    case 'month':
    default:
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
  }

  const where: any = {
    createdAt: { gte: startDate }
  };

  if (category) where.category = category;
  if (authorId) where.authorId = authorId;

  // Get articles with analytics
  const articles = await prisma.article.findMany({
    where,
    select: {
      id: true,
      title: true,
      category: true,
      status: true,
      views: true,
      likes: true,
      createdAt: true,
      publishedAt: true,
      author: {
        select: {
          id: true,
          username: true,
          firstName: true,
          lastName: true
        }
      },
      _count: {
        select: { comments: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });

  // Calculate totals
  const totalViews = articles.reduce((sum, article) => sum + article.views, 0);
  const totalLikes = articles.reduce((sum, article) => sum + article.likes, 0);
  const totalComments = articles.reduce((sum, article) => sum + article._count.comments, 0);

  res.json({
    success: true,
    data: {
      period,
      startDate,
      endDate: now,
      summary: {
        totalArticles: articles.length,
        totalViews,
        totalLikes,
        totalComments,
        averageViews: articles.length > 0 ? Math.round(totalViews / articles.length) : 0,
        averageLikes: articles.length > 0 ? Math.round(totalLikes / articles.length) : 0
      },
      articles: articles.map(article => ({
        ...article,
        commentCount: article._count.comments
      }))
    }
  });
}));

// Get user analytics
router.get('/users', [
  requireEditor,
  query('period').optional().isIn(['day', 'week', 'month', 'year'])
], asyncHandler(async (req: AuthenticatedRequest, res:Response) => {
  const period = req.query.period as string || 'month';

  const now = new Date();
  let startDate: Date;

  switch (period) {
    case 'day':
      startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      break;
    case 'week':
      startDate = new Date(now.setDate(now.getDate() - 7));
      break;
    case 'year':
      startDate = new Date(now.getFullYear(), 0, 1);
      break;
    case 'month':
    default:
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      break;
  }

  // Get user statistics
  const [
    totalUsers,
    activeUsers,
    newUsers,
    usersByRole
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { isActive: true } }),
    prisma.user.count({
      where: {
        createdAt: { gte: startDate }
      }
    }),
    prisma.user.groupBy({
      by: ['role'],
      _count: { role: true }
    })
  ]);

  // Get user activity (articles published)
  const userActivity = await prisma.user.findMany({
    select: {
      id: true,
      username: true,
      firstName: true,
      lastName: true,
      role: true,
      createdAt: true,
      _count: {
        select: {
          articles: {
            where: {
              createdAt: { gte: startDate }
            }
          }
        }
      }
    },
    orderBy: {
      articles: { _count: 'desc' }
    }
  });

  res.json({
    success: true,
    data: {
      period,
      startDate,
      endDate: now,
      summary: {
        totalUsers,
        activeUsers,
        newUsers,
        inactiveUsers: totalUsers - activeUsers
      },
      usersByRole: usersByRole.map(item => ({
        role: item.role,
        count: item._count.role
      })),
      userActivity: userActivity.map(user => ({
        ...user,
        articlesInPeriod: user._count.articles
      }))
    }
  });
}));

// Track custom event
router.post('/track', [
  requireEditor
], asyncHandler(async (req: AuthenticatedRequest, res:Response) => {
  const { event, data = {} } = req.body;

  if (!event) {
    return res.status(400).json({
      success: false,
      message: 'Event name is required'
    });
  }

  await prisma.analytics.create({
    data: {
      event,
      data: JSON.stringify(data),
      ip: req.ip,
      userAgent: req.get('User-Agent') || null
    }
  });

  res.json({
    success: true,
    message: 'Event tracked successfully'
  });
}));

export default router;
