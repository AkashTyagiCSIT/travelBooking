import mongoose, { Document, Schema } from 'mongoose';

export interface IHotel {
  name: string;
  stars: number;
  city: string;
}

export interface IPackage extends Document {
  title: string;
  slug: string;
  images: string[];
  description: string;
  destinations: string[];
  durationDays: number;
  hotels: IHotel[];
  mealsIncluded: boolean;
  transportOptions: ('bus' | 'train' | 'flight' | 'private-car')[];
  guideAvailable: boolean;
  basePrice: number;
  createdAt: Date;
  updatedAt: Date;
}

const hotelSchema = new Schema<IHotel>({
  name: {
    type: String,
    required: [true, 'Hotel name is required'],
    trim: true
  },
  stars: {
    type: Number,
    required: [true, 'Hotel stars are required'],
    min: [1, 'Stars must be at least 1'],
    max: [5, 'Stars cannot exceed 5']
  },
  city: {
    type: String,
    required: [true, 'Hotel city is required'],
    trim: true
  }
});

const packageSchema = new Schema<IPackage>({
  title: {
    type: String,
    required: [true, 'Package title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  slug: {
    type: String,
    required: [true, 'Package slug is required'],
    unique: true,
    lowercase: true,
    trim: true
  },
  images: [{
    type: String,
    required: [true, 'At least one image is required']
  }],
  description: {
    type: String,
    required: [true, 'Package description is required'],
    trim: true
  },
  destinations: [{
    type: String,
    required: [true, 'At least one destination is required'],
    trim: true
  }],
  durationDays: {
    type: Number,
    required: [true, 'Duration is required'],
    enum: [3, 5, 7, 15, 30],
    message: 'Duration must be one of: 3, 5, 7, 15, 30 days'
  },
  hotels: [hotelSchema],
  mealsIncluded: {
    type: Boolean,
    default: false
  },
  transportOptions: [{
    type: String,
    enum: ['bus', 'train', 'flight', 'private-car'],
    required: [true, 'At least one transport option is required']
  }],
  guideAvailable: {
    type: Boolean,
    default: false
  },
  basePrice: {
    type: Number,
    required: [true, 'Base price is required'],
    min: [0, 'Price cannot be negative']
  }
}, {
  timestamps: true
});

packageSchema.index({ slug: 1 });
packageSchema.index({ destinations: 1 });
packageSchema.index({ durationDays: 1 });
packageSchema.index({ basePrice: 1 });

export default mongoose.model<IPackage>('Package', packageSchema);
