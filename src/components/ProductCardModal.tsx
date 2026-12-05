import React, { useEffect, useState } from 'react';
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Minus, Plus, X } from 'lucide-react';
import { BAY_META } from '../data/medicines';
import { Medicine } from '../types';

interface ProductCardModalProps {
  medicine: Medicine | null;
  onClose: () => void;
  onAddToBag: (medicine: Medicine, quantity: number) => void;
}

export const ProductCardModal: React.FC<ProductCardModalProps> = ({
  medicine,
  onClose,
  onAddToBag,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [isHovered, setIsHovered] = useState(false);

  // Subtle damped mouse-hover tilt (max ±3deg) & warm matte-brass specular coordinates
  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const smoothX = useSpring(mouseX, { stiffness: 240, damping: 26, mass: 0.5 });
  const smoothY = useSpring(mouseY, { stiffness: 240, damping: 26, mass: 0.5 });

  const rotateY = useTransform(smoothX, [0, 1], [-3, 3]);
  const rotateX = useTransform(smoothY, [0, 1], [3, -3]);
  const sheenBg = useTransform(
    [smoothX, smoothY],
    ([x, y]: number[]) =>
      `radial-gradient(230px circle at ${(x * 100).toFixed(1)}% ${(y * 100).toFixed(1)}%, rgba(191,160,101,0.095), transparent 72%)`
  );

  useEffect(() => {
    if (medicine) {
      setQuantity(1);
      mouseX.set(0.5);
      mouseY.set(0.5);
      setIsHovered(false);
    }
  }, [medicine, mouseX, mouseY]);

  const handlePointerMove = (e: React.MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handlePointerLeave = () => {
    setIsHovered(false);
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const itemNumber = medicine ? medicine.sku.split('-').pop() ?? '01' : '01';
  const rxCode = `RX-${itemNumber}`;
  const strengthText = medicine ? medicine.dosage.replace(/•/g, '·') : '';

  return (
    <AnimatePresence>
      {medicine && (
        <motion.div
          key="monograph-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-40 bg-black/[0.16]"
          onClick={onClose}
        >
          {/* Static flex wrapper keeps compact card dead-center vertically without Framer Motion transform collision */}
          <div
            className="pointer-events-none fixed inset-y-0 right-6 z-40 flex items-center py-[80px]"
            style={{ perspective: 1100 }}
          >
            <motion.aside
              role="dialog"
              aria-label={`${medicine.name} Specimen Card`}
              initial={{ opacity: 0, x: 22, scale: 0.975 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 16, scale: 0.975 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              style={{
                rotateX,
                rotateY,
                transformStyle: 'preserve-3d',
              }}
              onMouseEnter={() => setIsHovered(true)}
              onMouseMove={handlePointerMove}
              onMouseLeave={handlePointerLeave}
              onClick={(e) => e.stopPropagation()}
              className="pointer-events-auto w-[304px] max-w-[calc(100vw-3rem)] max-h-[calc(100vh-160px)] rounded-[18px] border border-[#BFA065]/35 bg-[#E5DFD3] p-[6px] shadow-[0_28px_70px_-14px_rgba(0,0,0,0.55)]"
            >
              {/* Deep Smoked Walnut-Espresso Die-Cut Inner Specimen Body */}
              <div className="relative overflow-hidden rounded-[13px] bg-[#191614] text-[#F5F2EB] ring-1 ring-inset ring-[#BFA065]/[0.14]">
                {/* Whisper-soft warm matte-brass specular sheen on hover (zero rainbow/holo) */}
                <motion.div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
                  style={{
                    background: sheenBg,
                    opacity: isHovered ? 1 : 0,
                  }}
                />

                {/* Top-Right Angled Limestone Die-Cut Tab (fused seamlessly into outer limestone bezel) */}
                <div
                  className="absolute right-0 top-0 z-20 flex h-[27px] items-center gap-1.5 bg-[#E5DFD3] pl-4 pr-2.5"
                  style={{
                    clipPath: 'polygon(0 0, 100% 0, 100% 100%, 13px 100%)',
                  }}
                >
                  <span className="text-[9.5px] font-semibold uppercase tracking-[0.12em] leading-none text-[#191614]">
                    {BAY_META[medicine.bay].title}
                  </span>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close product card"
                    className="-mr-0.5 flex h-5 w-5 items-center justify-center text-[#5A534A] transition-colors hover:text-[#191614] focus:outline-none"
                  >
                    <X className="h-3.5 w-3.5 stroke-[1.8]" />
                  </button>
                </div>

                {/* Scroll-safe Compact Interior */}
                <div className="relative z-10 max-h-[calc(100vh-176px)] overflow-y-auto px-4 pt-3.5 pb-7">
                  {/* Top-Left Geometric + Cross & Batch Code */}
                  <div className="flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-[0.1em] text-[#BFA065] tabular-nums">
                    <svg
                      width="9"
                      height="9"
                      viewBox="0 0 11 11"
                      fill="none"
                      aria-hidden="true"
                      className="shrink-0"
                    >
                      <path
                        d="M5.5 0.75V10.25M0.75 5.5H10.25"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="square"
                      />
                    </svg>
                    <span>{rxCode}</span>
                  </div>

                  {/* Editorial Title + Baseline-Aligned Unit Price */}
                  <div className="mt-3 flex items-baseline justify-between gap-3">
                    <h2 className="text-[21px] font-semibold leading-[1.1] tracking-[-0.03em] text-[#F5F2EB]">
                      {medicine.name}
                    </h2>
                    <span className="shrink-0 text-[16px] font-medium leading-none tabular-nums text-[#E5DFD3]">
                      ${medicine.price.toFixed(2)}
                    </span>
                  </div>
                  <p className="mt-1 text-[12px] leading-snug text-[#9C9488]">
                    {medicine.genericName}
                  </p>

                  {/* Concise Clinical Copy */}
                  <p className="mt-3.5 text-[12px] leading-[1.5] text-[#C9C3B8]">
                    {medicine.description}
                  </p>

                  {/* Minimal Hairline Specification Rows */}
                  <dl className="mt-4 border-t border-white/[0.08]">
                    <div className="flex items-baseline justify-between gap-3 border-b border-white/[0.08] py-2 text-[11.5px]">
                      <dt className="shrink-0 text-[#8C857B]">Strength</dt>
                      <dd className="text-right font-medium tabular-nums text-[#EFECE6]">
                        {strengthText}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3 border-b border-white/[0.08] py-2 text-[11.5px]">
                      <dt className="shrink-0 text-[#8C857B]">Format</dt>
                      <dd className="text-right font-medium text-[#EFECE6]">
                        {medicine.form}
                      </dd>
                    </div>
                    <div className="flex items-baseline justify-between gap-3 border-b border-white/[0.08] py-2 text-[11.5px]">
                      <dt className="shrink-0 text-[#8C857B]">For</dt>
                      <dd className="text-right font-medium text-[#EFECE6]">
                        {medicine.indicationSummary}
                      </dd>
                    </div>
                  </dl>

                  {/* Compact Action Footer */}
                  <div className="mt-4 mb-2 flex items-center gap-2">
                    <div className="flex h-9 items-center gap-2.5 rounded-[9px] border border-white/[0.12] bg-white/[0.03] px-2 text-[12.5px] tabular-nums">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        disabled={quantity <= 1}
                        aria-label="Decrease quantity"
                        className="flex h-5 w-5 items-center justify-center text-[#EFECE6]/70 transition-colors hover:text-white disabled:opacity-25 focus:outline-none"
                      >
                        <Minus className="h-3 w-3 stroke-[1.85]" />
                      </button>
                      <span className="min-w-[12px] text-center font-medium text-[#F5F2EB]">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.min(9, q + 1))}
                        disabled={quantity >= 9}
                        aria-label="Increase quantity"
                        className="flex h-5 w-5 items-center justify-center text-[#EFECE6]/70 transition-colors hover:text-white disabled:opacity-25 focus:outline-none"
                      >
                        <Plus className="h-3 w-3 stroke-[1.85]" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onAddToBag(medicine, quantity)}
                      className="flex h-9 flex-1 items-center justify-center rounded-[9px] bg-[#EFECE4] px-3 text-[12.5px] font-medium tracking-[-0.01em] text-[#171412] tabular-nums transition-colors hover:bg-white active:scale-[0.985] focus:outline-none"
                    >
                      {quantity === 1
                        ? 'Add to Bag'
                        : `Add ${quantity} · $${(medicine.price * quantity).toFixed(2)}`}
                    </button>
                  </div>
                </div>

                {/* Bottom-Center Subtle Limestone Architectural Base Notch */}
                <div
                  className="pointer-events-none absolute bottom-0 left-1/2 z-20 flex h-[19px] -translate-x-1/2 items-center justify-center bg-[#E5DFD3] px-5 pt-[2px]"
                  style={{
                    clipPath: 'polygon(9px 0, calc(100% - 9px) 0, 100% 100%, 0 100%)',
                  }}
                >
                  <span className="whitespace-nowrap text-[8.5px] font-medium uppercase tracking-[0.14em] leading-none text-[#5A534A] tabular-nums">
                    DISPENSARY 01 · NO. {itemNumber}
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
