import express, { Response } from 'express';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { body, query, validationResult } from 'express-validator';
import { asyncHandler } from '../middleware/errorHandler';
import { requireAdmin, requireEditor, AuthenticatedRequest } from '../middleware/auth';

const router = express.Router();
const prisma = new PrismaClient();

// Get all users (Admin/Editor only)
router.get('/', [
  requireEditor,
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('role').optional().isIn(['ADMIN', 'EDITOR', 'AUTHOR']),
  query('active').optional().isBoolean(),
  query('search').optional().isString()
], asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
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
  const role = req.query.role as string;
  const active = req.query.active;
  const search = req.query.search as string;

  const where: any = {};

  if (role) where.role = role;
  if (active !== undefined) where.isActive = active === 'true';
  if (search) {
    where.OR = [
      { email: { contains: search, mode: 'insensitive' } },
      { username: { contains: search, mode: 'insensitive' } },
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } }
    ];
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        avatar: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: { articles: true }
        }
      }
    }),
    prisma.user.count({ where })
  ]);

  const totalPages = Math.ceil(total / limit);

  res.json({
    success: true,
    data: {
      users,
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

// Get single user by ID
router.get('/:id', [
  requireEditor
], asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      username: true,
      firstName: true,
      lastName: true,
      avatar: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
      articles: {
        select: {
          id: true,
          title: true,
          status: true,
          views: true,
          likes: true,
          createdAt: true
        },
        orderBy: { createdAt: 'desc' },
        take: 10
      },
      _count: {
        select: { articles: true }
      }
    }
  });

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  res.json({
    success: true,
    data: { user }
  });
}));

// Create new user (Admin only)
router.post('/', [
  requireAdmin,
  body('email').isEmail().normalizeEmail(),
  body('username').isLength({ min: 3 }).trim(),
  body('password').isLength({ min: 6 }),
  body('firstName').optional().trim(),
  body('lastName').optional().trim(),
  body('role').isIn(['ADMIN', 'EDITOR', 'AUTHOR']),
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
    email,
    username,
    password,
    firstName,
    lastName,
    role,
    isActive = true
  } = req.body;

  // Check if user already exists
  const existingUser = await prisma.user.findFirst({
    where: {
      OR: [
        { email },
        { username }
      ]
    }
  });

  if (existingUser) {
    return res.status(400).json({
      success: false,
      message: 'User with this email or username already exists'
    });
  }

  // Hash password
  const saltRounds = 12;
  const hashedPassword = await bcrypt.hash(password, saltRounds);

  const user = await prisma.user.create({
    data: {
      email,
      username,
      password: hashedPassword,
      firstName,
      lastName,
      role,
      isActive
    },
    select: {
      id: true,
      email: true,
      username: true,
      firstName: true,
      lastName: true,
      avatar: true,
      role: true,
      isActive: true,
      createdAt: true
    }
  });

  res.status(201).json({
    success: true,
    message: 'User created successfully',
    data: { user }
  });
}));

// Update user (Admin only, or user updating themselves)
router.put('/:id', [
  requireEditor,
  body('email').optional().isEmail().normalizeEmail(),
  body('username').optional().isLength({ min: 3 }).trim(),
  body('firstName').optional().trim(),
  body('lastName').optional().trim(),
  body('role').optional().isIn(['ADMIN', 'EDITOR', 'AUTHOR']),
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
  const updateData = { ...req.body };

  // Check if user exists
  const existingUser = await prisma.user.findUnique({
    where: { id }
  });

  if (!existingUser) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  // Check permissions
  const isUpdatingSelf = req.user!.id === id;
  const isAdmin = req.user!.role === 'ADMIN';

  if (!isAdmin && !isUpdatingSelf) {
    return res.status(403).json({
      success: false,
      message: 'Not authorized to update this user'
    });
  }

  // Non-admin users can't change role or active status
  if (!isAdmin) {
    delete updateData.role;
    delete updateData.isActive;
  }

  // Check for duplicate email/username
  if (updateData.email || updateData.username) {
    const duplicateUser = await prisma.user.findFirst({
      where: {
        AND: [
          { id: { not: id } },
          {
            OR: [
              updateData.email ? { email: updateData.email } : {},
              updateData.username ? { username: updateData.username } : {}
            ].filter(condition => Object.keys(condition).length > 0)
          }
        ]
      }
    });

    if (duplicateUser) {
      return res.status(400).json({
        success: false,
        message: 'User with this email or username already exists'
      });
    }
  }

  const user = await prisma.user.update({
    where: { id },
    data: updateData,
    select: {
      id: true,
      email: true,
      username: true,
      firstName: true,
      lastName: true,
      avatar: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true
    }
  });

  res.json({
    success: true,
    message: 'User updated successfully',
    data: { user }
  });
}));

// Delete user (Admin only)
router.delete('/:id', [
  requireAdmin
], asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;

  // Can't delete yourself
  if (req.user!.id === id) {
    return res.status(400).json({
      success: false,
      message: 'Cannot delete your own account'
    });
  }

  const user = await prisma.user.findUnique({
    where: { id }
  });

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  await prisma.user.delete({
    where: { id }
  });

  res.json({
    success: true,
    message: 'User deleted successfully'
  });
}));

// Toggle user active status (Admin only)
router.patch('/:id/toggle-active', [
  requireAdmin
], asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;

  // Can't deactivate yourself
  if (req.user!.id === id) {
    return res.status(400).json({
      success: false,
      message: 'Cannot change your own active status'
    });
  }

  const user = await prisma.user.findUnique({
    where: { id }
  });

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  const updatedUser = await prisma.user.update({
    where: { id },
    data: { isActive: !user.isActive },
    select: {
      id: true,
      email: true,
      username: true,
      firstName: true,
      lastName: true,
      avatar: true,
      role: true,
      isActive: true,
      createdAt: true,
      updatedAt: true
    }
  });

  // Invalidate all sessions for deactivated user
  if (!updatedUser.isActive) {
    await prisma.session.deleteMany({
      where: { userId: id }
    });
  }

  res.json({
    success: true,
    message: `User ${updatedUser.isActive ? 'activated' : 'deactivated'} successfully`,
    data: { user: updatedUser }
  });
}));

// Reset user password (Admin only)
router.patch('/:id/reset-password', [
  requireAdmin,
  body('newPassword').isLength({ min: 6 })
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
  const { newPassword } = req.body;

  const user = await prisma.user.findUnique({
    where: { id }
  });

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'User not found'
    });
  }

  // Hash new password
  const saltRounds = 12;
  const hashedPassword = await bcrypt.hash(newPassword, saltRounds);

  await prisma.user.update({
    where: { id },
    data: { password: hashedPassword }
  });

  // Invalidate all sessions for the user
  await prisma.session.deleteMany({
    where: { userId: id }
  });

  res.json({
    success: true,
    message: 'Password reset successfully'
  });
}));

export default router;
