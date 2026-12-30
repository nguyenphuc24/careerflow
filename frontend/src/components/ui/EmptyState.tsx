import type { ReactNode } from 'react'
import { Icon } from './Icon'

type EmptyStateProps = { icon: string; message: string; action?: ReactNode }

export function EmptyState({ icon, message, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 px-5 py-16 text-center">
      <Icon name={icon} className="text-[32px] text-muted" />
      <p className="wrap-anywhere text-ink-2">{message}</p>
      {action}
    </div>
  )
}
