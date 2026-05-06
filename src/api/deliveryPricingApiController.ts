import {
  DeliveryUnavailableError,
  RemoteDataError,
  ValidationError,
} from '@/domain/errors'
import type {
  FieldErrors,
  PriceBreakdown,
  RawCalculationInput,
} from '@/domain/types'
import { parseCalculationInput } from '@/domain/validation'
import { calculateDeliveryPricingCoreController } from '@/core/deliveryPricingCoreController'

type SuccessResponse = {
  ok: true
  data: PriceBreakdown
}

type ErrorResponse = {
  ok: false
  error: {
    kind: 'validation' | 'delivery_unavailable' | 'remote'
    message: string
    fieldErrors?: FieldErrors
  }
}

export type DeliveryPricingResponse = SuccessResponse | ErrorResponse

export async function calculateDeliveryPricingApiController(
  rawInput: RawCalculationInput,
): Promise<DeliveryPricingResponse> {
  try {
    const parsedInput = parseCalculationInput(rawInput)
    const data = await calculateDeliveryPricingCoreController(parsedInput)

    return {
      ok: true,
      data,
    }
  } catch (error) {
    if (error instanceof ValidationError) {
      return {
        ok: false,
        error: {
          kind: 'validation',
          message: error.message,
          fieldErrors: error.fieldErrors,
        },
      }
    }

    if (error instanceof DeliveryUnavailableError) {
      return {
        ok: false,
        error: {
          kind: 'delivery_unavailable',
          message: error.message,
        },
      }
    }

    if (error instanceof RemoteDataError) {
      return {
        ok: false,
        error: {
          kind: 'remote',
          message: error.message,
        },
      }
    }

    return {
      ok: false,
      error: {
        kind: 'remote',
        message: 'Unexpected error while calculating delivery price.',
      },
    }
  }
}
