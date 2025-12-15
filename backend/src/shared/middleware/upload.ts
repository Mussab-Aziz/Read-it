import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../../../uploads');
const coversDir = path.join(uploadsDir, 'covers');
const manuscriptsDir = path.join(uploadsDir, 'manuscripts');

[uploadsDir, coversDir, manuscriptsDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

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
