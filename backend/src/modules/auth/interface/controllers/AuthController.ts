import { Request, Response, NextFunction } from 'express';
import { SignupUseCase } from '../../application/usecases/SignupUseCase';
import { LoginUseCase } from '../../application/usecases/LoginUseCase';
import { ChangePasswordUseCase } from '../../application/usecases/ChangePasswordUseCase';
import { ForgotPasswordUseCase } from '../../application/usecases/ForgotPasswordUseCase';
import { ResetPasswordUseCase } from '../../application/usecases/ResetPasswordUseCase';
import { SaveGenrePreferencesUseCase } from '../../application/usecases/SaveGenrePreferencesUseCase';
import { GetGenresUseCase } from '../../application/usecases/GetGenresUseCase';
import { GetGenrePreferencesUseCase } from '../../application/usecases/GetGenrePreferencesUseCase';
import { SwitchRoleUseCase } from '../../application/usecases/SwitchRoleUseCase';
import { DeactivateAccountUseCase } from '../../application/usecases/DeactivateAccountUseCase';
import { DeleteAccountUseCase } from '../../application/usecases/DeleteAccountUseCase';
import { ReactivateAccountUseCase } from '../../application/usecases/ReactivateAccountUseCase';
import { SocialAuthUseCase } from '../../application/usecases/SocialAuthUseCase';
import { CompleteProfileUseCase } from '../../application/usecases/CompleteProfileUseCase';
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
  private getGenrePreferencesUseCase: GetGenrePreferencesUseCase;
  private switchRoleUseCase: SwitchRoleUseCase;
  private deactivateAccountUseCase: DeactivateAccountUseCase;
  private deleteAccountUseCase: DeleteAccountUseCase;
  private reactivateAccountUseCase: ReactivateAccountUseCase;
  private socialAuthUseCase: SocialAuthUseCase;
  private completeProfileUseCase: CompleteProfileUseCase;
  private userRepository: UserRepository;

  constructor() {
    const userRepository = new UserRepository();
    this.userRepository = userRepository;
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
    this.getGenrePreferencesUseCase = new GetGenrePreferencesUseCase(
      userRepository,
      genreRepository
    );
    this.switchRoleUseCase = new SwitchRoleUseCase(userRepository);
    this.deactivateAccountUseCase = new DeactivateAccountUseCase(userRepository);
    this.deleteAccountUseCase = new DeleteAccountUseCase(userRepository);
    this.reactivateAccountUseCase = new ReactivateAccountUseCase(userRepository);
    this.socialAuthUseCase = new SocialAuthUseCase(userRepository);
    this.completeProfileUseCase = new CompleteProfileUseCase(userRepository);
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

  getGenrePreferences = async (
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

      const genres = await this.getGenrePreferencesUseCase.execute(req.user.userId);
      res.status(200).json({
        status: 'success',
        data: genres,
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

  deactivateAccount = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { password } = req.body;

      if (!password) {
        return res.status(400).json({
          status: 'error',
          message: 'Password is required',
        });
      }

      await this.deactivateAccountUseCase.execute(userId, password);

      res.status(200).json({
        status: 'success',
        message: 'Account deactivated successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  deleteAccount = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId!;
      const { password } = req.body;

      if (!password) {
        return res.status(400).json({
          status: 'error',
          message: 'Password is required',
        });
      }

      await this.deleteAccountUseCase.execute(userId, password);

      res.status(200).json({
        status: 'success',
        message: 'Account deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  reactivateAccount = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          status: 'error',
          message: 'Email and password are required',
        });
      }

      await this.reactivateAccountUseCase.execute(email, password);

      res.status(200).json({
        status: 'success',
        message: 'Account reactivated successfully',
      });
    } catch (error) {
      next(error);
    }
  };

  updateProfile = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
      }

      const { name, phone, pen_name } = req.body;

      // Validate at least one field is provided
      if (!name && phone === undefined && pen_name === undefined) {
        return res.status(400).json({
          status: 'error',
          message: 'At least one field must be provided for update',
        });
      }

      // Validate name if provided
      if (name !== undefined && !name.trim()) {
        return res.status(400).json({
          status: 'error',
          message: 'Name cannot be empty',
        });
      }

      const updatedUser = await this.userRepository.updateProfile(userId, {
        name,
        phone,
        pen_name,
      });

      res.status(200).json({
        status: 'success',
        message: 'Profile updated successfully',
        data: updatedUser,
      });
    } catch (error) {
      next(error);
    }
  };

  uploadProfileImage = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
      }

      if (!req.file) {
        return res.status(400).json({
          status: 'error',
          message: 'No image file provided',
        });
      }

      const imageUrl = `/uploads/profile/${req.file.filename}`;
      await this.userRepository.updateProfileImage(userId, imageUrl);

      res.status(200).json({
        status: 'success',
        message: 'Profile image uploaded successfully',
        data: {
          profile_image_url: imageUrl,
        },
      });
    } catch (error) {
      next(error);
    }
  };

  switchRole = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        return res.status(401).json({
          status: 'error',
          message: 'Unauthorized',
        });
      }

      const { newRole, penName } = req.body;

      if (!newRole) {
        return res.status(400).json({
          status: 'error',
          message: 'newRole is required',
        });
      }

      const result = await this.switchRoleUseCase.execute({
        userId,
        newRole,
        penName,
      });

      res.status(200).json({
        status: 'success',
        message: result.message,
        data: { user: result.user },
      });
    } catch (error) {
      next(error);
    }
  };

  // Social Authentication
  socialAuth = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.socialAuthUseCase.execute(req.body);
      
      // Check if profile is incomplete
      if ('status' in result && result.status === 'INCOMPLETE_PROFILE') {
        return res.status(206).json({
          status: 'INCOMPLETE_PROFILE',
          data: result,
        });
      }
      
      // Complete profile - return success with token
      res.status(200).json({
        status: 'SUCCESS',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  completeProfile = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = await this.completeProfileUseCase.execute(req.body);
      res.status(200).json({
        status: 'SUCCESS',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };
}
