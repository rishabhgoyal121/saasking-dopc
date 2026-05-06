const moneyFormatter = new Intl.NumberFormat('en-FI', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function formatMoneyCents(cents: number): string {
  return moneyFormatter.format(cents / 100)
}

export function formatDistanceMeters(distance: number): string {
  return `${distance} m`
}
