import { RemoteDataError } from '@/domain/errors'
import type { DistanceRange, VenuePricingData } from '@/domain/types'
import { HomeAssignmentApiDataSource } from '@/services/homeAssignmentApiDataSource'

type UnknownRecord = Record<string, unknown>

type VenueDataSource = {
  getVenueStatic: (venueSlug: string) => Promise<UnknownRecord>
  getVenueDynamic: (venueSlug: string) => Promise<UnknownRecord>
}

function asRecord(value: unknown, fieldName: string): UnknownRecord {
  if (!value || typeof value !== 'object') {
    throw new RemoteDataError(`Invalid shape for field: ${fieldName}`)
  }

  return value as UnknownRecord
}

function asNumber(value: unknown, fieldName: string): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new RemoteDataError(`Expected numeric field: ${fieldName}`)
  }

  return value
}

function parseDistanceRanges(value: unknown): DistanceRange[] {
  if (!Array.isArray(value)) {
    throw new RemoteDataError('distance_ranges must be an array.')
  }

  return value.map((range, index) => {
    const rangeRecord = asRecord(range, `distance_ranges[${index}]`)
    return {
      min: asNumber(rangeRecord.min, `distance_ranges[${index}].min`),
      max: asNumber(rangeRecord.max, `distance_ranges[${index}].max`),
      a: asNumber(rangeRecord.a, `distance_ranges[${index}].a`),
      b: asNumber(rangeRecord.b, `distance_ranges[${index}].b`),
    }
  })
}

export class VenueService {
  private readonly dataSource: VenueDataSource

  constructor(dataSource: VenueDataSource = new HomeAssignmentApiDataSource()) {
    this.dataSource = dataSource
  }

  async getVenuePricingData(venueSlug: string): Promise<VenuePricingData> {
    const [staticPayload, dynamicPayload] = await Promise.all([
      this.dataSource.getVenueStatic(venueSlug),
      this.dataSource.getVenueDynamic(venueSlug),
    ])

    const staticVenueRaw = asRecord(staticPayload.venue_raw, 'venue_raw(static)')
    const location = asRecord(staticVenueRaw.location, 'venue_raw.location')
    const coordinates = location.coordinates

    if (!Array.isArray(coordinates) || coordinates.length < 2) {
      throw new RemoteDataError('Invalid venue coordinates array.')
    }

    const venueLongitude = asNumber(coordinates[0], 'venue_raw.location.coordinates[0]')
    const venueLatitude = asNumber(coordinates[1], 'venue_raw.location.coordinates[1]')

    const dynamicVenueRaw = asRecord(dynamicPayload.venue_raw, 'venue_raw(dynamic)')
    const deliverySpecs = asRecord(dynamicVenueRaw.delivery_specs, 'venue_raw.delivery_specs')
    const deliveryPricing = asRecord(
      deliverySpecs.delivery_pricing,
      'venue_raw.delivery_specs.delivery_pricing',
    )

    return {
      venueLatitude,
      venueLongitude,
      orderMinimumNoSurcharge: asNumber(
        deliverySpecs.order_minimum_no_surcharge,
        'order_minimum_no_surcharge',
      ),
      basePrice: asNumber(deliveryPricing.base_price, 'delivery_pricing.base_price'),
      distanceRanges: parseDistanceRanges(deliveryPricing.distance_ranges),
    }
  }
}
