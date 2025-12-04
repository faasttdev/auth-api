import { Router } from 'express';
import { UserController } from '../controllers/user.controller';
import { authenticate, authorize } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { updateUserSchema } from '../validators/user.validator';
import { UserRole } from '../types';

const router = Router();
const userController = new UserController();

router.get('/me', authenticate, userController.getMe);
router.get('/users', authenticate, authorize(UserRole.ADMIN, UserRole.SUPERADMIN), userController.getAll);
router.patch('/users/:id', authenticate, authorize(UserRole.ADMIN, UserRole.SUPERADMIN), validate(updateUserSchema), userController.update);
router.delete('/users/:id', authenticate, authorize(UserRole.ADMIN, UserRole.SUPERADMIN), userController.delete);

export default router;
