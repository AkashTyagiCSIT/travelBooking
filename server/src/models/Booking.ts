import mongoose, { Document, Schema, Types } from 'mongoose';

export interface IPriceBreakdown {
  base: number;
  transport: number;
  guide: number;
  total: number;
}

export interface IBooking extends Document {
  user: Types.ObjectId;
  pkg: Types.ObjectId;
  startDate: Date;
  travelers: number;
  transport: 'bus' | 'train' | 'flight' | 'private-car';
  guide: boolean;
  status: 'Pending' | 'Confirmed' | 'Cancelled';
  priceBreakdown: IPriceBreakdown;
  paymentStatus: 'unpaid' | 'paid' | 'refunded';
  createdAt: Date;
  updatedAt: Date;
}

const priceBreakdownSchema = new Schema<IPriceBreakdown>({
  base: {
    type: Number,
    required: true,
    min: 0
  },
  transport: {
    type: Number,
    required: true,
    min: 0
  },
  guide: {
    type: Number,
    required: true,
    min: 0
  },
  total: {
    type: Number,
    required: true,
    min: 0
  }
});

const bookingSchema = new Schema<IBooking>({
  user: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User is required']
  },
  pkg: {
    type: Schema.Types.ObjectId,
    ref: 'Package',
    required: [true, 'Package is required']
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required'],
    validate: {
      validator: function(value: Date) {
        return value > new Date();
      },
      message: 'Start date must be in the future'
    }
  },
  travelers: {
    type: Number,
    required: [true, 'Number of travelers is required'],
    min: [1, 'At least one traveler is required'],
    max: [20, 'Maximum 20 travelers allowed']
  },
  transport: {
    type: String,
    enum: ['bus', 'train', 'flight', 'private-car'],
    required: [true, 'Transport option is required']
  },
  guide: {
    type: Boolean,
    default: false
  },
  status: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Cancelled'],
    default: 'Pending'
  },
  priceBreakdown: {
    type: priceBreakdownSchema,
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['unpaid', 'paid', 'refunded'],
    default: 'unpaid'
  }
}, {
  timestamps: true
});

bookingSchema.index({ user: 1, createdAt: -1 });
bookingSchema.index({ pkg: 1, startDate: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ paymentStatus: 1 });

export default mongoose.model<IBooking>('Booking', bookingSchema);
