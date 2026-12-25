import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement> & { size?: number }

function base({ size = 16, ...props }: IconProps) {
  return {
    width: size,
    height: size,
    viewBox: '0 0 16 16',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.4,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    focusable: false,
    ...props,
  }
}

export const SearchIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <circle cx="7" cy="7" r="4.2" />
    <path d="M10.2 10.2 13.5 13.5" />
  </svg>
)

export const UndoIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M5.5 4.5 3 7l2.5 2.5" />
    <path d="M3 7h6.2a3.3 3.3 0 0 1 0 6.6H6" />
  </svg>
)

export const RedoIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M10.5 4.5 13 7l-2.5 2.5" />
    <path d="M13 7H6.8a3.3 3.3 0 0 0 0 6.6H10" />
  </svg>
)

export const PlusIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M8 3.5v9M3.5 8h9" />
  </svg>
)

export const SunIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <circle cx="8" cy="8" r="2.8" />
    <path d="M8 1.6v1.4M8 13v1.4M1.6 8H3M13 8h1.4M3.5 3.5l1 1M11.5 11.5l1 1M12.5 3.5l-1 1M4.5 11.5l-1 1" />
  </svg>
)

export const MoonIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M13 9.6A5.4 5.4 0 0 1 6.4 3a5.4 5.4 0 1 0 6.6 6.6Z" />
  </svg>
)

export const GripIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M6 4h.01M10 4h.01M6 8h.01M10 8h.01M6 12h.01M10 12h.01" strokeWidth={2} />
  </svg>
)

export const CloseIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M4 4l8 8M12 4l-8 8" />
  </svg>
)

export const MoreIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M4 8h.01M8 8h.01M12 8h.01" strokeWidth={2.2} />
  </svg>
)

export const DownloadIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M8 2.5v7.5M5 7.5 8 10.5l3-3" />
    <path d="M3 12.5h10" />
  </svg>
)

export const UploadIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M8 10.5V3M5 5.5 8 2.5l3 3" />
    <path d="M3 12.5h10" />
  </svg>
)

export const KeyboardIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <rect x="1.6" y="4" width="12.8" height="8" rx="1.6" />
    <path d="M4.2 6.6h.01M6.6 6.6h.01M9 6.6h.01M11.4 6.6h.01M5 9.4h6" />
  </svg>
)

export const CheckIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
  </svg>
)

export const CalendarIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <rect x="2.4" y="3.4" width="11.2" height="10.2" rx="1.4" />
    <path d="M2.4 6.4h11.2M5.6 2.2v2.4M10.4 2.2v2.4" />
  </svg>
)

export const ChevronIcon = (props: IconProps) => (
  <svg {...base(props)}>
    <path d="M6 4l4 4-4 4" />
  </svg>
)
