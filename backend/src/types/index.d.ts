declare module 'cors';
declare module 'jsonwebtoken';
declare module 'bcrypt';

declare namespace Express {
  export interface Request {
    file?: Multer.File;
    user?: {
      userId: string;
      role: string;
    };
  }
}
