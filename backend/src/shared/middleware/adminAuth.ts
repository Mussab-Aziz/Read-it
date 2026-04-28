import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UnauthorizedError } from '../utils/AppError';

export interface AdminRequest extends Request {
  admin?: {
    role: 'admin';
  };
}

export const authenticateAdmin = (
  req: AdminRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      throw new UnauthorizedError('Admin access token required');
    }

    const secret = process.env.JWT_SECRET || 'your_jwt_secret';
    const decoded = jwt.verify(token, secret) as { role: string };

    if (decoded.role !== 'admin') {
      throw new UnauthorizedError('Admin privileges required');
    }

    req.admin = { role: 'admin' };
    next();
  } catch (error) {
    if (error instanceof jwt.JsonWebTokenError) {
      next(new UnauthorizedError('Invalid admin token'));
    } else if (error instanceof jwt.TokenExpiredError) {
      next(new UnauthorizedError('Admin token expired'));
    } else {
      next(error);
    }
  }
};
