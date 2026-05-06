import { fireEvent, render, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import App from '@/App'
import { calculateDeliveryPricingApiController } from '@/api/deliveryPricingApiController'
import { ThemeProvider } from '@/components/theme-provider'

vi.mock('@/api/deliveryPricingApiController', () => ({
  calculateDeliveryPricingApiController: vi.fn(),
}))

const mockedCalculate = vi.mocked(calculateDeliveryPricingApiController)

function renderApp() {
  return render(
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <App />
    </ThemeProvider>,
  )
}

describe('App', () => {
  beforeEach(() => {
    mockedCalculate.mockReset()
  })

  it('renders required fields and output raw values', async () => {
    mockedCalculate.mockResolvedValueOnce({
      ok: true,
      data: {
        cartValue: 1000,
        smallOrderSurcharge: 0,
        deliveryFee: 190,
        deliveryDistance: 177,
        totalPrice: 1190,
      },
    })

    const { container } = renderApp()

    expect(container.querySelector('[data-test-id="venueSlug"]')).toBeInTheDocument()
    expect(container.querySelector('[data-test-id="cartValue"]')).toBeInTheDocument()
    expect(container.querySelector('[data-test-id="userLatitude"]')).toBeInTheDocument()
    expect(container.querySelector('[data-test-id="userLongitude"]')).toBeInTheDocument()
    expect(container.querySelector('[data-test-id="getLocation"]')).toBeInTheDocument()
    expect(container.querySelector('[data-test-id="calculateDeliveryPrice"]')).toBeInTheDocument()

    const calculateButton = container.querySelector('[data-test-id="calculateDeliveryPrice"]')
    expect(calculateButton).toBeInTheDocument()
    fireEvent.click(calculateButton as HTMLElement)

    await waitFor(() => {
      expect(container.querySelector('[data-raw-value="1190"]')).toBeInTheDocument()
      expect(container.querySelector('[data-raw-value="177"]')).toBeInTheDocument()
    })
  })

  it('clears stale result when a recalculation fails', async () => {
    mockedCalculate
      .mockResolvedValueOnce({
        ok: true,
        data: {
          cartValue: 1000,
          smallOrderSurcharge: 0,
          deliveryFee: 190,
          deliveryDistance: 177,
          totalPrice: 1190,
        },
      })
      .mockResolvedValueOnce({
        ok: false,
        error: {
          kind: 'delivery_unavailable',
          message: 'Delivery is not possible for this distance.',
        },
      })

    const { container } = renderApp()
    const calculateButton = container.querySelector('[data-test-id="calculateDeliveryPrice"]')
    expect(calculateButton).toBeInTheDocument()

    fireEvent.click(calculateButton as HTMLElement)

    await waitFor(() => {
      expect(container.querySelector('[data-raw-value="1190"]')).toBeInTheDocument()
    })

    fireEvent.click(calculateButton as HTMLElement)

    await waitFor(() => {
      expect(container.querySelector('[role="alert"]')).toBeInTheDocument()
      expect(container.querySelector('[data-raw-value="1190"]')).not.toBeInTheDocument()
    })
  })
})
