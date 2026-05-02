import clsx from 'clsx'

type Variant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'purple'

interface BadgeProps {
  children: React.ReactNode
  variant?: Variant
  className?: string
}

const variants: Record<Variant, string> = {
  default: 'bg-slate-100 text-slate-700',
  success: 'bg-emerald-100 text-emerald-700',
  warning: 'bg-amber-100 text-amber-700',
  danger: 'bg-red-100 text-red-700',
  info: 'bg-sky-100 text-sky-700',
  purple: 'bg-violet-100 text-violet-700',
}

export function Badge({ children, variant = 'default', className }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium',
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  )
}

import { AppointmentStatus } from '../../types'

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const map: Record<AppointmentStatus, { variant: Variant; label: string }> = {
    scheduled: { variant: 'default', label: 'Scheduled' },
    confirmed: { variant: 'info', label: 'Confirmed' },
    arrived: { variant: 'warning', label: 'Arrived' },
    completed: { variant: 'success', label: 'Completed' },
    'no-show': { variant: 'danger', label: 'No-show' },
    cancelled: { variant: 'danger', label: 'Cancelled' },
  }
  const { variant, label } = map[status]
  return <Badge variant={variant}>{label}</Badge>
}
