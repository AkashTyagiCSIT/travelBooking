import { Router } from 'express';
import * as packageController from '../controllers/package.controller';
import { auth, requireAdmin } from '../middleware/auth';

const router = Router();

// Public routes
router.get('/', packageController.packageValidation.getPackages, packageController.getPackages);
router.get('/:id', packageController.getPackageById);

// Admin-only routes
router.post('/', auth, requireAdmin, packageController.packageValidation.create, packageController.createPackage);
router.patch('/:id', auth, requireAdmin, packageController.packageValidation.update, packageController.updatePackage);
router.delete('/:id', auth, requireAdmin, packageController.deletePackage);

export default router;
