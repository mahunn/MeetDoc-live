import React from 'react'

interface BkashBirdMarkProps {
  size?: number
  tone?: 'brand' | 'white'
  className?: string
  style?: React.CSSProperties
}

export const BkashBirdMark: React.FC<BkashBirdMarkProps> = ({
  size = 22,
  tone = 'brand',
  className,
  style,
}) => {
  const palette =
    tone === 'white'
      ? {
          primary: '#FFFFFF',
          mid: 'rgba(255, 255, 255, 0.88)',
          deep: 'rgba(255, 255, 255, 0.72)',
          dark: 'rgba(255, 255, 255, 0.62)',
        }
      : {
          primary: '#E2136E',
          mid: '#D41166',
          deep: '#B80E58',
          dark: '#9A0A48',
        }

  const height = Math.round((size * 52) / 60)

  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 60 52"
      fill="none"
      aria-hidden="true"
      className={className}
      style={{ flexShrink: 0, display: 'inline-block', ...style }}
    >
      {/* Upper swept origami wing */}
      <polygon points="28,24 6,4 24,14" fill={palette.primary} />
      <polygon points="28,24 24,14 43,15" fill={palette.mid} />
      {/* Pointed head & beak facing right */}
      <polygon points="43,15 56,16 45,23" fill={palette.primary} />
      <polygon points="43,15 45,23 40,25" fill={palette.dark} />
      {/* Faceted folded body */}
      <polygon points="28,24 43,15 40,25" fill={palette.mid} />
      <polygon points="28,24 40,25 22,38" fill={palette.primary} />
      <polygon points="28,24 22,38 14,30" fill={palette.deep} />
      {/* Split lower origami tail */}
      <polygon points="22,38 14,30 8,47" fill={palette.primary} />
      <polygon points="22,38 34,35 16,50" fill={palette.dark} />
    </svg>
  )
}

interface BkashLogoProps {
  size?: 'sm' | 'md' | 'lg'
  language?: 'en' | 'bn'
  tone?: 'brand' | 'white'
  showWordmark?: boolean
  className?: string
  style?: React.CSSProperties
}

const SIZE_MAP = {
  sm: { bird: 20, fontSize: '0.94rem', gap: '4px' },
  md: { bird: 26, fontSize: '1.15rem', gap: '6px' },
  lg: { bird: 36, fontSize: '1.55rem', gap: '8px' },
} as const

export const BkashLogo: React.FC<BkashLogoProps> = ({
  size = 'md',
  language = 'en',
  tone = 'brand',
  showWordmark = true,
  className,
  style,
}) => {
  const dims = SIZE_MAP[size]
  const textColor = tone === 'white' ? '#FFFFFF' : '#E2136E'

  return (
    <span
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: dims.gap,
        lineHeight: 1,
        userSelect: 'none',
        ...style,
      }}
    >
      {showWordmark && (
        <span
          style={{
            color: textColor,
            fontWeight: 800,
            fontSize: dims.fontSize,
            letterSpacing: language === 'bn' ? '0' : '-0.03em',
            lineHeight: 1,
          }}
        >
          {language === 'bn' ? 'বিকাশ' : 'bKash'}
        </span>
      )}
      <BkashBirdMark size={dims.bird} tone={tone} />
    </span>
  )
}
