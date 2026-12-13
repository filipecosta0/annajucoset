import React from 'react';

interface BrandLogoProps {
  variant?: 'dark' | 'crimson' | 'white' | 'badge';
  compact?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'dark',
  compact = false,
  className = '',
}) => {
  if (variant === 'badge') {
    return (
      <div
        className={`inline-flex items-center justify-center rounded-[10px] bg-[#D91A1A] px-4 py-2 shadow-sm ${className}`}
      >
        <BrandLogoSvg color="#FFFFFF" accentColor="#FFFFFF" compact={compact} />
      </div>
    );
  }

  const primaryColor =
    variant === 'white' ? '#FFFFFF' : variant === 'crimson' ? '#D91A1A' : '#2B2B2B';
  const accentColor = variant === 'white' ? '#FFFFFF' : '#D91A1A';

  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <BrandLogoSvg color={primaryColor} accentColor={accentColor} compact={compact} />
    </div>
  );
};

const BrandLogoSvg: React.FC<{
  color: string;
  accentColor: string;
  compact: boolean;
}> = ({ color, accentColor, compact }) => {
  return (
    <svg
      viewBox="0 0 240 82"
      className={compact ? 'h-9 w-auto transition-all duration-300' : 'h-12 w-auto transition-all duration-300'}
      aria-label="Annaju Closet"
      role="img"
    >
      {/* Signature "annaju" high-contrast serif wordmark */}
      <text
        x="120"
        y="46"
        textAnchor="middle"
        fill={color}
        style={{
          fontFamily: '"Cormorant Garamond", Georgia, serif',
          fontWeight: 700,
          fontSize: '54px',
          letterSpacing: '-1.5px',
        }}
      >
        annaju
      </text>

      {/* Strategic crimson accent dot on the "j" matching brand identity */}
      <circle cx="171.5" cy="14" r="3.4" fill={accentColor} />

      {/* Flowing calligraphic swoop curving smoothly from the first "a" under "nnaj" */}
      <path
        d="M 65 44 C 82 64, 134 67, 165 49 C 142 60, 88 58, 69 42 Z"
        fill={color}
      />

      {/* Wide-tracked "C L O S E T" subtitle */}
      <text
        x="120"
        y="74"
        textAnchor="middle"
        fill={color}
        style={{
          fontFamily: '"Plus Jakarta Sans", sans-serif',
          fontWeight: 400,
          fontSize: '10.5px',
          letterSpacing: '6.5px',
        }}
      >
        CLOSET
      </text>
    </svg>
  );
};
