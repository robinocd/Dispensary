import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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

  useEffect(() => {
    if (medicine) setQuantity(1);
  }, [medicine]);

  const itemNumber = medicine ? medicine.sku.split('-').pop() ?? '01' : '01';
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
          {/* Static flex wrapper keeps card centered vertically within safe viewport bounds */}
          <div className="pointer-events-none fixed inset-y-0 right-6 z-40 flex items-center py-[70px]">
            <motion.aside
              role="dialog"
              aria-label={`${medicine.name} Monograph`}
              initial={{ opacity: 0, x: 20, scale: 0.985 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 16, scale: 0.985 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="pointer-events-auto w-[348px] max-w-[calc(100vw-3rem)] max-h-[calc(100vh-140px)] overflow-y-auto rounded-[14px] bg-[#F5F3EE] p-6 text-[#141413] border border-black/10 shadow-[0_28px_70px_-15px_rgba(0,0,0,0.45)]"
            >
              {/* Eyebrow Row */}
              <div className="flex items-center justify-between gap-4">
                <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-[#7A766E] tabular-nums">
                  {BAY_META[medicine.bay].title} — NO. {itemNumber}
                </span>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close product monograph"
                  className="-mr-1 -mt-1 p-1 text-[#7A766E] transition-colors hover:text-[#141413] focus:outline-none"
                >
                  <X className="h-4 w-4 stroke-[1.6]" />
                </button>
              </div>

              {/* Hero Title + Single Price Row */}
              <div className="mt-4 flex items-baseline justify-between gap-4">
                <h2 className="text-[22px] font-semibold leading-tight tracking-[-0.025em] text-[#141413]">
                  {medicine.name}
                </h2>
                <span className="shrink-0 text-[17px] font-medium leading-tight tabular-nums text-[#141413]">
                  ${medicine.price.toFixed(2)}
                </span>
              </div>
              <p className="mt-1 text-[13px] tracking-[-0.005em] text-[#6E6A63]">
                {medicine.genericName}
              </p>

              {/* Editorial Description */}
              <p className="mt-4 mb-5 text-[13.5px] leading-[1.55] text-[#2C2B28]">
                {medicine.description}
              </p>

              {/* Minimal Hairline Specification List */}
              <dl className="border-t border-[#141413]/10">
                <div className="flex items-baseline justify-between gap-4 border-b border-[#141413]/10 py-2.5 text-[12px]">
                  <dt className="shrink-0 text-[#7A766E]">Strength</dt>
                  <dd className="text-right font-medium tabular-nums text-[#141413]">
                    {strengthText}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-b border-[#141413]/10 py-2.5 text-[12px]">
                  <dt className="shrink-0 text-[#7A766E]">Format</dt>
                  <dd className="text-right font-medium text-[#141413]">
                    {medicine.form}
                  </dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-b border-[#141413]/10 py-2.5 text-[12px]">
                  <dt className="shrink-0 text-[#7A766E]">Indications</dt>
                  <dd className="text-right font-medium text-[#141413]">
                    {medicine.indicationSummary}
                  </dd>
                </div>
              </dl>

              {/* Architectural Action Footer */}
              <div className="mt-6 flex items-center gap-2.5">
                <div className="flex h-11 items-center gap-2 rounded-[10px] border border-[#141413]/15 bg-transparent px-1 text-[13px] tabular-nums">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                    className="flex h-8 w-8 items-center justify-center rounded-[7px] text-[#141413]/70 transition-colors hover:bg-[#141413]/[0.06] hover:text-[#141413] disabled:opacity-30 disabled:hover:bg-transparent focus:outline-none"
                  >
                    <Minus className="h-3.5 w-3.5 stroke-[1.75]" />
                  </button>
                  <span className="min-w-[16px] text-center font-medium text-[#141413]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(9, q + 1))}
                    disabled={quantity >= 9}
                    aria-label="Increase quantity"
                    className="flex h-8 w-8 items-center justify-center rounded-[7px] text-[#141413]/70 transition-colors hover:bg-[#141413]/[0.06] hover:text-[#141413] disabled:opacity-30 disabled:hover:bg-transparent focus:outline-none"
                  >
                    <Plus className="h-3.5 w-3.5 stroke-[1.75]" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onAddToBag(medicine, quantity)}
                  className="flex h-11 flex-1 items-center justify-center rounded-[10px] bg-[#141413] px-4 text-[13px] font-medium tracking-[-0.01em] text-[#F5F3EE] tabular-nums transition-colors hover:bg-[#292826] active:scale-[0.99] focus:outline-none"
                >
                  {quantity === 1
                    ? 'Add to Bag'
                    : `Add ${quantity} to Bag · $${(medicine.price * quantity).toFixed(2)}`}
                </button>
              </div>
            </motion.aside>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
