export type RawCalculationInput = {
  venueSlug: string
  cartValue: string
  userLatitude: string
  userLongitude: string
}

export type ParsedCalculationInput = {
  venueSlug: string
  cartValueCents: number
  userLatitude: number
  userLongitude: number
}

export type DistanceRange = {
  min: number
  max: number
  a: number
  b: number
}

export type VenuePricingData = {
  venueLatitude: number
  venueLongitude: number
  orderMinimumNoSurcharge: number
  basePrice: number
  distanceRanges: DistanceRange[]
}

export type PriceBreakdown = {
  cartValue: number
  smallOrderSurcharge: number
  deliveryFee: number
  deliveryDistance: number
  totalPrice: number
}

export type FieldErrors = Partial<Record<keyof RawCalculationInput, string>>
