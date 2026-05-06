import { useMemo, useState } from 'react'
import { LocateFixed, Loader2, MapPinned } from 'lucide-react'
import { Helmet } from 'react-helmet-async'

import { calculateDeliveryPricingApiController } from '@/api/deliveryPricingApiController'
import { ThemeToggle } from '@/components/theme-toggle'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import type { FieldErrors, PriceBreakdown, RawCalculationInput } from '@/domain/types'
import { formatDistanceMeters, formatMoneyCents } from '@/lib/format'

const defaultValues: RawCalculationInput = {
  venueSlug: 'home-assignment-venue-helsinki',
  cartValue: '10.55',
  userLatitude: '60.17094',
  userLongitude: '24.93087',
}

function PriceRow({ label, value, rawValue }: { label: string; value: string; rawValue: number }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-sm font-semibold text-foreground" data-raw-value={rawValue}>
        {value}
      </span>
    </div>
  )
}

function App() {
  const [formValues, setFormValues] = useState<RawCalculationInput>(defaultValues)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [result, setResult] = useState<PriceBreakdown | null>(null)
  const [requestError, setRequestError] = useState<string | null>(null)
  const [requestErrorKind, setRequestErrorKind] = useState<
    'validation' | 'delivery_unavailable' | 'remote' | null
  >(null)
  const [isCalculating, setIsCalculating] = useState(false)
  const [isLocating, setIsLocating] = useState(false)

  const calculatedAt = useMemo(() => {
    if (!result) return null
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }, [result])

  function updateValue<K extends keyof RawCalculationInput>(key: K, value: RawCalculationInput[K]) {
    setFormValues((prev) => ({ ...prev, [key]: value }))
    setFieldErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  async function handleCalculate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setIsCalculating(true)
    setRequestError(null)
    setRequestErrorKind(null)
    setFieldErrors({})

    const response = await calculateDeliveryPricingApiController(formValues)

    if (response.ok) {
      setResult(response.data)
      setRequestErrorKind(null)
      setIsCalculating(false)
      return
    }

    if (response.error.fieldErrors) {
      setFieldErrors(response.error.fieldErrors)
    }

    setResult(null)
    setRequestError(response.error.message)
    setRequestErrorKind(response.error.kind)
    setIsCalculating(false)
  }

  function handleGetLocation() {
    if (!navigator.geolocation) {
      setRequestError('Geolocation is not supported in this browser.')
      return
    }

    setIsLocating(true)
    setRequestError(null)
    setRequestErrorKind(null)

    navigator.geolocation.getCurrentPosition(
      (position) => {
        updateValue('userLatitude', position.coords.latitude.toFixed(5))
        updateValue('userLongitude', position.coords.longitude.toFixed(5))
        setIsLocating(false)
      },
      (error) => {
        setRequestError(`Unable to fetch location: ${error.message}`)
        setRequestErrorKind('remote')
        setIsLocating(false)
      },
      { enableHighAccuracy: true, timeout: 8000 },
    )
  }

  function handleResetLocation() {
    updateValue('userLatitude', defaultValues.userLatitude)
    updateValue('userLongitude', defaultValues.userLongitude)
    setRequestError(null)
    setRequestErrorKind(null)
  }

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-background/70">
      <Helmet>
        <title>Delivery Order Price Calculator | SaaSking Assignment</title>
        <meta
          name="description"
          content="Calculate delivery fee, distance surcharge, and total order price using live venue data from the Home Assignment API."
        />
        <meta name="theme-color" content="#2962FF" />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Delivery Order Price Calculator" />
        <meta
          property="og:description"
          content="A polished React + TypeScript assignment app for delivery pricing calculations."
        />
        <meta property="og:image" content="https://saasking-dopc.netlify.app/logo-dopc.svg" />
        <meta property="og:url" content="https://saasking-dopc.netlify.app/" />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Delivery Order Price Calculator" />
        <meta
          name="twitter:description"
          content="Calculate delivery fee, surcharge, and total price with live venue pricing."
        />
        <meta name="twitter:image" content="https://saasking-dopc.netlify.app/logo-dopc.svg" />
        <link rel="canonical" href="https://saasking-dopc.netlify.app/" />
      </Helmet>
      <div className="h-1 w-full bg-gradient-to-r from-primary via-secondary to-primary" />
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-20 top-0 h-96 w-96 rounded-full bg-primary/20 blur-3xl dark:bg-primary/25" />
        <div className="absolute -right-24 top-24 h-96 w-96 rounded-full bg-secondary/20 blur-3xl dark:bg-secondary/15" />
      </div>

      <main className="mx-auto flex w-full max-w-[1120px] flex-1 flex-col px-4 py-3 sm:px-5 lg:px-6 lg:py-4">
        <header className="mb-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="mb-2 inline-flex items-center gap-2 rounded-full border border-border/80 bg-card/80 px-3 py-1 text-xs font-medium text-muted-foreground">
              <img src="/logo-dopc.svg" alt="DOPC logo" className="size-3.5 rounded-sm" />
              <MapPinned className="size-3.5" /> Delivery Order Price Calculator
            </p>
            <h1 className="text-xl font-semibold leading-tight tracking-tight sm:text-2xl lg:text-[2rem]">
              Estimate total delivery cost instantly
            </h1>
            <p className="mt-1 max-w-xl text-sm text-muted-foreground">
              Enter venue and customer coordinates to calculate surcharge, distance fee, and final payable total.
            </p>
          </div>
          <ThemeToggle />
        </header>

        <section className="grid gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <Card className="border-border/70 bg-card/85 shadow-xl shadow-blue-950/5 backdrop-blur md:max-h-[calc(100dvh-6.5rem)] md:overflow-auto">
            <CardHeader className="p-4 pb-2">
              <CardTitle>Order Inputs</CardTitle>
            </CardHeader>
            <CardContent className="p-4 pt-2">
              <form onSubmit={handleCalculate} className="space-y-3">
                <div className="space-y-2 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0">
                  <div className="space-y-2">
                  <Label htmlFor="venueSlug">Venue slug</Label>
                  <Input
                    id="venueSlug"
                    data-test-id="venueSlug"
                    className="h-9"
                    value={formValues.venueSlug}
                    onChange={(event) => updateValue('venueSlug', event.target.value)}
                    placeholder="home-assignment-venue-helsinki"
                    aria-invalid={Boolean(fieldErrors.venueSlug)}
                  />
                  {fieldErrors.venueSlug ? <p className="text-xs text-destructive">{fieldErrors.venueSlug}</p> : null}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cartValue">Cart value (EUR)</Label>
                  <Input
                    id="cartValue"
                    data-test-id="cartValue"
                    className="h-9"
                    value={formValues.cartValue}
                    onChange={(event) => updateValue('cartValue', event.target.value)}
                    placeholder="10.55"
                    inputMode="decimal"
                    aria-invalid={Boolean(fieldErrors.cartValue)}
                  />
                  {fieldErrors.cartValue ? <p className="text-xs text-destructive">{fieldErrors.cartValue}</p> : null}
                </div>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="userLatitude">User latitude</Label>
                    <Input
                      id="userLatitude"
                      data-test-id="userLatitude"
                      className="h-9"
                      value={formValues.userLatitude}
                      onChange={(event) => updateValue('userLatitude', event.target.value)}
                      placeholder="60.17094"
                      inputMode="decimal"
                      aria-invalid={Boolean(fieldErrors.userLatitude)}
                    />
                    {fieldErrors.userLatitude ? <p className="text-xs text-destructive">{fieldErrors.userLatitude}</p> : null}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="userLongitude">User longitude</Label>
                    <Input
                      id="userLongitude"
                      data-test-id="userLongitude"
                      className="h-9"
                      value={formValues.userLongitude}
                      onChange={(event) => updateValue('userLongitude', event.target.value)}
                      placeholder="24.93087"
                      inputMode="decimal"
                      aria-invalid={Boolean(fieldErrors.userLongitude)}
                    />
                    {fieldErrors.userLongitude ? (
                      <p className="text-xs text-destructive">{fieldErrors.userLongitude}</p>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full sm:w-auto"
                    onClick={handleGetLocation}
                    disabled={isLocating}
                    data-test-id="getLocation"
                  >
                    {isLocating ? <Loader2 className="mr-2 size-4 animate-spin" /> : <LocateFixed className="mr-2 size-4" />}
                    Get location
                  </Button>

                  <Button
                    type="submit"
                    className="w-full border border-primary/80 bg-primary text-primary-foreground shadow-md shadow-primary/30 hover:translate-y-[-1px] hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/35 sm:flex-1"
                    disabled={isCalculating}
                    data-test-id="calculateDeliveryPrice"
                  >
                    {isCalculating ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
                    Calculate delivery price
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card className="border-border/70 bg-card/90 shadow-xl shadow-blue-950/5 md:max-h-[calc(100dvh-6.5rem)] md:overflow-auto">
            <CardHeader className="p-4 pb-2">
              <CardTitle>Price Breakdown</CardTitle>
              <CardDescription>
                Values are formatted for users and include raw attributes for automated tests.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 p-4 pt-2">
              {requestError ? (
                <div className="space-y-2">
                  <Alert className="border-destructive/40 bg-destructive/5">
                    <AlertTitle>Calculation issue</AlertTitle>
                    <AlertDescription>{requestError}</AlertDescription>
                  </Alert>
                  {requestErrorKind === 'delivery_unavailable' ? (
                    <Button type="button" variant="outline" className="w-full" onClick={handleResetLocation}>
                      Reset location
                    </Button>
                  ) : null}
                </div>
              ) : null}

              {result ? (
                <div className="space-y-3">
                  <PriceRow label="Cart value" value={`${formatMoneyCents(result.cartValue)} EUR`} rawValue={result.cartValue} />
                  <Separator />
                  <PriceRow
                    label="Small order surcharge"
                    value={`${formatMoneyCents(result.smallOrderSurcharge)} EUR`}
                    rawValue={result.smallOrderSurcharge}
                  />
                  <Separator />
                  <PriceRow label="Delivery fee" value={`${formatMoneyCents(result.deliveryFee)} EUR`} rawValue={result.deliveryFee} />
                  <Separator />
                  <PriceRow
                    label="Delivery distance"
                    value={formatDistanceMeters(result.deliveryDistance)}
                    rawValue={result.deliveryDistance}
                  />
                  <Separator />
                  <div className="rounded-lg bg-accent/40 p-3">
                    <PriceRow label="Total price" value={`${formatMoneyCents(result.totalPrice)} EUR`} rawValue={result.totalPrice} />
                  </div>
                  {calculatedAt ? <p className="text-xs text-muted-foreground">Updated at {calculatedAt}</p> : null}
                </div>
              ) : (
                <p className="rounded-lg border border-dashed border-border/70 bg-muted/30 p-5 text-sm text-muted-foreground">
                  Run a calculation to see the delivery fee, surcharge, and total price.
                </p>
              )}
            </CardContent>
          </Card>
        </section>
      </main>
      <footer className="mt-3 border-t border-border/60 bg-card/40 px-4 py-2 text-xs text-muted-foreground backdrop-blur sm:px-6">
        <div className="mx-auto flex w-full max-w-[1120px] items-center justify-between">
          <span>Delivery Order Price Calculator</span>
          <span className="hidden sm:inline">React + TypeScript • Assignment Build</span>
        </div>
      </footer>
      <div className="h-1 w-full bg-gradient-to-r from-secondary via-primary to-secondary" />
    </div>
  )
}

export default App
