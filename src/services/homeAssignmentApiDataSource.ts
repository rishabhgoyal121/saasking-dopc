import { RemoteDataError } from '@/domain/errors'

const BASE_URL =
  import.meta.env.VITE_HOME_ASSIGNMENT_API_BASE_URL || '/home-assignment-api/v1/venues'

type UnknownRecord = Record<string, unknown>
const MAX_ATTEMPTS = 3

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms)
  })
}

async function fetchJson(endpoint: string): Promise<UnknownRecord> {
  try {
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
      const response = await fetch(endpoint)
      if (response.ok) {
        const payload = (await response.json()) as unknown
        if (!payload || typeof payload !== 'object') {
          throw new RemoteDataError('Remote API returned invalid JSON payload.')
        }

        return payload as UnknownRecord
      }

      const isServerError = response.status >= 500
      const canRetry = isServerError && attempt < MAX_ATTEMPTS
      if (canRetry) {
        await wait(250 * attempt)
        continue
      }

      if (response.status === 503) {
        throw new RemoteDataError(
          'Home Assignment API is temporarily unavailable (503). Please try again in a moment.',
        )
      }

      throw new RemoteDataError(`Remote API request failed with status ${response.status}.`)
    }

    throw new RemoteDataError('Remote API request failed after retry attempts.')
  } catch (error) {
    if (error instanceof RemoteDataError) {
      throw error
    }

    throw new RemoteDataError(
      'Unable to reach the Home Assignment API. Check your network connection and try again.',
    )
  }
}

export class HomeAssignmentApiDataSource {
  async getVenueStatic(venueSlug: string): Promise<UnknownRecord> {
    return fetchJson(`${BASE_URL}/${venueSlug}/static`)
  }

  async getVenueDynamic(venueSlug: string): Promise<UnknownRecord> {
    return fetchJson(`${BASE_URL}/${venueSlug}/dynamic`)
  }
}
