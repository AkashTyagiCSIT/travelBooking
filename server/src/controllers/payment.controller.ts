import { Request, Response } from 'express';
import { z } from 'zod';
import Stripe from 'stripe';
import Booking from '../models/Booking';
import Payment from '../models/Payment';
import { validate } from '../middleware/validate';
import env from '../config/env';

const stripe = new Stripe(env.STRIPE_SECRET_KEY, {
  apiVersion: '2023-10-16',
});

const createCheckoutSchema = z.object({
  body: z.object({
    bookingId: z.string().min(1, 'Booking ID is required'),
  }),
});

export const createCheckoutSession = async (req: Request, res: Response): Promise<void> => {
  try {
    const { bookingId } = req.body;
    const userId = req.user?.userId;

    if (!userId) {
      res.status(401).json({ message: 'User not authenticated' });
      return;
    }

    const booking = await Booking.findById(bookingId)
      .populate('pkg', 'title destinations durationDays')
      .populate('user', 'name email');

    if (!booking) {
      res.status(404).json({ message: 'Booking not found' });
      return;
    }

    if (booking.user._id.toString() !== userId) {
      res.status(403).json({ message: 'Access denied' });
      return;
    }

    if (booking.paymentStatus === 'paid') {
      res.status(400).json({ message: 'Booking is already paid' });
      return;
    }

    const existingPayment = await Payment.findOne({ booking: bookingId });
    if (existingPayment) {
      res.status(400).json({ message: 'Payment session already exists for this booking' });
      return;
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'inr',
            product_data: {
              name: booking.pkg.title,
              description: `${booking.pkg.destinations.join(', ')} - ${booking.pkg.durationDays} days`,
            },
            unit_amount: Math.round(booking.priceBreakdown.total * 100), // Convert to paise
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${env.CLIENT_ORIGIN}/dashboard?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${env.CLIENT_ORIGIN}/dashboard?canceled=true`,
      metadata: {
        bookingId,
        userId,
      },
    });

    await Payment.create({
      booking: bookingId,
      stripeSessionId: session.id,
      amount: booking.priceBreakdown.total,
      currency: 'inr',
      status: 'pending',
    });

    res.json({
      sessionId: session.id,
      sessionUrl: session.url,
    });
  } catch (error) {
    console.error('Checkout session creation error:', error);
    res.status(500).json({ message: 'Failed to create checkout session' });
  }
};

export const handleWebhook = async (req: Request, res: Response): Promise<void> => {
  try {
    const sig = req.headers['stripe-signature'];
    if (!sig) {
      res.status(400).json({ message: 'Missing stripe signature' });
      return;
    }

    let event: Stripe.Event;
    try {
      event = stripe.webhooks.constructEvent(req.body, sig, env.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
      console.error('Webhook signature verification failed:', err);
      res.status(400).json({ message: 'Invalid signature' });
      return;
    }

    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const { bookingId } = session.metadata || {};

      if (bookingId) {
        await Payment.findOneAndUpdate(
          { stripeSessionId: session.id },
          { status: 'completed' }
        );

        await Booking.findByIdAndUpdate(bookingId, {
          paymentStatus: 'paid',
        });

        console.log(`Payment completed for booking: ${bookingId}`);
      }
    } else if (event.type === 'checkout.session.expired') {
      const session = event.data.object as Stripe.Checkout.Session;
      const { bookingId } = session.metadata || {};

      if (bookingId) {
        await Payment.findOneAndUpdate(
          { stripeSessionId: session.id },
          { status: 'failed' }
        );

        console.log(`Payment session expired for booking: ${bookingId}`);
      }
    }

    res.json({ received: true });
  } catch (error) {
    console.error('Webhook handling error:', error);
    res.status(500).json({ message: 'Webhook handling failed' });
  }
};

export const paymentValidation = {
  createCheckout: validate(createCheckoutSchema),
};
