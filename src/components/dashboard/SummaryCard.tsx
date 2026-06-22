import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'

export type ColorScheme = 'amber' | 'red' | 'emerald' | 'blue'

interface SummaryCardProps {
  title: string
  value: number | string
  icon: LucideIcon
  colorScheme: ColorScheme
  description?: string
}

const colorSchemeClasses: Record<ColorScheme, { bg: string; text: string; badgeBg: string; badgeText: string }> = {
  amber: {
    bg: 'bg-white',
    text: 'text-zinc-900',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-600',
  },
  red: {
    bg: 'bg-white',
    text: 'text-zinc-900',
    badgeBg: 'bg-red-100',
    badgeText: 'text-red-600',
  },
  emerald: {
    bg: 'bg-white',
    text: 'text-zinc-900',
    badgeBg: 'bg-emerald-100',
    badgeText: 'text-emerald-600',
  },
  blue: {
    bg: 'bg-white',
    text: 'text-zinc-900',
    badgeBg: 'bg-blue-100',
    badgeText: 'text-blue-600',
  },
}

export default function SummaryCard({ title, value, icon: Icon, colorScheme, description }: SummaryCardProps) {
  const scheme = colorSchemeClasses[colorScheme]

  return (
    <div
      className={cn(
        'group relative overflow-hidden rounded-lg border border-zinc-200 bg-white p-6 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg',
        scheme.bg
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex flex-col gap-1">
          <span className="text-sm font-medium text-zinc-500">{title}</span>
          <span className={cn('text-3xl font-semibold tabular-nums tracking-tight', scheme.text)}>
            {value}
          </span>
          {description && (
            <span className="text-xs text-zinc-400 mt-1">{description}</span>
          )}
        </div>
        <div className={cn('flex h-12 w-12 items-center justify-center rounded-lg', scheme.badgeBg)}>
          <Icon className={cn('h-6 w-6', scheme.badgeText)} strokeWidth={1.75} />
        </div>
      </div>
    </div>
  )
}
