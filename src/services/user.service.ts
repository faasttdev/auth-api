import { UserRepository } from '../repositories/user.repository';
import { User, UserRole } from '../types';

export class UserService {
  private userRepo = new UserRepository();

  getById(id: string) {
    const user = this.userRepo.findById(id);
    if (!user) {
      throw new Error('User not found');
    }
    return this.sanitizeUser(user);
  }

  getAll() {
    const users = this.userRepo.findAll();
    return users.map(user => this.sanitizeUser(user));
  }

  update(id: string, data: Partial<Pick<User, 'email' | 'role' | 'is_active'>>) {
    const user = this.userRepo.update(id, data);
    if (!user) {
      throw new Error('User not found');
    }
    return this.sanitizeUser(user);
  }

  delete(id: string) {
    const success = this.userRepo.delete(id);
    if (!success) {
      throw new Error('User not found');
    }
  }

  private sanitizeUser(user: User) {
    const { password_hash, ...sanitized } = user;
    return {
      ...sanitized,
      is_active: Boolean(sanitized.is_active)
    };
  }
}
