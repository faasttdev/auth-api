import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth.service';

export class AuthController {
  private authService = new AuthService();

  signup = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body;
      const user = await this.authService.signup(email, password);
      res.status(201).json(user);
    } catch (error) {
      if (error instanceof Error && error.message === 'Email already exists') {
        return res.status(409).json({ error: error.message });
      }
      next(error);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { email, password } = req.body;
      const tokens = await this.authService.login(email, password);
      res.json(tokens);
    } catch (error) {
      if (error instanceof Error && 
          (error.message === 'Invalid credentials' || error.message === 'Account is inactive')) {
        return res.status(401).json({ error: error.message });
      }
      next(error);
    }
  };

  refresh = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { refreshToken } = req.body;
      const tokens = await this.authService.refresh(refreshToken);
      res.json(tokens);
    } catch (error) {
      if (error instanceof Error && error.message.includes('refresh token')) {
        return res.status(401).json({ error: error.message });
      }
      next(error);
    }
  };

  logout = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;
      const result = await this.authService.logout(userId);
      res.json(result);
    } catch (error) {
      if (error instanceof Error && error.message === 'No active session found') {
        return res.status(400).json({ error: error.message });
      }
      next(error);
    }
  };
}
