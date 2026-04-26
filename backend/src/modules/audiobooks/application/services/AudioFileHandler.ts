import multer, { MulterError } from 'multer';
import path from 'path';
import fs from 'fs';
import { Request } from 'express';

// Supported audio formats
const SUPPORTED_AUDIO_FORMATS = [
  'audio/mpeg', // .mp3
  'audio/wav', // .wav
  'audio/flac', // .flac
  'audio/ogg', // .ogg
  'audio/aac', // .aac
  'audio/mp4', // .m4a, .mp4
  'audio/webm', // .webm
];

const SUPPORTED_EXTENSIONS = ['.mp3', '.wav', '.flac', '.ogg', '.aac', '.m4a', '.mp4', '.webm'];

const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB

// Create upload directory if it doesn't exist
const uploadDir = path.join(__dirname, '../../../uploads/audiobooks');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
  destination: (req: Request, file: Express.Multer.File, cb: (error: Error | null, destination: string) => void) => {
    cb(null, uploadDir);
  },
  filename: (req: Request, file: Express.Multer.File, cb: (error: Error | null, filename: string) => void) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    const name = path.basename(file.originalname, ext);
    cb(null, `audiobook-${uniqueSuffix}${ext}`);
  },
});

// File filter
const fileFilter = (req: Request, file: Express.Multer.File, cb: any) => {
  const ext = path.extname(file.originalname).toLowerCase();
  
  if (!SUPPORTED_EXTENSIONS.includes(ext)) {
    return cb(new Error(`Unsupported file extension: ${ext}. Supported formats: ${SUPPORTED_EXTENSIONS.join(', ')}`));
  }

  if (!SUPPORTED_AUDIO_FORMATS.includes(file.mimetype)) {
    return cb(new Error(`Unsupported MIME type: ${file.mimetype}`));
  }

  cb(null, true);
};

// Create multer instance
export const audioUpload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
});

// Utility function to clean up audio files
export const cleanupAudioFile = (filePath: string): void => {
  try {
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(`✓ Cleaned up audio file: ${filePath}`);
    }
  } catch (error) {
    console.error(`Error cleaning up audio file ${filePath}:`, error);
  }
};

// Utility functions for audio file handling
export const getAudioFileSize = (filePath: string): number => {
  try {
    const stats = fs.statSync(filePath);
    return Math.round((stats.size / (1024 * 1024)) * 100) / 100; // Convert to MB
  } catch (error) {
    console.error(`Error getting file size for ${filePath}:`, error);
    return 0;
  }
};

export const getFileFormat = (filename: string): string => {
  const ext = path.extname(filename).toLowerCase().substring(1);
  return ext || 'unknown';
};

export const deleteAudioFile = (filePath: string): boolean => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(`✓ Deleted audio file: ${filePath}`);
      return true;
    }
    return false;
  } catch (error) {
    console.error(`Error deleting file ${filePath}:`, error);
    return false;
  }
};

export const getAudioFilePath = (filename: string): string => {
  return path.join(uploadDir, filename);
};

export const validateAudioFile = (file: Express.Multer.File): { valid: boolean; error?: string } => {
  if (!file) {
    return { valid: false, error: 'No file provided' };
  }

  const ext = path.extname(file.originalname).toLowerCase();
  if (!SUPPORTED_EXTENSIONS.includes(ext)) {
    return { valid: false, error: `Unsupported file format: ${ext}` };
  }

  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: `File size exceeds maximum limit of 500MB` };
  }

  return { valid: true };
};
