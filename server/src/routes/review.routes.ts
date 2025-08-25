import { Router } from 'express';
import * as reviewController from '../controllers/review.controller';
import { auth } from '../middleware/auth';

const router = Router();

router.post('/', auth, reviewController.reviewValidation.create, reviewController.createReview);
router.get('/:packageId', reviewController.getPackageReviews);

export default router;
