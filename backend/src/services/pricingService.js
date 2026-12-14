const DEFAULT_MULTIPLIERS = [0.8, 1, 1.25, 1.5, 2];

export function validatePricing(pricing) {
  if (!pricing || !['fixed', 'dynamic'].includes(pricing.mode)) throw new Error('Pricing mode must be fixed or dynamic');
  if (!Number.isInteger(pricing.hourlyPaise) || pricing.hourlyPaise < 0) throw new Error('Hourly price must be a non-negative integer in paise');
  if (pricing.mode === 'dynamic' && (!Array.isArray(pricing.dynamicMultipliers) || pricing.dynamicMultipliers.length !== 5 || pricing.dynamicMultipliers.some((value) => typeof value !== 'number' || value <= 0))) throw new Error('Dynamic pricing requires five positive multipliers');
  return true;
}

export function occupancyMultiplier(occupancyRatio, multipliers = DEFAULT_MULTIPLIERS) {
  if (!Number.isFinite(occupancyRatio) || occupancyRatio < 0 || occupancyRatio > 1) throw new Error('Occupancy ratio must be between 0 and 1');
  if (occupancyRatio < 0.3) return multipliers[0];
  if (occupancyRatio < 0.6) return multipliers[1];
  if (occupancyRatio < 0.8) return multipliers[2];
  if (occupancyRatio < 0.9) return multipliers[3];
  return multipliers[4];
}

export function hourlyRatePaise(pricing, occupancyRatio = 0) {
  validatePricing(pricing);
  return pricing.mode === 'fixed' ? pricing.hourlyPaise : Math.round(pricing.hourlyPaise * occupancyMultiplier(occupancyRatio, pricing.dynamicMultipliers));
}

export function billingHours(startAt, endAt) {
  const milliseconds = new Date(endAt).getTime() - new Date(startAt).getTime();
  if (!Number.isFinite(milliseconds) || milliseconds <= 0) throw new Error('End time must be after start time');
  return Math.ceil(milliseconds / 3600000);
}

export function calculateEstimatedFee(startAt, endAt, ratePaise) {
  if (!Number.isInteger(ratePaise) || ratePaise < 0) throw new Error('Rate must be a non-negative integer in paise');
  return billingHours(startAt, endAt) * ratePaise;
}

export { DEFAULT_MULTIPLIERS };

