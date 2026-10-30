import type { TourInterest } from "@/types";

/** Same planning model the trip calculator uses on the homepage. */
export function estimateUsd(
  nights: number,
  guests: number,
  interests: TourInterest[]
) {
  const hotelPerNight = 210;
  const driverPerDay = 160;
  const guideDays = Math.max(1, nights - 1);
  const interestPremium = interests.length * 45;
  const perPerson =
    hotelPerNight * nights * 0.55 +
    (driverPerDay * nights + 95 * guideDays + 180 + interestPremium * nights) /
      Math.max(guests, 1);
  const total = perPerson * guests;
  return { perPerson: Math.round(perPerson), total: Math.round(total) };
}
