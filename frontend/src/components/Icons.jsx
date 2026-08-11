const commonProps = {
  width: 22,
  height: 22,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

export function DashboardIcon() {
  return (
    <svg {...commonProps}>
      <rect x="3" y="3" width="7" height="7" rx="1.3" />
      <rect x="14" y="3" width="7" height="7" rx="1.3" />
      <rect x="3" y="14" width="7" height="7" rx="1.3" />
      <rect x="14" y="14" width="7" height="7" rx="1.3" />
    </svg>
  )
}

export function DocumentIcon() {
  return (
    <svg {...commonProps}>
      <path d="M6 2.8h8l4 4V21H6z" />
      <path d="M14 2.8V7h4" />
      <path d="M9 12h6M9 16h6" />
    </svg>
  )
}

export function PlusIcon() {
  return (
    <svg {...commonProps}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

export function ArrowRightIcon() {
  return (
    <svg {...commonProps} width="18" height="18">
      <path d="m9 5 7 7-7 7" />
    </svg>
  )
}

export function CloseIcon() {
  return (
    <svg {...commonProps} width="20" height="20">
      <path d="m6 6 12 12M18 6 6 18" />
    </svg>
  )
}
