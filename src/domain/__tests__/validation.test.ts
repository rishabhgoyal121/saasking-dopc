import { describe, expect, it } from 'vitest'

import { ValidationError } from '@/domain/errors'
import { parseCalculationInput } from '@/domain/validation'

describe('parseCalculationInput', () => {
  it('parses valid input into normalized domain object', () => {
    const parsed = parseCalculationInput({
      venueSlug: ' home-assignment-venue-helsinki ',
      cartValue: '10.55',
      userLatitude: '60.17094',
      userLongitude: '24.93087',
    })

    expect(parsed).toEqual({
      venueSlug: 'home-assignment-venue-helsinki',
      cartValueCents: 1055,
      userLatitude: 60.17094,
      userLongitude: 24.93087,
    })
  })

  it('throws field-level validation errors for invalid cart value', () => {
    expect(() =>
      parseCalculationInput({
        venueSlug: 'home-assignment-venue-helsinki',
        cartValue: '10.555',
        userLatitude: '60.17094',
        userLongitude: '24.93087',
      }),
    ).toThrow(ValidationError)
  })

  it('throws when latitude or longitude is empty', () => {
    expect(() =>
      parseCalculationInput({
        venueSlug: 'home-assignment-venue-helsinki',
        cartValue: '10.55',
        userLatitude: '',
        userLongitude: '24.93087',
      }),
    ).toThrow(ValidationError)

    expect(() =>
      parseCalculationInput({
        venueSlug: 'home-assignment-venue-helsinki',
        cartValue: '10.55',
        userLatitude: '60.17094',
        userLongitude: '',
      }),
    ).toThrow(ValidationError)
  })
})
