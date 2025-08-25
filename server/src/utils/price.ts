import { IPackage } from '../models/Package';

export interface PriceCalculationInput {
  travelers: number;
  transport: 'bus' | 'train' | 'flight' | 'private-car';
  guide: boolean;
}

export interface PriceBreakdown {
  base: number;
  transport: number;
  guide: number;
  total: number;
}

const TRANSPORT_MULTIPLIERS = {
  bus: 1.0,
  train: 1.1,
  flight: 1.6,
  'private-car': 1.35,
} as const;

const GUIDE_FEE_PER_DAY = 1000; // INR

export const computePrice = (
  pkg: IPackage,
  { travelers, transport, guide }: PriceCalculationInput
): PriceBreakdown => {
  const basePrice = pkg.basePrice * travelers;
  const transportMultiplier = TRANSPORT_MULTIPLIERS[transport];
  const transportPrice = Math.round(basePrice * (transportMultiplier - 1));
  
  const guideFee = guide ? GUIDE_FEE_PER_DAY * pkg.durationDays : 0;
  
  const total = Math.round(basePrice * transportMultiplier + guideFee);
  
  return {
    base: basePrice,
    transport: transportPrice,
    guide: guideFee,
    total,
  };
};
