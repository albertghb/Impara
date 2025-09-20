import express, { Response } from 'express';
import multer from 'multer';
import sharp from 'sharp';
import path from 'path';
import fs from 'fs/promises';
import { v4 as uuidv4 } from 'uuid';
import { asyncHandler } from '../middleware/errorHandler';
import { requireAuthor, AuthenticatedRequest } from '../middleware/auth';

const router = express.Router();

// Ensure upload directories exist
const ensureUploadDirs = async () => {
  const dirs = [
    path.join(__dirname, '../../uploads'),
    path.join(__dirname, '../../uploads/articles'),
    path.join(__dirname, '../../uploads/avatars'),
    path.join(__dirname, '../../uploads/breaking-news'),
    path.join(__dirname, '../../uploads/temp')
  ];

  for (const dir of dirs) {
    try {
      await fs.access(dir);
    } catch {
      await fs.mkdir(dir, { recursive: true });
    }
  }
};

// Initialize upload directories
ensureUploadDirs();

// Multer configuration
const storage = multer.memoryStorage();

const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  // Check file type
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
    files: 10 // Maximum 10 files
  }
});

// Helper function to process and save image
const processAndSaveImage = async (
  buffer: Buffer,
  filename: string,
  directory: string,
  options: {
    width?: number;
    height?: number;
    quality?: number;
  } = {}
) => {
  const { width, height, quality = 85 } = options;
  
  let sharpInstance = sharp(buffer);
  
  if (width || height) {
    sharpInstance = sharpInstance.resize(width, height, {
      fit: 'cover',
      position: 'center'
    });
  }
  
  const processedBuffer = await sharpInstance
    .jpeg({ quality })
    .toBuffer();
  
  const filepath = path.join(__dirname, `../../uploads/${directory}`, filename);
  await fs.writeFile(filepath, processedBuffer);
  
  return `/uploads/${directory}/${filename}`;
};

// Upload single image
router.post('/image', [
  requireAuthor,
  upload.single('image')
], asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'No image file provided'
    });
  }

  const { type = 'article' } = req.body;
  const allowedTypes = ['article', 'avatar', 'breaking-news'];
  
  if (!allowedTypes.includes(type)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid upload type'
    });
  }

  const fileExtension = path.extname(req.file.originalname) || '.jpg';
  const filename = `${uuidv4()}${fileExtension}`;
  
  let processOptions = {};
  
  switch (type) {
    case 'avatar':
      processOptions = { width: 200, height: 200, quality: 90 };
      break;
    case 'breaking-news':
      processOptions = { width: 800, height: 600, quality: 85 };
      break;
    case 'article':
    default:
      processOptions = { width: 1200, height: 800, quality: 85 };
      break;
  }

  const directory = type === 'article' ? 'articles' : 
                   type === 'avatar' ? 'avatars' : 'breaking-news';

  const imageUrl = await processAndSaveImage(
    req.file.buffer,
    filename,
    directory,
    processOptions
  );

  res.json({
    success: true,
    message: 'Image uploaded successfully',
    data: {
      url: imageUrl,
      filename,
      originalName: req.file.originalname,
      size: req.file.size,
      type
    }
  });
}));

// Upload multiple images
router.post('/images', [
  requireAuthor,
  upload.array('images', 10)
], asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const files = req.files as Express.Multer.File[];
  
  if (!files || files.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'No image files provided'
    });
  }

  const { type = 'article' } = req.body;
  const allowedTypes = ['article', 'breaking-news'];
  
  if (!allowedTypes.includes(type)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid upload type'
    });
  }

  const processOptions = type === 'breaking-news' 
    ? { width: 800, height: 600, quality: 85 }
    : { width: 1200, height: 800, quality: 85 };

  const directory = type === 'breaking-news' ? 'breaking-news' : 'articles';
  
  const uploadPromises = files.map(async (file) => {
    const fileExtension = path.extname(file.originalname) || '.jpg';
    const filename = `${uuidv4()}${fileExtension}`;
    
    const imageUrl = await processAndSaveImage(
      file.buffer,
      filename,
      directory,
      processOptions
    );

    return {
      url: imageUrl,
      filename,
      originalName: file.originalname,
      size: file.size
    };
  });

  const uploadedImages = await Promise.all(uploadPromises);

  res.json({
    success: true,
    message: `${uploadedImages.length} images uploaded successfully`,
    data: {
      images: uploadedImages,
      type
    }
  });
}));

// Delete image
router.delete('/image', [
  requireAuthor
], asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { url } = req.body;
  
  if (!url) {
    return res.status(400).json({
      success: false,
      message: 'Image URL is required'
    });
  }

  // Extract filename from URL
  const urlParts = url.split('/');
  const filename = urlParts[urlParts.length - 1];
  const directory = urlParts[urlParts.length - 2];
  
  const allowedDirectories = ['articles', 'avatars', 'breaking-news'];
  if (!allowedDirectories.includes(directory)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid image URL'
    });
  }

  const filepath = path.join(__dirname, `../../uploads/${directory}`, filename);
  
  try {
    await fs.access(filepath);
    await fs.unlink(filepath);
    
    res.json({
      success: true,
      message: 'Image deleted successfully'
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: 'Image not found'
    });
  }
}));

// Get image info
router.get('/image/info', [
  requireAuthor
], asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { url } = req.query;
  
  if (!url) {
    return res.status(400).json({
      success: false,
      message: 'Image URL is required'
    });
  }

  const urlParts = (url as string).split('/');
  const filename = urlParts[urlParts.length - 1];
  const directory = urlParts[urlParts.length - 2];
  
  const filepath = path.join(__dirname, `../../uploads/${directory}`, filename);
  
  try {
    const stats = await fs.stat(filepath);
    const metadata = await sharp(filepath).metadata();
    
    res.json({
      success: true,
      data: {
        filename,
        directory,
        size: stats.size,
        width: metadata.width,
        height: metadata.height,
        format: metadata.format,
        createdAt: stats.birthtime,
        modifiedAt: stats.mtime
      }
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: 'Image not found'
    });
  }
}));

// Resize existing image
router.post('/image/resize', [
  requireAuthor
], asyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { url, width, height, quality = 85 } = req.body;
  
  if (!url || (!width && !height)) {
    return res.status(400).json({
      success: false,
      message: 'Image URL and at least one dimension (width or height) are required'
    });
  }

  const urlParts = url.split('/');
  const originalFilename = urlParts[urlParts.length - 1];
  const directory = urlParts[urlParts.length - 2];
  
  const originalPath = path.join(__dirname, `../../uploads/${directory}`, originalFilename);
  
  try {
    await fs.access(originalPath);
    
    const nameWithoutExt = path.parse(originalFilename).name;
    const ext = path.parse(originalFilename).ext;
    const newFilename = `${nameWithoutExt}_${width || 'auto'}x${height || 'auto'}${ext}`;
    
    const buffer = await fs.readFile(originalPath);
    const newImageUrl = await processAndSaveImage(
      buffer,
      newFilename,
      directory,
      { width, height, quality }
    );
    
    res.json({
      success: true,
      message: 'Image resized successfully',
      data: {
        originalUrl: url,
        newUrl: newImageUrl,
        dimensions: { width, height }
      }
    });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: 'Original image not found'
    });
  }
}));

export default router;
