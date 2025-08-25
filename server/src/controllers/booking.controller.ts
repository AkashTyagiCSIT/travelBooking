import { Request, Response } from 'express';
import { z } from 'zod';
import Booking from '../models/Booking';
import Package from '../models/Package';
import User from '../models/User';
import { computePrice } from '../utils/price';
import { generateInvoicePDF } from '../utils/pdf';
import { validate } from '../middleware/validate';

const createBookingSchema = z.object({
  body: z.object({
    packageId: z.string().min(1, 'Package ID is required'),
    startDate: z.string().refine(val => !isNaN(Date.parse(val)), 'Invalid start date'),
    travelers: z.number().min(1, 'At least one traveler is required').max(20, 'Maximum 20 travelers allowed'),
    transport: z.enum(['bus', 'train', 'flight', 'private-car'], { message: 'Invalid transport option' }),
    guide: z.boolean(),
  }),
});

const updateStatusSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Booking ID is required'),
  }),
  body: z.object({
    status: z.enum(['Pending', 'Confirmed', 'Cancelled'], { message: 'Invalid status' }),
  }),
});

export const createBooking = async (req: Request, res: Response): Promise<void> => {
  try {
    const { packageId, startDate, travelers, transport, guide } = req.body;
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ message: 'User not authenticated' });
      return;
    }

    const pkg = await Package.findById(packageId);
    if (!pkg) {
      res.status(404).json({ message: 'Package not found' });
      return;
    }

    if (!pkg.transportOptions.includes(transport)) {
      res.status(400).json({ message: 'Selected transport option not available for this package' });
      return;
    }

    if (guide && !pkg.guideAvailable) {
      res.status(400).json({ message: 'Guide not available for this package' });
      return;
    }

    const startDateObj = new Date(startDate);
    if (startDateObj <= new Date()) {
      res.status(400).json({ message: 'Start date must be in the future' });
      return;
    }

    const priceBreakdown = computePrice(pkg, { travelers, transport, guide });

    const booking = await Booking.create({
      user: userId,
      pkg: packageId,
      startDate: startDateObj,
      travelers,
      transport,
      guide,
      priceBreakdown,
    });

    const populatedBooking = await Booking.findById(booking._id)
      .populate('pkg', 'title destinations durationDays')
      .populate('user', 'name email');

    res.status(201).json({
      message: 'Booking created successfully',
      booking: populatedBooking,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create booking' });
  }
};

export const getUserBookings = async (req: Request, res: Response): Promise<void> => {
  try {
    const userId = req.user?.userId;
    if (!userId) {
      res.status(401).json({ message: 'User not authenticated' });
      return;
    }

    const bookings = await Booking.find({ user: userId })
      .populate('pkg', 'title destinations durationDays images')
      .sort({ createdAt: -1 });

    res.json({ bookings });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch user bookings' });
  }
};

export const getAllBookings = async (req: Request, res: Response): Promise<void> => {
  try {
    const { page = 1, limit = 10, status, paymentStatus } = req.query;
    
    const filter: any = {};
    if (status) filter.status = status;
    if (paymentStatus) filter.paymentStatus = paymentStatus;

    const skip = (Number(page) - 1) * Number(limit);
    
    const bookings = await Booking.find(filter)
      .populate('user', 'name email')
      .populate('pkg', 'title destinations durationDays')
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    const total = await Booking.countDocuments(filter);

    res.json({
      bookings,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch bookings' });
  }
};

export const updateBookingStatus = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const booking = await Booking.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    ).populate('user', 'name email').populate('pkg', 'title destinations durationDays');

    if (!booking) {
      res.status(404).json({ message: 'Booking not found' });
      return;
    }

    res.json({
      message: 'Booking status updated successfully',
      booking,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update booking status' });
  }
};

export const generateInvoice = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user?.userId;

    const booking = await Booking.findById(id)
      .populate('user', 'name email')
      .populate('pkg', 'title destinations durationDays hotels mealsIncluded transportOptions guideAvailable');

    if (!booking) {
      res.status(404).json({ message: 'Booking not found' });
      return;
    }

    if (userId && booking.user._id.toString() !== userId && req.user?.role !== 'admin') {
      res.status(403).json({ message: 'Access denied' });
      return;
    }

    const doc = generateInvoicePDF({
      booking,
      package: booking.pkg,
      user: booking.user,
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="invoice-${id}.pdf"`);

    doc.pipe(res);
    doc.end();
  } catch (error) {
    res.status(500).json({ message: 'Failed to generate invoice' });
  }
};

export const bookingValidation = {
  create: validate(createBookingSchema),
  updateStatus: validate(updateStatusSchema),
};
