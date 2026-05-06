import { ValidationError } from '@/domain/errors'
import type { ParsedCalculationInput, RawCalculationInput } from '@/domain/types'

const moneyRegex = /^\d+(\.\d{1,2})?$/

function parseCartValueToCents(cartValue: string): number {
  const normalized = cartValue.trim()
  if (!moneyRegex.test(normalized)) {
    throw new ValidationError('Cart value must be a valid EUR amount (for example: 10, 10.55).', {
      cartValue: 'Enter a valid amount using up to 2 decimals.',
    })
  }

  const asNumber = Number(normalized)
  if (!Number.isFinite(asNumber) || asNumber < 0) {
    throw new ValidationError('Cart value cannot be negative.', {
      cartValue: 'Cart value must be zero or greater.',
    })
  }

  return Math.round(asNumber * 100)
}

function parseLatitude(value: string): number {
  if (!value) {
    throw new ValidationError('Latitude is required.', {
      userLatitude: 'Please enter user latitude.',
    })
  }

  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed < -90 || parsed > 90) {
    throw new ValidationError('Latitude must be between -90 and 90.', {
      userLatitude: 'Enter a valid latitude between -90 and 90.',
    })
  }

  return parsed
}

function parseLongitude(value: string): number {
  if (!value) {
    throw new ValidationError('Longitude is required.', {
      userLongitude: 'Please enter user longitude.',
    })
  }

  const parsed = Number(value)
  if (!Number.isFinite(parsed) || parsed < -180 || parsed > 180) {
    throw new ValidationError('Longitude must be between -180 and 180.', {
      userLongitude: 'Enter a valid longitude between -180 and 180.',
    })
  }

  return parsed
}

export function parseCalculationInput(raw: RawCalculationInput): ParsedCalculationInput {
  const venueSlug = raw.venueSlug.trim()
  if (!venueSlug) {
    throw new ValidationError('Venue slug is required.', {
      venueSlug: 'Please enter a venue slug.',
    })
  }

  return {
    venueSlug,
    cartValueCents: parseCartValueToCents(raw.cartValue),
    userLatitude: parseLatitude(raw.userLatitude.trim()),
    userLongitude: parseLongitude(raw.userLongitude.trim()),
  }
}
