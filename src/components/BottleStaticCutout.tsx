import React, { useId } from 'react';
import { BOTTLE_SOURCE_IMAGE_URL } from '../constants/launch';

/**
 * Lightweight, zero-dependency bottle cutout used both as the instant
 * first-paint fallback and when WebGL is unavailable.
 */
export const BottleStaticCutout: React.FC = () => {
  const clipId = `cinnavolt-bottle-cutout-${useId().replace(/:/g, '')}`;

  return (
    <div className="w-[215px] sm:w-[242px] select-none">
      <svg
        viewBox="0 0 382 818"
        className="w-full h-auto"
        role="img"
        aria-label="Cinnavolt 75 mL (2.5 fl oz) cinnamon energy shot bottle"
      >
        <defs>
          <clipPath id={clipId}>
            <path d="M 86 2 L 296 2 C 306 2 311 8 311 18 L 311 122 L 313 128 L 313 145 C 313 148 308 150 296 151 L 296 184 C 305 186 312 190 312 198 C 312 204 307 207 302 209 C 346 218 378 238 380 282 L 380 756 C 380 792 362 814 334 816 L 48 816 C 20 814 2 792 2 756 L 2 282 C 4 238 36 218 80 209 C 75 207 70 204 70 198 C 70 190 77 186 86 184 L 86 151 C 74 150 69 148 69 145 L 69 128 L 71 122 L 71 18 C 71 8 76 2 86 2 Z" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${clipId})`}>
          <image
            href={BOTTLE_SOURCE_IMAGE_URL}
            x="-430"
            y="-804"
            width="945"
            height="2048"
            preserveAspectRatio="none"
          />
        </g>
      </svg>
    </div>
  );
};
