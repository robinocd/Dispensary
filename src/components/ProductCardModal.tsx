import React, { useEffect, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Minus, Plus, X } from 'lucide-react';
import { Medicine, ShelfBayId } from '../types';

interface ProductCardModalProps {
  medicine: Medicine | null;
  onClose: () => void;
  onAddToBag: (medicine: Medicine, quantity: number) => void;
}

const CATEGORY_TAB_LABEL: Record<ShelfBayId, string> = {
  relief: '(RELIEF)',
  daily: '(DAILY)',
  firstaid: '(FIRST AID)',
};

/**
 * Procedural SVG Wavy Topographic / Guilloché Contour Pattern for Laminated Foil Shimmer
 */
const WavyGuillocheSVG: React.FC<{ strokeColor: string }> = ({ strokeColor }) => (
  <svg
    viewBox="0 0 300 420"
    preserveAspectRatio="none"
    className="h-full w-full"
    fill="none"
    aria-hidden="true"
  >
    {Array.from({ length: 18 }).map((_, i) => {
      const y = -20 + i * 26;
      const amp = 14 + (i % 4) * 5;
      const d = `M -20 ${y} C 55 ${y - amp}, 110 ${y + amp}, 175 ${y - amp * 0.6} C 230 ${y - amp * 1.1}, 275 ${y + amp * 0.8}, 325 ${y - 6}`;
      return (
        <path
          key={i}
          d={d}
          stroke={strokeColor}
          strokeWidth={i % 3 === 0 ? '1.15' : '0.75'}
          strokeOpacity={i % 2 === 0 ? 0.85 : 0.55}
        />
      );
    })}
    {/* Secondary intersecting subtle contour harmonics */}
    {Array.from({ length: 10 }).map((_, i) => {
      const y = 10 + i * 44;
      const d = `M -20 ${y + 12} Q 75 ${y - 24}, 150 ${y + 10} T 320 ${y - 14}`;
      return (
        <path
          key={`h-${i}`}
          d={d}
          stroke={strokeColor}
          strokeWidth="0.6"
          strokeOpacity="0.4"
        />
      );
    })}
  </svg>
);

export const ProductCardModal: React.FC<ProductCardModalProps> = ({
  medicine,
  onClose,
  onAddToBag,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [isHovered, setIsHovered] = useState(false);

  // Normalized pointer coordinates in [-0.5, 0.5]
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  // Silky 60fps damped spring physics
  const smoothX = useSpring(rawX, { stiffness: 220, damping: 22, mass: 0.6 });
  const smoothY = useSpring(rawY, { stiffness: 220, damping: 22, mass: 0.6 });

  // Signature 3D tilt: rotateX (±12deg), rotateY (∓12deg)
  const rotateX = useTransform(smoothY, [-0.5, 0.5], [12, -12]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-12, 12]);

  // Moving Specular Foil Edge Glint strictly on the outer chamfered bezel
  const bezelGlint = useTransform([smoothX, smoothY], ([x, y]: number[]) => {
    const angle = Math.round(125 + x * 110 - y * 75);
    const pos = Math.round(50 + x * 42 + y * 28);
    if (medicine?.cardTheme.foilTone === 'gold') {
      return `linear-gradient(${angle}deg, transparent ${Math.max(0, pos - 34)}%, rgba(255,244,205,0.58) ${pos - 8}%, rgba(255,224,142,0.72) ${pos}%, rgba(255,250,235,0.5) ${pos + 10}%, transparent ${Math.min(100, pos + 36)}%)`;
    }
    return `linear-gradient(${angle}deg, transparent ${Math.max(0, pos - 34)}%, rgba(255,255,255,0.62) ${pos - 7}%, rgba(226,236,244,0.54) ${pos}%, rgba(255,255,255,0.52) ${pos + 9}%, transparent ${Math.min(100, pos + 36)}%)`;
  });

  // Pointer-tracked radial mask for Wavy Topographic Foil Shimmer
  const foilMask = useTransform([smoothX, smoothY], ([x, y]: number[]) => {
    const px = ((x + 0.5) * 100).toFixed(1);
    const py = ((y + 0.5) * 100).toFixed(1);
    return `radial-gradient(210px circle at ${px}% ${py}%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.55) 45%, rgba(0,0,0,0) 80%)`;
  });

  // Soft moving radial specular glare spot across laminated foil face
  const glareBg = useTransform([smoothX, smoothY], ([x, y]: number[]) => {
    const px = ((x + 0.5) * 100).toFixed(1);
    const py = ((y + 0.5) * 100).toFixed(1);
    const tint =
      medicine?.cardTheme.foilTone === 'gold'
        ? 'rgba(255,246,214,0.26)'
        : 'rgba(255,255,255,0.24)';
    return `radial-gradient(210px circle at ${px}% ${py}%, ${tint} 0%, transparent 68%)`;
  });

  // Parallax shadow shift opposite to the virtual light source for the central floating specimen
  const boxShadowShift = useTransform([smoothX, smoothY], ([x, y]: number[]) => {
    const sx = (-x * 20).toFixed(1);
    const sy = (15 - y * 16).toFixed(1);
    return `drop-shadow(${sx}px ${sy}px 18px rgba(0,0,0,0.42))`;
  });

  useEffect(() => {
    if (medicine) {
      setQuantity(1);
      rawX.set(0);
      rawY.set(0);
      setIsHovered(false);
    }
  }, [medicine, rawX, rawY]);

  const handlePointerMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(Math.max(-0.5, Math.min(0.5, nx)));
    rawY.set(Math.max(-0.5, Math.min(0.5, ny)));
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    rawX.set(0);
    rawY.set(0);
  };

  const itemNumber = medicine ? medicine.sku.split('-').pop() ?? '01' : '01';
  const theme = medicine?.cardTheme;
  const isLight = theme?.mode === 'light';

  // Determine packaging band ink color for miniature 3D specimen box
  const bandIsLight = medicine
    ? medicine.palette.band.toLowerCase().startsWith('#f')
    : false;
  const bandInk = bandIsLight ? '#1D2922' : '#FAF7F0';

  return (
    <AnimatePresence>
      {medicine && theme && (
        <motion.div
          key="monograph-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-40 bg-black/[0.16]"
          onClick={onClose}
        >
          {/* Static flex wrapper keeps compact card dead-center vertically with 1100px perspective */}
          <div
            className="pointer-events-none fixed inset-y-0 right-6 z-40 flex items-center py-[70px]"
            style={{ perspective: 1100 }}
          >
            <motion.aside
              role="dialog"
              aria-label={`${medicine.name} Collector Specimen Card`}
              initial={{ opacity: 0, x: 24, scale: 0.96 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 18, scale: 0.96 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              style={{
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
                backgroundColor: theme.bezel,
              }}
              onMouseEnter={() => setIsHovered(true)}
              onMouseMove={handlePointerMove}
              onMouseLeave={handlePointerLeave}
              onClick={(e) => e.stopPropagation()}
              className="pointer-events-auto relative w-[306px] max-w-[calc(100vw-3rem)] max-h-[calc(100vh-140px)] rounded-[20px] p-[7px] shadow-[0_32px_75px_-16px_rgba(0,0,0,0.62)]"
            >
              {/* Moving Specular Metallic Foil Edge Glint strictly along Outer Chamfered Bezel */}
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[20px] transition-opacity duration-300"
                style={{
                  backgroundImage: bezelGlint,
                  opacity: isHovered ? 0.95 : 0.42,
                }}
              />
              {/* Fine milled outer rim highlight */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[20px] ring-1 ring-inset ring-white/25"
              />

              {/* Inner Die-Cut Specimen Card Face */}
              <div
                className="relative overflow-hidden rounded-[14px]"
                style={{
                  backgroundColor: theme.bg,
                  color: theme.text,
                  transformStyle: 'preserve-3d',
                }}
              >
                {/* Subtle tonal depth gradient across card body */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    backgroundImage: isLight
                      ? 'linear-gradient(160deg, rgba(255,255,255,0.22) 0%, transparent 45%, rgba(0,0,0,0.08) 100%)'
                      : 'linear-gradient(160deg, rgba(255,255,255,0.09) 0%, transparent 45%, rgba(0,0,0,0.28) 100%)',
                  }}
                />

                {/* Wavy Topographic / Guilloché Foil Shimmer Overlay masked around cursor */}
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
                  style={{
                    WebkitMaskImage: foilMask,
                    maskImage: foilMask,
                    mixBlendMode: isLight ? 'soft-light' : 'color-dodge',
                    opacity: isHovered ? 0.28 : 0.1,
                  }}
                >
                  <WavyGuillocheSVG
                    strokeColor={theme.foilTone === 'gold' ? '#FFE8A3' : '#FFFFFF'}
                  />
                </motion.div>

                {/* Moving Radial Specular Glare Spot */}
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 mix-blend-soft-light transition-opacity duration-300"
                  style={{
                    backgroundImage: glareBg,
                    opacity: isHovered ? 1 : 0.2,
                  }}
                />

                {/* Top-Right Angled Corner Tab fused seamlessly into outer bezel */}
                <div
                  className="absolute right-0 top-0 z-30 flex h-[27px] items-center gap-1.5 pl-4 pr-2.5"
                  style={{
                    backgroundColor: theme.bezel,
                    color: theme.text,
                    clipPath: 'polygon(0 0, 100% 0, 100% 100%, 13px 100%)',
                  }}
                >
                  <span className="text-[9.5px] font-semibold uppercase tracking-[0.1em] leading-none">
                    {CATEGORY_TAB_LABEL[medicine.bay]}
                  </span>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close collector card"
                    className="-mr-0.5 flex h-5 w-5 items-center justify-center opacity-65 transition-opacity hover:opacity-100 focus:outline-none"
                  >
                    <X className="h-3.5 w-3.5 stroke-[1.9]" />
                  </button>
                </div>

                {/* Compact Interior Content (Strictly Inter) */}
                <div
                  className="relative z-20 max-h-[calc(100vh-154px)] overflow-y-auto px-4 pt-3 pb-6"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  {/* Top-Left Minimal Geometric +® / D01 Emblem */}
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.06em] opacity-85">
                    <span className="inline-flex items-center leading-none">+®</span>
                    <span className="opacity-35">/</span>
                    <span className="tabular-nums">D01</span>
                  </div>

                  {/* Floating Central CSS-3D Miniature Medicine Box Stage with translateZ(26px) Parallax */}
                  <div
                    className="relative mt-1 flex h-[126px] items-center justify-center"
                    style={{ transformStyle: 'preserve-3d' }}
                  >
                    <motion.div
                      style={{
                        transform: 'translateZ(26px)',
                        filter: boxShadowShift,
                        transformStyle: 'preserve-3d',
                      }}
                      className="relative flex items-center justify-center"
                    >
                      {/* Tilted CSS-3D Isometric Packaging Specimen */}
                      <div
                        className="relative h-[94px] w-[70px]"
                        style={{
                          transform: 'rotateY(-18deg) rotateX(6deg)',
                          transformStyle: 'preserve-3d',
                        }}
                      >
                        {/* Front Packaging Face */}
                        <div
                          className="absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[5px] border border-black/15"
                          style={{
                            backgroundColor: medicine.palette.base,
                            transform: 'translateZ(12px)',
                          }}
                        >
                          {/* Top Dosage Color Stripe */}
                          <div
                            className="flex items-center justify-between px-1.5 py-1"
                            style={{ backgroundColor: medicine.palette.band, color: bandInk }}
                          >
                            <span className="text-[6px] font-semibold tracking-[0.08em]">+ D01</span>
                            <span className="text-[5.5px] font-medium tabular-nums opacity-85">
                              {theme.strengthShort}
                            </span>
                          </div>

                          {/* Crisp Inter Packaging Title */}
                          <div className="px-1.5">
                            <div
                              className="text-[8.5px] font-semibold leading-[1.1] tracking-[-0.02em]"
                              style={{ color: medicine.palette.text }}
                            >
                              {medicine.name}
                            </div>
                            <div
                              className="mt-0.5 truncate text-[5.5px] opacity-70"
                              style={{ color: medicine.palette.text }}
                            >
                              {medicine.genericName}
                            </div>
                          </div>

                          {/* Mini Barcode & Specimen Code */}
                          <div className="flex items-end justify-between px-1.5 pb-1.5">
                            <div className="flex h-2.5 items-end gap-[1px] opacity-75">
                              {[1.5, 1, 2, 1, 1.5, 1, 2, 1.5, 1].map((w, idx) => (
                                <span
                                  key={idx}
                                  style={{
                                    width: `${w}px`,
                                    height: '100%',
                                    backgroundColor: medicine.palette.text,
                                  }}
                                />
                              ))}
                            </div>
                            <span
                              className="text-[5.5px] font-semibold tabular-nums"
                              style={{ color: medicine.palette.text }}
                            >
                              {itemNumber}
                            </span>
                          </div>
                        </div>

                        {/* Right 3D Box Spine Depth Panel */}
                        <div
                          aria-hidden="true"
                          className="absolute top-0 right-0 h-full w-[24px] overflow-hidden rounded-r-[3px] border-y border-r border-black/15 brightness-[0.86]"
                          style={{
                            backgroundColor: medicine.palette.base,
                            transformOrigin: 'right center',
                            transform: 'translateZ(12px) rotateY(90deg)',
                          }}
                        >
                          <div
                            className="h-[15px] w-full"
                            style={{ backgroundColor: medicine.palette.band }}
                          />
                        </div>

                        {/* Top 3D Box Lid Panel */}
                        <div
                          aria-hidden="true"
                          className="absolute top-0 left-0 h-[24px] w-full rounded-t-[3px] border border-black/10 brightness-[1.04]"
                          style={{
                            backgroundColor: medicine.palette.band,
                            transformOrigin: 'top center',
                            transform: 'translateZ(12px) rotateX(90deg)',
                          }}
                        />
                      </div>
                    </motion.div>
                  </div>

                  {/* Hero Title Block (Centered, Editorial Hierarchy) */}
                  <div className="text-center">
                    <div className="text-[8.5px] font-medium uppercase tracking-[0.14em] opacity-65">
                      IN STOCK
                    </div>
                    <h2 className="mt-0.5 text-[24px] font-semibold leading-[1.08] tracking-[-0.03em]">
                      {medicine.name}
                    </h2>
                    <p className="mt-0.5 text-[11.5px] opacity-70">
                      {medicine.genericName}
                    </p>
                  </div>

                  {/* Two Iconic Side-by-Side Collector Stat Columns */}
                  <div className="mt-3.5 grid grid-cols-2 gap-3 text-center">
                    <div>
                      <div className="text-[8.5px] font-medium uppercase tracking-[0.14em] opacity-65">
                        STRENGTH
                      </div>
                      <div className="mt-0.5 text-[20px] font-medium leading-tight tracking-[-0.02em] tabular-nums">
                        {theme.strengthShort}
                      </div>
                    </div>
                    <div>
                      <div className="text-[8.5px] font-medium uppercase tracking-[0.14em] opacity-65">
                        UNIT / NO.
                      </div>
                      <div className="mt-0.5 text-[20px] font-medium leading-tight tracking-[-0.02em] tabular-nums">
                        ${medicine.price.toFixed(2)}
                      </div>
                    </div>
                  </div>

                  {/* Tight Single-Breath 2-Line Clinical Summary */}
                  <p className="mt-2.5 line-clamp-2 text-center text-[11px] leading-[1.45] opacity-75">
                    {medicine.description}
                  </p>

                  {/* Compact Action Footer */}
                  <div className="mt-3.5 mb-2.5 flex items-center gap-2">
                    <div
                      className={`flex h-8 items-center gap-2.5 rounded-[8px] border px-2 text-[12px] tabular-nums ${
                        isLight
                          ? 'border-black/20 bg-black/[0.04]'
                          : 'border-white/20 bg-white/[0.05]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        disabled={quantity <= 1}
                        aria-label="Decrease quantity"
                        className="flex h-5 w-5 items-center justify-center opacity-70 transition-opacity hover:opacity-100 disabled:opacity-25 focus:outline-none"
                      >
                        <Minus className="h-3 w-3 stroke-[1.9]" />
                      </button>
                      <span className="min-w-[12px] text-center font-medium">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(9, q + 1))}
                        disabled={quantity >= 9}
                        aria-label="Increase quantity"
                        className="flex h-5 w-5 items-center justify-center opacity-70 transition-opacity hover:opacity-100 disabled:opacity-25 focus:outline-none"
                      >
                        <Plus className="h-3 w-3 stroke-[1.9]" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onAddToBag(medicine, quantity)}
                      className={`flex h-8 flex-1 items-center justify-center rounded-[8px] px-3 text-[12px] font-medium tracking-[-0.01em] tabular-nums transition active:scale-[0.985] focus:outline-none ${
                        isLight
                          ? 'bg-[#141413] text-[#FAF7F2] hover:bg-[#262523]'
                          : 'bg-[#FAF7F2] text-[#141413] hover:bg-white'
                      }`}
                    >
                      {quantity === 1
                        ? 'Add to Bag'
                        : `Add ${quantity} · $${(medicine.price * quantity).toFixed(2)}`}
                    </button>
                  </div>
                </div>

                {/* Bottom-Center Trapezoid Pedestal Notch fused seamlessly into bottom bezel */}
                <div
                  className="pointer-events-none absolute bottom-0 left-1/2 z-30 flex h-[18px] -translate-x-1/2 items-center justify-center px-4 pt-[2px]"
                  style={{
                    backgroundColor: theme.bezel,
                    color: theme.text,
                    clipPath: 'polygon(9px 0, calc(100% - 9px) 0, 100% 100%, 0 100%)',
                  }}
                >
                  <span className="whitespace-nowrap text-[7.5px] font-medium uppercase tracking-[0.12em] leading-none opacity-80 tabular-nums">
                    ©2026 DISPENSARY 01 / SPECIMEN {itemNumber}
                  </span>
                </div>
              </div>
            </motion.aside>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
