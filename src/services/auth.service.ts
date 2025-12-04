import { UserRepository } from '../repositories/user.repository';
import { RefreshTokenRepository } from '../repositories/refresh-token.repository';
import { 
  hashPassword, 
  comparePassword, 
  generateAccessToken, 
  generateRefreshToken,
  verifyRefreshToken,
  hashToken,
  compareToken
} from '../utils/crypto';
import { AuthTokens, TokenPayload, UserRole } from '../types';

export class AuthService {
  private userRepo = new UserRepository();
  private refreshTokenRepo = new RefreshTokenRepository();

  async signup(email: string, password: string): Promise<{ id: string; email: string; role: UserRole }> {
    const existingUser = this.userRepo.findByEmail(email);
    if (existingUser) {
      throw new Error('Email already exists');
    }

    const passwordHash = await hashPassword(password);
    const user = this.userRepo.create(email, passwordHash);

    return {
      id: user.id,
      email: user.email,
      role: user.role as UserRole
    };
  }

  async login(email: string, password: string): Promise<AuthTokens> {
    const user = this.userRepo.findByEmail(email);
    
    if (!user) {
      throw new Error('Invalid credentials');
    }

    if (!user.is_active) {
      throw new Error('Account is inactive');
    }

    const isPasswordValid = await comparePassword(password, user.password_hash);
    
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    const payload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role as UserRole
    };

    const accessToken = generateAccessToken(payload);
    const refreshToken = generateRefreshToken(payload);

    const refreshTokenHash = await hashToken(refreshToken);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await this.refreshTokenRepo.create(user.id, refreshTokenHash, expiresAt);

    return { accessToken, refreshToken };
  }

  async refresh(refreshToken: string): Promise<AuthTokens> {
    let payload: TokenPayload;
    
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch (error) {
      throw new Error('Invalid or expired refresh token');
    }

    const user = this.userRepo.findById(payload.userId);
    
    if (!user || !user.is_active) {
      throw new Error('User not found or inactive');
    }

    const storedTokens = this.refreshTokenRepo.findByUserId(user.id);
    
    let isValidToken = false;
    for (const storedToken of storedTokens) {
      const isMatch = await compareToken(refreshToken, storedToken.refresh_token_hash);
      if (isMatch) {
        const expiresAt = new Date(storedToken.expires_at);
        if (expiresAt > new Date()) {
          isValidToken = true;
          this.refreshTokenRepo.deleteById(storedToken.id);
          break;
        }
      }
    }

    if (!isValidToken) {
      throw new Error('Invalid or expired refresh token');
    }

    const newPayload: TokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role as UserRole
    };

    const newAccessToken = generateAccessToken(newPayload);
    const newRefreshToken = generateRefreshToken(newPayload);

    const newRefreshTokenHash = await hashToken(newRefreshToken);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await this.refreshTokenRepo.create(user.id, newRefreshTokenHash, expiresAt);

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  }

  async logout(userId: string): Promise<{ message: string }> {
    const tokens = this.refreshTokenRepo.findByUserId(userId);
    
    if (tokens.length === 0) {
      throw new Error('No active session found');
    }

    this.refreshTokenRepo.deleteByUserId(userId);
    
    return {
      message: `Logged out successfully. ${tokens.length} session(s) terminated.`
    };
  }

  async revokeAllTokens(userId: string): Promise<void> {
    this.refreshTokenRepo.deleteByUserId(userId);
  }
}
