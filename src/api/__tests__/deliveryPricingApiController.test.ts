import { describe, expect, it, vi } from 'vitest'

import { calculateDeliveryPricingApiController } from '@/api/deliveryPricingApiController'
import * as coreController from '@/core/deliveryPricingCoreController'

describe('calculateDeliveryPricingApiController', () => {
  it('returns validation response when input is invalid', async () => {
    const response = await calculateDeliveryPricingApiController({
      venueSlug: '',
      cartValue: '10',
      userLatitude: '60',
      userLongitude: '24',
    })

    expect(response.ok).toBe(false)
    if (!response.ok) {
      expect(response.error.kind).toBe('validation')
      expect(response.error.fieldErrors?.venueSlug).toBeDefined()
    }
  })

  it('returns success response when core controller succeeds', async () => {
    vi.spyOn(coreController, 'calculateDeliveryPricingCoreController').mockResolvedValueOnce({
      cartValue: 1000,
      smallOrderSurcharge: 0,
      deliveryFee: 190,
      deliveryDistance: 177,
      totalPrice: 1190,
    })

    const response = await calculateDeliveryPricingApiController({
      venueSlug: 'home-assignment-venue-helsinki',
      cartValue: '10.00',
      userLatitude: '60.17094',
      userLongitude: '24.93087',
    })

    expect(response.ok).toBe(true)
    if (response.ok) {
      expect(response.data.totalPrice).toBe(1190)
    }
  })
})
