// src/components/admin/StatsCard.tsx
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

interface StatsCardProps {
  label:       string
  value:       string
  change?:     string
  changeType?: 'up' | 'down' | 'neutral'
  icon:        LucideIcon
  iconBg?:     string
}

export function StatsCard({
  label,
  value,
  change,
  changeType = 'neutral',
  icon: Icon,
  iconBg = '#e8f0fb',
}: StatsCardProps) {
  const changeColor =
    changeType === 'up'
      ? 'text-green-600'
      : changeType === 'down'
      ? 'text-red-500'
      : 'text-gray-400'

  const ChangeIcon =
    changeType === 'up' ? TrendingUp : changeType === 'down' ? TrendingDown : Minus

  return (
    <div className="bg-white border border-surface-border rounded p-4 relative overflow-hidden">
      {/* Icon */}
      <div
        className="absolute top-4 right-4 w-9 h-9 rounded flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: iconBg }}
      >
        <Icon className="w-4.5 h-4.5 text-brand" style={{ width: 18, height: 18 }} />
      </div>

      {/* Content */}
      <div className="pr-12">
        <p className="text-xs text-gray-500 font-medium mb-1">{label}</p>
        <p className="text-2xl font-bold text-gray-900 leading-none mb-2">{value}</p>
        {change && (
          <div className={`flex items-center gap-1 text-xs ${changeColor}`}>
            <ChangeIcon className="w-3 h-3" />
            <span>{change}</span>
          </div>
        )}
      </div>
    </div>
  )
}