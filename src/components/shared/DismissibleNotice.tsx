// src/components/shared/DismissibleNotice.tsx
'use client'

import { useState } from 'react'
import { X } from 'lucide-react'

interface NoticeStyleMap {
  wrapper:  string
  icon:     string
  title:    string
  text:     string
  iconChar: string
}

export const NOTICE_STYLES: Record<string, NoticeStyleMap> = {
  INFO: {
    wrapper:  'bg-blue-50 border border-blue-200',
    icon:     'bg-brand text-white',
    title:    'text-blue-800',
    text:     'text-blue-900',
    iconChar: 'i',
  },
  WARNING: {
    wrapper:  'bg-yellow-50 border border-yellow-200',
    icon:     'bg-amber-500 text-white',
    title:    'text-amber-800',
    text:     'text-amber-900',
    iconChar: '!',
  },
  SUCCESS: {
    wrapper:  'bg-green-50 border border-green-200',
    icon:     'bg-green-600 text-white',
    title:    'text-green-800',
    text:     'text-green-900',
    iconChar: '✓',
  },
  URGENT: {
    wrapper:  'bg-red-50 border border-red-200',
    icon:     'bg-red-500 text-white',
    title:    'text-red-800',
    text:     'text-red-900',
    iconChar: '!',
  },
}

interface DismissibleNoticeProps {
  id:            string
  type:          string
  title:         string
  message:       string
  isDismissible: boolean
}

export function DismissibleNotice({
  type,
  title,
  message,
  isDismissible,
}: DismissibleNoticeProps) {
  const [dismissed, setDismissed] = useState(false)

  if (dismissed) return null

  const styles = NOTICE_STYLES[type] ?? NOTICE_STYLES.INFO

  return (
    <div className={`rounded p-3 flex items-start gap-3 ${styles.wrapper}`}>
      {/* Icon */}
      <div
        className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5 ${styles.icon}`}
      >
        {styles.iconChar}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <p className={`text-xs font-bold mb-0.5 ${styles.title}`}>{title}</p>
        <p className={`text-xs leading-relaxed ${styles.text}`}>{message}</p>
      </div>

      {/* Dismiss button */}
      {isDismissible && (
        <button
          onClick={() => setDismissed(true)}
          className={`flex-shrink-0 hover:opacity-70 transition-opacity ${styles.title}`}
          aria-label="Dismiss"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  )
}