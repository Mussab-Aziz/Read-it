import { Request, Response, NextFunction } from 'express';
import { SignupUseCase } from '../../application/usecases/SignupUseCase';
import { LoginUseCase } from '../../application/usecases/LoginUseCase';
import { ChangePasswordUseCase } from '../../application/usecases/ChangePasswordUseCase';
import { ForgotPasswordUseCase } from '../../application/usecases/ForgotPasswordUseCase';
import { ResetPasswordUseCase } from '../../application/usecases/ResetPasswordUseCase';
import { SaveGenrePreferencesUseCase } from '../../application/usecases/SaveGenrePreferencesUseCase';
import { GetGenresUseCase } from '../../application/usecases/GetGenresUseCase';
import { UserRepository } from '../../infrastructure/repositories/UserRepository';
import { GenreRepository } from '../../infrastructure/repositories/GenreRepository';
import { AuthRequest } from '../../../../shared/middleware/auth';

export class AuthController {
  private signupUseCase: SignupUseCase;
  private loginUseCase: LoginUseCase;
  private changePasswordUseCase: ChangePasswordUseCase;
  private forgotPasswordUseCase: ForgotPasswordUseCase;
  private resetPasswordUseCase: ResetPasswordUseCase;
  private saveGenrePreferencesUseCase: SaveGenrePreferencesUseCase;
  private getGenresUseCase: GetGenresUseCase;

  constructor() {
    const userRepository = new UserRepository();
    const genreRepository = new GenreRepository();

    this.signupUseCase = new SignupUseCase(userRepository);
    this.loginUseCase = new LoginUseCase(userRepository);
    this.changePasswordUseCase = new ChangePasswordUseCase(userRepository);
    this.forgotPasswordUseCase = new ForgotPasswordUseCase(userRepository);
    this.resetPasswordUseCase = new ResetPasswordUseCase(userRepository);
    this.saveGenrePreferencesUseCase = new SaveGenrePreferencesUseCase(
      userRepository,
      genreRepository
    );
    this.getGenresUseCase = new GetGenresUseCase(genreRepository);
  }

  signup = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.signupUseCase.execute(req.body);
      res.status(201).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.loginUseCase.execute(req.body);
      res.status(200).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  changePassword = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
      }

      const result = await this.changePasswordUseCase.execute({
        userId: req.user.userId,
        newPassword: req.body.newPassword,
        confirmPassword: req.body.confirmPassword,
      });

      res.status(200).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  saveGenrePreferences = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
      }

      const result = await this.saveGenrePreferencesUseCase.execute({
        userId: req.user.userId,
        genreIds: req.body.genreIds,
      });

      res.status(200).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  getGenres = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const genres = await this.getGenresUseCase.execute();
      res.status(200).json({
        status: 'success',
        data: { genres },
      });
    } catch (error) {
      next(error);
    }
  };

  getProfile = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
      }

      const userRepository = new UserRepository();
      const user = await userRepository.findById(req.user.userId);

      if (!user) {
        return res.status(404).json({
          status: 'error',
          message: 'User not found',
        });
      }

      const { password_hash, ...userWithoutPassword } = user;

      res.status(200).json({
        status: 'success',
        data: { user: userWithoutPassword },
      });
    } catch (error) {
      next(error);
    }
  };

  forgotPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.forgotPasswordUseCase.execute(req.body);
      res.status(200).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  resetPassword = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.resetPasswordUseCase.execute(req.body);
      res.status(200).json({
        status: 'success',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
}
