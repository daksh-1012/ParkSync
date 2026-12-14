const clamp = (value) => Math.max(0, Math.min(1, value));

export function haversineDistanceKm([lon1, lat1], [lon2, lat2]) {
  const radians = (degrees) => degrees * Math.PI / 180;
  const deltaLat = radians(lat2 - lat1);
  const deltaLon = radians(lon2 - lon1);
  const a = Math.sin(deltaLat / 2) ** 2 + Math.cos(radians(lat1)) * Math.cos(radians(lat2)) * Math.sin(deltaLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function rankFacilities(facilities, { origin, vehicleCategory, maxPricePaise } = {}) {
  const candidates = facilities.filter((facility) => {
    const capacity = facility.capacities?.[vehicleCategory] ?? 0;
    const occupied = facility.currentOccupancy?.[vehicleCategory] ?? 0;
    return facility.status === 'approved' && facility.isActive !== false && capacity > occupied && (!maxPricePaise || (facility.pricing?.[vehicleCategory]?.hourlyPaise ?? Infinity) <= maxPricePaise);
  });
  if (!candidates.length) return [];
  const distances = candidates.map((facility) => haversineDistanceKm(origin, facility.location.coordinates));
  const prices = candidates.map((facility) => facility.pricing[vehicleCategory].hourlyPaise);
  const maxDistance = Math.max(...distances, 0.001);
  const maxPrice = Math.max(...prices, 1);
  return candidates.map((facility, index) => {
    const distanceScore = clamp(1 - distances[index] / maxDistance);
    const affordabilityScore = clamp(1 - prices[index] / maxPrice);
    const capacity = facility.capacities[vehicleCategory];
    const available = capacity - (facility.currentOccupancy?.[vehicleCategory] ?? 0);
    const availabilityScore = clamp(available / capacity);
    const ratingScore = clamp((facility.averageRating ?? 0) / 5);
    const score = distanceScore * 0.35 + affordabilityScore * 0.25 + availabilityScore * 0.3 + ratingScore * 0.1;
    return { facility, straightLineDistanceKm: Number(distances[index].toFixed(2)), availableCapacity: available, estimatedHourlyPricePaise: prices[index], score: Number(score.toFixed(4)), components: { distance: Number(distanceScore.toFixed(4)), affordability: Number(affordabilityScore.toFixed(4)), availability: Number(availabilityScore.toFixed(4)), rating: Number(ratingScore.toFixed(4)) }, reasons: [`${available} ${vehicleCategory === 'car' ? 'car' : 'two-wheeler'} spaces currently available`, `₹${(prices[index] / 100).toFixed(2)} per hour`, `${distances[index].toFixed(1)} km straight-line distance`, `${(facility.averageRating ?? 0).toFixed(1)}★ facility rating`] };
  }).sort((left, right) => right.score - left.score);
}

