import { Router } from 'express';
import * as paymentController from '../controllers/payment.controller';
import { auth } from '../middleware/auth';

const router = Router();

router.post('/checkout', auth, paymentController.paymentValidation.createCheckout, paymentController.createCheckoutSession);
router.post('/webhook', paymentController.handleWebhook);

export default router;
