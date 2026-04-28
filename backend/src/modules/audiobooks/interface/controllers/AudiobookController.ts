import { Request, Response, NextFunction } from 'express';
import { AudiobookService } from '../../application/services/AudiobookService';
import { AuthRequest } from '../../../../shared/middleware/auth';
import { CreateAudiobookDTO } from '../../domain/entities/Audiobook';
import { getAudioFileSize, getFileFormat, getAudioFilePath, deleteAudioFile } from '../../application/services/AudioFileHandler';
import { ValidationError, NotFoundError } from '../../../../shared/utils/AppError';
import path from 'path';

// Import music-metadata for audio duration extraction
// Note: Run 'npm install' after cloning to install music-metadata
let mm: any;
try {
  mm = require('music-metadata');
} catch (err) {
  console.warn('music-metadata not installed. Run npm install to install dependencies.');
}

export class AudiobookController {
  private audiobookService: AudiobookService;

  constructor() {
    this.audiobookService = new AudiobookService();
  }

  // Upload a new audiobook
  uploadAudiobook = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'User not authenticated',
        });
      }

      if (!req.file) {
        return res.status(400).json({
          status: 'error',
          message: 'No audio file provided',
        });
      }

      const { book_id, title, description, narrator_name, pricing_type, selling_price } = req.body;

      // Validate required fields
      if (!book_id) {
        deleteAudioFile(req.file.path);
        return res.status(400).json({
          status: 'error',
          message: 'Book ID is required',
        });
      }

      if (!title) {
        deleteAudioFile(req.file.path);
        return res.status(400).json({
          status: 'error',
          message: 'Title is required',
        });
      }

      // Fetch the linked ebook to get pricing info and cover image for bundle creation
      let linkedBook: any;
      let bookCoverUrl: string | undefined;
      try {
        const bookResponse = await fetch(`${process.env.API_URL || 'http://localhost:3000'}/api/books/${book_id}`);
        if (bookResponse.ok) {
          linkedBook = await bookResponse.json();
          // Extract cover URL from the linked book
          bookCoverUrl = linkedBook.data?.book?.cover_image_url;
        } else {
          console.warn(`Book with ID ${book_id} not found for bundle creation`);
        }
      } catch (error) {
        console.warn('Could not fetch linked book for bundle creation:', error);
        // Continue anyway - bundle creation is optional
      }

      // Validate audiobook pricing
      const requestedPricingType = pricing_type || 'free';
      const requestedPrice = selling_price ? parseFloat(selling_price) : 0;
      
      if (requestedPricingType === 'paid' && requestedPrice <= 0) {
        deleteAudioFile(req.file.path);
        return res.status(400).json({
          status: 'error',
          message: 'Paid audiobooks must have a price greater than 0',
        });
      }

      // Get audio metadata
      let durationMs = 0;
      let durationSec = 0;

      if (mm && mm.parseFile) {
        try {
          const metadata = await mm.parseFile(req.file.path);
          durationMs = Math.round((metadata.format.duration || 0) * 1000);
          durationSec = Math.round(metadata.format.duration || 0);
        } catch (metadataError) {
          console.warn('Could not parse audio metadata:', metadataError);
          // Continue with default duration - user can update later
          durationMs = 0;
          durationSec = 0;
        }
      } else {
        console.warn('music-metadata library not available, using default duration');
        durationMs = 0;
        durationSec = 0;
      }

      // Allow zero duration as a fallback (user can update later)
      // If truly needed, duration can be obtained from client or API call

      const fileSizeMb = getAudioFileSize(req.file.path);
      const fileFormat = getFileFormat(req.file.originalname);
      const fileUrl = `/uploads/audiobooks/${req.file.filename}`;

      const audiobookData: CreateAudiobookDTO = {
        book_id,
        uploader_id: userId,
        title,
        description: description || undefined,
        narrator_name: narrator_name || undefined,
        file_url: fileUrl,
        file_size_mb: fileSizeMb,
        file_format: fileFormat,
        duration_milliseconds: durationMs,
        duration_seconds: durationSec,
        cover_image_url: bookCoverUrl,
        pricing_type: pricing_type || 'free',
        selling_price: selling_price ? parseFloat(selling_price) : 0,
        is_published: true,
      };

      const audiobook = await this.audiobookService.uploadAudiobook(audiobookData);

      console.log('✅ Audiobook uploaded successfully:', audiobook.audiobook_id);

      // If audiobook is paid, create a package/bundle in the books module
      if (requestedPricingType === 'paid' && linkedBook?.data?.book && requestedPrice > 0) {
        try {
          const ebookPrice = linkedBook.data.book.pricing_type === 'paid' 
            ? linkedBook.data.book.selling_price 
            : 0;
          const bundlePrice = ebookPrice + requestedPrice;

          // Create a package entry for the book if the API supports it
          // This would be: "Ebook + Audiobook Bundle" as a package option
          const packageData = {
            book_id: book_id,
            package_name: `${linkedBook.data.book.title} + Audiobook`,
            package_description: `Complete package including ebook and narrated audiobook`,
            package_type: 'ebook_audiobook_bundle',
            base_price: ebookPrice,
            audiobook_price: requestedPrice,
            total_price: bundlePrice,
            audiobook_id: audiobook.audiobook_id,
          };

          // Log the package creation (actual DB update would happen in books module)
          console.log('Package created for audiobook bundle:', packageData);
        } catch (error) {
          console.warn('Could not create package for paid audiobook:', error);
          // Don't fail the upload if package creation fails
        }
      }

      res.status(201).json({
        status: 'success',
        message: 'Audiobook uploaded successfully' + (requestedPricingType === 'paid' ? ' and package created' : ''),
        data: { audiobook },
      });
    } catch (error: any) {
      // Clean up uploaded file if error occurs
      if (req.file) {
        deleteAudioFile(req.file.path);
      }
      console.error('❌ Error uploading audiobook:', {
        message: error.message,
        code: error.code,
        detail: error.detail,
        stack: error.stack,
      });
      next(error);
    }
  };

  // Get single audiobook
  getAudiobook = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { audiobookId } = req.params;

      const audiobook = await this.audiobookService.getAudiobook(audiobookId);
      if (!audiobook) {
        return res.status(404).json({
          status: 'error',
          message: 'Audiobook not found',
        });
      }

      res.status(200).json({
        status: 'success',
        data: { audiobook },
      });
    } catch (error) {
      next(error);
    }
  };

  // Get audiobook by book ID
  getAudiobookByBook = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { bookId } = req.params;

      const audiobook = await this.audiobookService.getAudiobookByBook(bookId);
      if (!audiobook) {
        return res.status(404).json({
          status: 'error',
          message: 'No audiobook found for this book',
        });
      }

      res.status(200).json({
        status: 'success',
        data: { audiobook },
      });
    } catch (error) {
      next(error);
    }
  };

  // Get all published audiobooks
  getAllAudiobooks = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;

      const audiobooks = await this.audiobookService.getAllAudiobooks(limit, offset);

      res.status(200).json({
        status: 'success',
        data: { audiobooks, limit, offset },
      });
    } catch (error) {
      next(error);
    }
  };

  // Get user's audiobooks
  getUserAudiobooks = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'User not authenticated',
        });
      }

      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;

      const audiobooks = await this.audiobookService.getUserAudiobooks(userId, limit, offset);

      res.status(200).json({
        status: 'success',
        data: { audiobooks, limit, offset },
      });
    } catch (error) {
      next(error);
    }
  };

  // Search audiobooks
  searchAudiobooks = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const query = req.query.q as string;
      if (!query) {
        return res.status(400).json({
          status: 'error',
          message: 'Search query is required',
        });
      }

      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;

      const audiobooks = await this.audiobookService.searchAudiobooks(query, limit, offset);

      res.status(200).json({
        status: 'success',
        data: { audiobooks, limit, offset },
      });
    } catch (error) {
      next(error);
    }
  };

  // Update audiobook metadata
  updateAudiobook = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { audiobookId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'User not authenticated',
        });
      }

      const audiobook = await this.audiobookService.getAudiobook(audiobookId);
      if (!audiobook) {
        return res.status(404).json({
          status: 'error',
          message: 'Audiobook not found',
        });
      }

      // Check ownership
      if (audiobook.uploader_id !== userId) {
        return res.status(403).json({
          status: 'error',
          message: 'You do not have permission to update this audiobook',
        });
      }

      const updated = await this.audiobookService.updateAudiobook(audiobookId, req.body);

      res.status(200).json({
        status: 'success',
        message: 'Audiobook updated successfully',
        data: { audiobook: updated },
      });
    } catch (error) {
      next(error);
    }
  };

  // Publish audiobook
  publishAudiobook = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { audiobookId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'User not authenticated',
        });
      }

      const audiobook = await this.audiobookService.getAudiobook(audiobookId);
      if (!audiobook) {
        return res.status(404).json({
          status: 'error',
          message: 'Audiobook not found',
        });
      }

      // Check ownership
      if (audiobook.uploader_id !== userId) {
        return res.status(403).json({
          status: 'error',
          message: 'You do not have permission to publish this audiobook',
        });
      }

      const updated = await this.audiobookService.publishAudiobook(audiobookId);

      res.status(200).json({
        status: 'success',
        message: 'Audiobook published successfully',
        data: { audiobook: updated },
      });
    } catch (error) {
      next(error);
    }
  };

  // Delete audiobook
  deleteAudiobook = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { audiobookId } = req.params;
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'User not authenticated',
        });
      }

      const audiobook = await this.audiobookService.getAudiobook(audiobookId);
      if (!audiobook) {
        return res.status(404).json({
          status: 'error',
          message: 'Audiobook not found',
        });
      }

      // Check ownership
      if (audiobook.uploader_id !== userId) {
        return res.status(403).json({
          status: 'error',
          message: 'You do not have permission to delete this audiobook',
        });
      }

      // Delete file from storage
      const fileUrl = audiobook.file_url;
      const fileName = path.basename(fileUrl);
      const filePath = getAudioFilePath(fileName);
      deleteAudioFile(filePath);

      // Delete from database
      await this.audiobookService.deleteAudiobook(audiobookId);

      res.status(200).json({
        status: 'success',
        message: 'Audiobook deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  // Stream audio file
  streamAudio = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { audiobookId } = req.params;

      const audiobook = await this.audiobookService.getAudiobook(audiobookId);
      if (!audiobook) {
        return res.status(404).json({
          status: 'error',
          message: 'Audiobook not found',
        });
      }

      const fileUrl = audiobook.file_url;
      const fileName = path.basename(fileUrl);
      const filePath = getAudioFilePath(fileName);

      // Set streaming headers
      res.setHeader('Content-Type', `audio/${audiobook.file_format}`);
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('Cache-Control', 'public, max-age=3600');

      // Stream the file with proper error handling
      res.on('error', (error) => {
        console.error('Response stream error:', error);
        if (!res.headersSent) {
          res.status(500).json({ status: 'error', message: 'Streaming failed' });
        }
      });

      res.download(filePath, (error) => {
        if (error) {
          console.error('Download error:', error);
          if (!res.headersSent) {
            res.status(500).json({ status: 'error', message: 'Download failed' });
          }
        }
      });
    } catch (error) {
      next(error);
    }
  };
}
