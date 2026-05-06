import { describe, expect, it } from 'vitest'

import {
  calculatePriceBreakdown,
  calculateStraightLineDistanceMeters,
} from '@/domain/calculator'
import { DeliveryUnavailableError } from '@/domain/errors'

describe('calculateStraightLineDistanceMeters', () => {
  it('returns 0 for same coordinates', () => {
    expect(calculateStraightLineDistanceMeters(60, 24, 60, 24)).toBe(0)
  })
})

describe('calculatePriceBreakdown', () => {
  it('calculates totals using selected range', () => {
    const result = calculatePriceBreakdown(
      {
        venueSlug: 'home-assignment-venue-helsinki',
        cartValueCents: 1000,
        userLatitude: 60.17094,
        userLongitude: 24.93087,
      },
      {
        venueLatitude: 60.17000,
        venueLongitude: 24.93100,
        orderMinimumNoSurcharge: 1000,
        basePrice: 199,
        distanceRanges: [
          { min: 0, max: 500, a: 0, b: 0 },
          { min: 500, max: 1000, a: 100, b: 1 },
          { min: 1000, max: 0, a: 0, b: 0 },
        ],
      },
    )

    expect(result.cartValue).toBe(1000)
    expect(result.smallOrderSurcharge).toBe(0)
    expect(result.deliveryFee).toBeGreaterThanOrEqual(199)
    expect(result.totalPrice).toBe(result.cartValue + result.smallOrderSurcharge + result.deliveryFee)
  })

  it('throws when delivery is unavailable', () => {
    expect(() =>
      calculatePriceBreakdown(
        {
          venueSlug: 'home-assignment-venue-helsinki',
          cartValueCents: 1000,
          userLatitude: 60.17094,
          userLongitude: 24.93087,
        },
        {
          venueLatitude: 61.17094,
          venueLongitude: 25.93087,
          orderMinimumNoSurcharge: 1000,
          basePrice: 199,
          distanceRanges: [
            { min: 0, max: 500, a: 0, b: 0 },
            { min: 500, max: 0, a: 0, b: 0 },
          ],
        },
      ),
    ).toThrow(DeliveryUnavailableError)
  })
})
