import { Request, Response } from 'express';
import { z } from 'zod';
import Review from '../models/Review';
import Package from '../models/Package';
import { validate } from '../middleware/validate';

const createReviewSchema = z.object({
  body: z.object({
    packageId: z.string().min(1, 'Package ID is required'),
    rating: z.number().min(1, 'Rating must be at least 1').max(5, 'Rating cannot exceed 5'),
    comment: z.string().min(10, 'Comment must be at least 10 characters').max(500, 'Comment cannot exceed 500 characters'),
  }),
});

export const createReview = async (req: Request, res: Response): Promise<void> => {
  try {
    const { packageId, rating, comment } = req.body;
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

    const existingReview = await Review.findOne({ user: userId, pkg: packageId });
    if (existingReview) {
      res.status(400).json({ message: 'You have already reviewed this package' });
      return;
    }

    const review = await Review.create({
      user: userId,
      pkg: packageId,
      rating,
      comment,
    });

    const populatedReview = await Review.findById(review._id)
      .populate('user', 'name')
      .populate('pkg', 'title');

    res.status(201).json({
      message: 'Review created successfully',
      review: populatedReview,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create review' });
  }
};

export const getPackageReviews = async (req: Request, res: Response): Promise<void> => {
  try {
    const { packageId } = req.params;
    const { page = 1, limit = 10 } = req.query;

    const pkg = await Package.findById(packageId);
    if (!pkg) {
      res.status(404).json({ message: 'Package not found' });
      return;
    }

    const skip = (Number(page) - 1) * Number(limit);

    const reviews = await Review.find({ pkg: packageId })
      .populate('user', 'name')
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    const total = await Review.countDocuments({ pkg: packageId });

    const averageRating = await Review.aggregate([
      { $match: { pkg: pkg._id } },
      { $group: { _id: null, avgRating: { $avg: '$rating' } } },
    ]);

    const avgRating = averageRating.length > 0 ? Math.round(averageRating[0].avgRating * 10) / 10 : 0;

    res.json({
      reviews,
      averageRating: avgRating,
      totalReviews: total,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch reviews' });
  }
};

export const reviewValidation = {
  create: validate(createReviewSchema),
};
