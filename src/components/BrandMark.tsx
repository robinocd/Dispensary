import React from 'react';
import { BRAND_MARK_PATH, BRAND_MARK_VIEWBOX } from '../utils/brandMark';

interface BrandMarkProps {
  size?: number;
  color?: string;
  className?: string;
}

/**
 * Shared Dispensary geometric brand mark (chamfered square with true negative-space Swiss cross).
 */
export const BrandMark: React.FC<BrandMarkProps> = ({
  size = 22,
  color = 'currentColor',
  className = '',
}) => (
  <svg
    width={size}
    height={size}
    viewBox={BRAND_MARK_VIEWBOX}
    fill="none"
    aria-hidden="true"
    className={`shrink-0 ${className}`.trim()}
  >
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d={BRAND_MARK_PATH}
      fill={color}
    />
  </svg>
);
