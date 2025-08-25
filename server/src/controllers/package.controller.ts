import { Request, Response } from 'express';
import { z } from 'zod';
import Package from '../models/Package';
import { validate } from '../middleware/validate';

const createPackageSchema = z.object({
  body: z.object({
    title: z.string().min(1, 'Title is required').max(100, 'Title cannot exceed 100 characters'),
    slug: z.string().min(1, 'Slug is required'),
    images: z.array(z.string()).min(1, 'At least one image is required'),
    description: z.string().min(1, 'Description is required'),
    destinations: z.array(z.string()).min(1, 'At least one destination is required'),
    durationDays: z.number().refine(val => [3, 5, 7, 15, 30].includes(val), 'Duration must be one of: 3, 5, 7, 15, 30 days'),
    hotels: z.array(z.object({
      name: z.string().min(1, 'Hotel name is required'),
      stars: z.number().min(1, 'Stars must be at least 1').max(5, 'Stars cannot exceed 5'),
      city: z.string().min(1, 'Hotel city is required'),
    })),
    mealsIncluded: z.boolean(),
    transportOptions: z.array(z.enum(['bus', 'train', 'flight', 'private-car'])).min(1, 'At least one transport option is required'),
    guideAvailable: z.boolean(),
    basePrice: z.number().min(0, 'Base price cannot be negative'),
  }),
});

const updatePackageSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Package ID is required'),
  }),
  body: z.object({
    title: z.string().min(1, 'Title is required').max(100, 'Title cannot exceed 100 characters').optional(),
    slug: z.string().min(1, 'Slug is required').optional(),
    images: z.array(z.string()).min(1, 'At least one image is required').optional(),
    description: z.string().min(1, 'Description is required').optional(),
    destinations: z.array(z.string()).min(1, 'At least one destination is required').optional(),
    durationDays: z.number().refine(val => [3, 5, 7, 15, 30].includes(val), 'Duration must be one of: 3, 5, 7, 15, 30 days').optional(),
    hotels: z.array(z.object({
      name: z.string().min(1, 'Hotel name is required'),
      stars: z.number().min(1, 'Stars must be at least 1').max(5, 'Stars cannot exceed 5'),
      city: z.string().min(1, 'Hotel city is required'),
    })).optional(),
    mealsIncluded: z.boolean().optional(),
    transportOptions: z.array(z.enum(['bus', 'train', 'flight', 'private-car'])).min(1, 'At least one transport option is required').optional(),
    guideAvailable: z.boolean().optional(),
    basePrice: z.number().min(0, 'Base price cannot be negative').optional(),
  }),
});

const getPackagesSchema = z.object({
  query: z.object({
    duration: z.string().optional(),
    minPrice: z.string().transform(val => val ? Number(val) : undefined).optional(),
    maxPrice: z.string().transform(val => val ? Number(val) : undefined).optional(),
    guideIncluded: z.string().transform(val => val === 'true').optional(),
    search: z.string().optional(),
    page: z.string().transform(val => val ? Number(val) : 1).optional(),
    limit: z.string().transform(val => val ? Number(val) : 10).optional(),
  }),
});

export const getPackages = async (req: Request, res: Response): Promise<void> => {
  try {
    const { duration, minPrice, maxPrice, guideIncluded, search, page = 1, limit = 10 } = req.query;

    const filter: any = {};

    if (duration) {
      filter.durationDays = Number(duration);
    }

    if (minPrice || maxPrice) {
      filter.basePrice = {};
      if (minPrice) filter.basePrice.$gte = Number(minPrice);
      if (maxPrice) filter.basePrice.$lte = Number(maxPrice);
    }

    if (guideIncluded !== undefined) {
      filter.guideAvailable = guideIncluded;
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { destinations: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    
    const packages = await Package.find(filter)
      .skip(skip)
      .limit(Number(limit))
      .sort({ createdAt: -1 });

    const total = await Package.countDocuments(filter);

    res.json({
      packages,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit)),
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch packages' });
  }
};

export const getPackageById = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    const pkg = await Package.findById(id);
    if (!pkg) {
      res.status(404).json({ message: 'Package not found' });
      return;
    }

    res.json({ package: pkg });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch package' });
  }
};

export const createPackage = async (req: Request, res: Response): Promise<void> => {
  try {
    const packageData = req.body;
    
    const existingPackage = await Package.findOne({ slug: packageData.slug });
    if (existingPackage) {
      res.status(400).json({ message: 'Package with this slug already exists' });
      return;
    }

    const newPackage = await Package.create(packageData);
    res.status(201).json({
      message: 'Package created successfully',
      package: newPackage,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create package' });
  }
};

export const updatePackage = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (updateData.slug) {
      const existingPackage = await Package.findOne({ slug: updateData.slug, _id: { $ne: id } });
      if (existingPackage) {
        res.status(400).json({ message: 'Package with this slug already exists' });
        return;
      }
    }

    const updatedPackage = await Package.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!updatedPackage) {
      res.status(404).json({ message: 'Package not found' });
      return;
    }

    res.json({
      message: 'Package updated successfully',
      package: updatedPackage,
    });
  } catch (error) {
    res.status(500).json({ message: 'Failed to update package' });
  }
};

export const deletePackage = async (req: Request, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    
    const deletedPackage = await Package.findByIdAndDelete(id);
    if (!deletedPackage) {
      res.status(404).json({ message: 'Package not found' });
      return;
    }

    res.json({ message: 'Package deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete package' });
  }
};

export const packageValidation = {
  create: validate(createPackageSchema),
  update: validate(updatePackageSchema),
  getPackages: validate(getPackagesSchema),
};
