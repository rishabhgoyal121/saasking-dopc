import { calculatePriceBreakdown } from '@/domain/calculator'
import type { ParsedCalculationInput, PriceBreakdown } from '@/domain/types'
import { VenueService } from '@/services/venueService'

type CoreDependencies = {
  venueService: VenueService
}

const defaultDependencies: CoreDependencies = {
  venueService: new VenueService(),
}

export async function calculateDeliveryPricingCoreController(
  input: ParsedCalculationInput,
  dependencies: CoreDependencies = defaultDependencies,
): Promise<PriceBreakdown> {
  const venuePricingData = await dependencies.venueService.getVenuePricingData(input.venueSlug)
  return calculatePriceBreakdown(input, venuePricingData)
}
