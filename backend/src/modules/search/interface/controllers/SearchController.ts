import { Request, Response, NextFunction } from 'express';
import { SearchRepository } from '../../infrastructure/repositories/SearchRepository';
import { SearchFilters } from '../../domain/entities/SearchResult';

export class SearchController {
  private searchRepository: SearchRepository;

  constructor() {
    this.searchRepository = new SearchRepository();
  }

  searchBooks = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const {
        query,
        pricing_type,
        categories,
        tags,
        min_price,
        max_price,
        language,
        sort_by,
        sort_order,
        limit,
        offset,
      } = req.query;

      const filters: SearchFilters = {
        query: query as string,
        pricing_type: pricing_type as 'free' | 'paid',
        categories: categories ? (categories as string).split(',') : undefined,
        tags: tags ? (tags as string).split(',') : undefined,
        min_price: min_price ? parseFloat(min_price as string) : undefined,
        max_price: max_price ? parseFloat(max_price as string) : undefined,
        language: language as string,
        sort_by: sort_by as 'title' | 'author_name' | 'created_at' | 'selling_price',
        sort_order: sort_order as 'asc' | 'desc',
        limit: limit ? parseInt(limit as string) : 20,
        offset: offset ? parseInt(offset as string) : 0,
      };

      const result = await this.searchRepository.searchBooks(filters);

      res.status(200).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  getBookById = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { bookId } = req.params;

      const book = await this.searchRepository.getBookById(bookId);

      if (!book) {
        return res.status(404).json({
          status: 'error',
          message: 'Book not found',
        });
      }

      res.status(200).json({
        status: 'success',
        data: book,
      });
    } catch (error) {
      next(error);
    }
  };

  getPopularBooks = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;

      const books = await this.searchRepository.getPopularBooks(limit);

      res.status(200).json({
        status: 'success',
        data: books,
      });
    } catch (error) {
      next(error);
    }
  };

  getBooksByCategory = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { category } = req.params;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;

      const books = await this.searchRepository.getBooksByCategory(category, limit);

      res.status(200).json({
        status: 'success',
        data: books,
      });
    } catch (error) {
      next(error);
    }
  };

  getAllCategories = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const categories = await this.searchRepository.getAllCategories();

      res.status(200).json({
        status: 'success',
        data: categories,
      });
    } catch (error) {
      next(error);
    }
  };

  getAllTags = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const tags = await this.searchRepository.getAllTags();

      res.status(200).json({
        status: 'success',
        data: tags,
      });
    } catch (error) {
      next(error);
    }
  };
}
