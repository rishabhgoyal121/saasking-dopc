import { DeliveryUnavailableError } from '@/domain/errors'
import type {
  DistanceRange,
  ParsedCalculationInput,
  PriceBreakdown,
  VenuePricingData,
} from '@/domain/types'

function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
}

export function calculateStraightLineDistanceMeters(
  latitudeA: number,
  longitudeA: number,
  latitudeB: number,
  longitudeB: number,
): number {
  const earthRadiusMeters = 6_371_000
  const dLat = degreesToRadians(latitudeB - latitudeA)
  const dLon = degreesToRadians(longitudeB - longitudeA)

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(degreesToRadians(latitudeA)) *
      Math.cos(degreesToRadians(latitudeB)) *
      Math.sin(dLon / 2) ** 2

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return Math.round(earthRadiusMeters * c)
}

export function calculateSmallOrderSurcharge(
  orderMinimumNoSurcharge: number,
  cartValueCents: number,
): number {
  return Math.max(orderMinimumNoSurcharge - cartValueCents, 0)
}

function resolveDistanceRange(distanceRanges: DistanceRange[], distanceMeters: number): DistanceRange {
  const found = distanceRanges.find((range) => {
    const withinLowerBound = distanceMeters >= range.min
    const withinUpperBound = range.max === 0 ? true : distanceMeters < range.max
    return withinLowerBound && withinUpperBound
  })

  if (!found) {
    throw new DeliveryUnavailableError('Delivery range could not be resolved for this venue.')
  }

  if (found.max === 0 && distanceMeters >= found.min) {
    throw new DeliveryUnavailableError(
      `Delivery is not possible for distance ${distanceMeters}m (limit reached at ${found.min}m).`,
    )
  }

  return found
}

export function calculateDeliveryFee(
  basePrice: number,
  range: DistanceRange,
  distanceMeters: number,
): number {
  return basePrice + range.a + Math.round((range.b * distanceMeters) / 10)
}

export function calculatePriceBreakdown(
  input: ParsedCalculationInput,
  venuePricing: VenuePricingData,
): PriceBreakdown {
  const deliveryDistance = calculateStraightLineDistanceMeters(
    input.userLatitude,
    input.userLongitude,
    venuePricing.venueLatitude,
    venuePricing.venueLongitude,
  )

  const selectedRange = resolveDistanceRange(venuePricing.distanceRanges, deliveryDistance)

  const smallOrderSurcharge = calculateSmallOrderSurcharge(
    venuePricing.orderMinimumNoSurcharge,
    input.cartValueCents,
  )

  const deliveryFee = calculateDeliveryFee(venuePricing.basePrice, selectedRange, deliveryDistance)

  return {
    cartValue: input.cartValueCents,
    smallOrderSurcharge,
    deliveryFee,
    deliveryDistance,
    totalPrice: input.cartValueCents + smallOrderSurcharge + deliveryFee,
  }
}
