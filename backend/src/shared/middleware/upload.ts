import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { Request, Response, NextFunction } from 'express';

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../../../uploads');
const coversDir = path.join(uploadsDir, 'covers');
const manuscriptsDir = path.join(uploadsDir, 'manuscripts');

[uploadsDir, coversDir, manuscriptsDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Utility function to clean up uploaded files
export const cleanupUploadedFile = (filePath: string): void => {
  try {
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(`✓ Cleaned up file: ${filePath}`);
    }
  } catch (error) {
    console.error(`Error cleaning up file ${filePath}:`, error);
  }
};

// Middleware to handle upload errors and cleanup
export const handleUploadError = (err: any, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof multer.MulterError) {
    // Clean up uploaded file if it exists
    if ((req as any).file) {
      cleanupUploadedFile((req as any).file.path);
    }
    
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ status: 'error', message: 'File too large' });
    }
    if (err.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({ status: 'error', message: 'Too many files' });
    }
  } else if (err) {
    // Clean up on other errors
    if ((req as any).file) {
      cleanupUploadedFile((req as any).file.path);
    }
    return res.status(400).json({ status: 'error', message: err.message });
  }
  next();
};

// Middleware to cleanup files on successful upload but failed processing
export const setupUploadCleanup = (req: Request, res: Response, next: NextFunction) => {
  const originalJson = res.json;

  res.json = function(data: any) {
    // If response is an error, clean up the uploaded file
    if ((req as any).file && data.status === 'error') {
      cleanupUploadedFile((req as any).file.path);
    }
    return originalJson.call(this, data);
  };

  next();
};

// Storage configuration for book covers
const coverStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, coversDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'cover-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Storage configuration for manuscripts
const manuscriptStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, manuscriptsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'manuscript-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter for images (book covers)
const imageFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = /jpeg|jpg|png|gif/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only image files are allowed (jpeg, jpg, png, gif)'));
  }
};

// File filter for manuscripts
const manuscriptFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = /pdf|epub|html|htm/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());

  if (extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only PDF, EPUB, or HTML files are allowed'));
  }
};

// Export multer middleware instances
export const uploadCover = multer({
  storage: coverStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit for images
  fileFilter: imageFilter
}).single('cover');

export const uploadManuscript = multer({
  storage: manuscriptStorage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB limit for manuscripts
  fileFilter: manuscriptFilter
}).single('manuscript');

// Storage configuration for dispute attachments
const disputeAttachmentsDir = path.join(uploadsDir, 'dispute_attachments');
if (!fs.existsSync(disputeAttachmentsDir)) {
  fs.mkdirSync(disputeAttachmentsDir, { recursive: true });
}

const disputeAttachmentStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, disputeAttachmentsDir);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const extFromMime: Record<string, string> = {
      'image/jpeg': '.jpg', 'image/jpg': '.jpg', 'image/png': '.png',
      'image/gif': '.gif', 'application/pdf': '.pdf',
    };
    const ext = path.extname(file.originalname) || extFromMime[file.mimetype] || '.jpg';
    cb(null, 'dispute-' + uniqueSuffix + ext);
  },
});

const disputeAttachmentFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedMime = /image\/(jpeg|jpg|png|gif)|application\/pdf/;
  if (allowedMime.test(file.mimetype)) {
    return cb(null, true);
  }
  cb(new Error('Only image files (jpeg, jpg, png, gif) and PDF are allowed for attachments'));
};

export const uploadDisputeAttachment = multer({
  storage: disputeAttachmentStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: disputeAttachmentFilter,
}).single('attachment');

// Utility function to safely stringify with size limits
export const safeStringify = (data: any, maxSizeBytes: number = 10 * 1024 * 1024): string | null => {
  try {
    const serialized = JSON.stringify(data);
    if (serialized.length > maxSizeBytes) {
      console.warn(`⚠️ Serialized data exceeds ${maxSizeBytes} bytes (${serialized.length} bytes)`);
      return null;
    }
    return serialized;
  } catch (error) {
    console.error('Error serializing data:', error);
    return null;
  }
};

// Utility function to handle large data structures
export const truncateArray = (arr: any[], maxItems: number = 1000): any[] => {
  if (Array.isArray(arr) && arr.length > maxItems) {
    console.warn(`⚠️ Array truncated from ${arr.length} to ${maxItems} items`);
    return arr.slice(0, maxItems);
  }
  return arr;
};
