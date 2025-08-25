import { Router } from 'express';
import * as bookingController from '../controllers/booking.controller';
import { auth, requireAdmin } from '../middleware/auth';

const router = Router();

// User routes
router.post('/', auth, bookingController.bookingValidation.create, bookingController.createBooking);
router.get('/me', auth, bookingController.getUserBookings);
router.get('/:id/invoice', auth, bookingController.generateInvoice);

// Admin routes
router.get('/', auth, requireAdmin, bookingController.getAllBookings);
router.patch('/:id/status', auth, requireAdmin, bookingController.bookingValidation.updateStatus, bookingController.updateBookingStatus);

export default router;
