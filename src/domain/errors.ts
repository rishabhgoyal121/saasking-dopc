import type { FieldErrors } from '@/domain/types'

export class ValidationError extends Error {
  public readonly fieldErrors: FieldErrors

  constructor(message: string, fieldErrors: FieldErrors = {}) {
    super(message)
    this.name = 'ValidationError'
    this.fieldErrors = fieldErrors
  }
}

export class DeliveryUnavailableError extends Error {
  constructor(message = 'Delivery is not available for this distance.') {
    super(message)
    this.name = 'DeliveryUnavailableError'
  }
}

export class RemoteDataError extends Error {
  constructor(message = 'Unable to fetch venue pricing data.') {
    super(message)
    this.name = 'RemoteDataError'
  }
}
