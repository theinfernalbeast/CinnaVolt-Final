import React, { useId } from 'react';

interface CinnavoltLogoProps {
  className?: string;
  size?: 'sm' | 'md';
}

/**
 * Exact Cinnavolt wordmark modeled after the uploaded brand emblem:
 * Crisp white "CINNA", high-spiked gold-to-orange lightning-bolt "V",
 * and gold-to-orange gradient "OLT".
 */
export const CinnavoltLogo: React.FC<CinnavoltLogoProps> = ({
  className = '',
  size = 'sm',
}) => {
  const uid = useId().replace(/:/g, '');
  const gradId = `cinnavolt-volt-${uid}`;
  const shadowId = `cinnavolt-shadow-${uid}`;

  const heightClass = size === 'md' ? 'h-10' : 'h-7';

  return (
    <div className={`inline-flex flex-col items-center select-none ${className}`}>
      <svg
        viewBox="0 0 380 84"
        className={`${heightClass} w-auto overflow-visible`}
        role="img"
        aria-label="Cinnavolt"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFF04D" />
            <stop offset="48%" stopColor="#FBBF24" />
            <stop offset="100%" stopColor="#EA580C" />
          </linearGradient>
          <filter id={shadowId} x="-8%" y="-12%" width="120%" height="130%">
            <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#000000" floodOpacity="0.6" />
          </filter>
        </defs>

        <g filter={`url(#${shadowId})`} transform="rotate(-3.5 190 46)">
          {/* White CINNA */}
          <text
            x="182"
            y="66"
            textAnchor="end"
            fill="#FFFFFF"
            fontFamily="'Barlow Condensed', sans-serif"
            fontWeight="800"
            fontStyle="italic"
            fontSize="60"
            letterSpacing="1"
          >
            CINNA
          </text>

          {/* Signature Tall Lightning-Bolt V */}
          <path
            d="M206 2 L184 34 L193 34 L186 68 L198 68 L225 20 L213 20 L196 51 L203 28 L196 28 Z"
            fill={`url(#${gradId})`}
          />

          {/* Gold-to-Orange OLT */}
          <text
            x="224"
            y="66"
            textAnchor="start"
            fill={`url(#${gradId})`}
            fontFamily="'Barlow Condensed', sans-serif"
            fontWeight="800"
            fontStyle="italic"
            fontSize="60"
            letterSpacing="1"
          >
            OLT
          </text>

          {/* Subtle TM */}
          <text
            x="329"
            y="26"
            fill="#FAF7F5"
            opacity="0.75"
            fontFamily="'Plus Jakarta Sans', sans-serif"
            fontWeight="600"
            fontSize="9"
            letterSpacing="0.5"
          >
            TM
          </text>
        </g>
      </svg>
    </div>
  );
};
