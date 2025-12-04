import { z } from 'zod';
import { UserRole } from '../types';

export const updateUserSchema = z.object({
  email: z.string().email('Invalid email format').optional(),
  role: z.nativeEnum(UserRole).optional(),
  is_active: z.boolean().optional()
});
