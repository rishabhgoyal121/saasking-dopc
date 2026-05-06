import { MoonStar, SunMedium } from 'lucide-react'
import { useTheme } from 'next-themes'

import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/80 px-3 py-2 backdrop-blur">
      <SunMedium className="size-4 text-muted-foreground" aria-hidden="true" />
      <Switch
        id="theme-switch"
        checked={isDark}
        onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
        aria-label="Toggle theme"
      />
      <MoonStar className="size-4 text-muted-foreground" aria-hidden="true" />
      <Label htmlFor="theme-switch" className="sr-only">
        Toggle theme
      </Label>
    </div>
  )
}
