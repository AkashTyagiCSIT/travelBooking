import { Router } from 'express';
import * as authController from '../controllers/auth.controller';
import { auth } from '../middleware/auth';

const router = Router();

router.post('/register', authController.authValidation.register, authController.register);
router.post('/login', authController.authValidation.login, authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);
router.get('/me', auth, authController.me);

export default router;
