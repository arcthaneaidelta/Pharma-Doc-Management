import React from 'react';

interface VeridianLogoProps {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  animated?: boolean;
  className?: string;
}

export const VeridianLogo: React.FC<VeridianLogoProps> = ({
  variant = 'dark',
  size = 'md',
  showWordmark = true,
  animated = false,
  className = '',
}) => {
  const dimensions = {
    sm: { icon: 24, text: 'text-sm tracking-[0.2em]' },
    md: { icon: 28, text: 'text-[15px] tracking-[0.22em]' },
    lg: { icon: 38, text: 'text-xl tracking-[0.26em]' },
  }[size];

  const primaryStroke = variant === 'light' ? '#F7F7F2' : '#193D35';
  const secondaryStroke = variant === 'light' ? '#A8B9A8' : '#B39A6A';
  const textColor = variant === 'light' ? 'text-[#F7F7F2]' : 'text-[#193D35]';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={dimensions.icon}
        height={dimensions.icon}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Outer controlled document frame */}
        <rect
          x="3"
          y="3"
          width="30"
          height="30"
          rx="4"
          stroke={primaryStroke}
          strokeWidth="1.6"
          className={animated ? 'animate-logo-stroke' : undefined}
        />
        {/* Inner precision corner fold representing versioned record */}
        <path
          d="M22 3V11H33"
          stroke={secondaryStroke}
          strokeWidth="1.4"
          strokeLinejoin="round"
          className={animated ? 'animate-logo-stroke' : undefined}
        />
        {/* Geometric V + verification trace line */}
        <path
          d="M10.5 13L16.2 25.5L25.5 12"
          stroke={primaryStroke}
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={animated ? 'animate-logo-stroke' : undefined}
        />
        {/* Precision brass calibration node */}
        <circle cx="25.5" cy="24.5" r="2.1" fill={secondaryStroke} />
      </svg>
      {showWordmark && (
        <span className={`font-semibold font-[Manrope] uppercase ${dimensions.text} ${textColor}`}>
          VERIDIAN
        </span>
      )}
    </span>
  );
};
