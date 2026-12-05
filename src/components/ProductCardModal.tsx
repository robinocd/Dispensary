import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Minus, Plus, X } from 'lucide-react';
import { BAY_META } from '../data/medicines';
import { Medicine, ShelfBayId } from '../types';

interface ProductCardModalProps {
  medicine: Medicine | null;
  onClose: () => void;
  onAddToBag: (medicine: Medicine, quantity: number) => void;
}

const CATEGORY_ACCENT: Record<ShelfBayId, string> = {
  relief: '#C85A3F',
  daily: '#2D6A4F',
  firstaid: '#356899',
};

export const ProductCardModal: React.FC<ProductCardModalProps> = ({
  medicine,
  onClose,
  onAddToBag,
}) => {
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (medicine) setQuantity(1);
  }, [medicine]);

  const accent = medicine ? CATEGORY_ACCENT[medicine.bay] : '#2D6A4F';
  const rxCode = medicine
    ? `RX-${medicine.sku.split('-').pop() ?? '01'}`
    : 'RX-01';

  return (
    <AnimatePresence>
      {medicine && (
        <motion.div
          key="monograph-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-40 bg-black/[0.18]"
          onClick={onClose}
        >
          {/* Static flex wrapper keeps card dead-center vertically without Framer Motion overriding translate-y */}
          <div className="pointer-events-none fixed inset-y-0 right-6 z-40 flex items-center py-[70px]">
            <motion.aside
              role="dialog"
              aria-label={`${medicine.name} Monograph`}
              initial={{ opacity: 0, x: 24, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 18, scale: 0.98 }}
              transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="pointer-events-auto flex w-[360px] max-w-[calc(100vw-3rem)] max-h-[calc(100vh-140px)] flex-col overflow-hidden rounded-[24px] bg-[#111312]/[0.92] text-white backdrop-blur-2xl border border-white/[0.10] shadow-[0_32px_80px_-16px_rgba(0,0,0,0.55)]"
            >
              {/* ===== COMPACT HEADER STUDIO STRIP (~115px) ===== */}
              <div className="relative shrink-0 h-[116px] overflow-hidden border-b border-white/[0.08] bg-gradient-to-b from-white/[0.04] via-black/25 to-black/45 px-5 py-3.5 flex items-center justify-between">
                {/* Left Studio Metadata & Mini Packaging Thumbnail */}
                <div className="flex items-center gap-4">
                  {/* Crisp 2D Swiss Packaging Miniature */}
                  <div
                    className="relative flex h-[84px] w-[64px] shrink-0 flex-col justify-between overflow-hidden rounded-[5px] border border-white/15 shadow-[0_12px_26px_rgba(0,0,0,0.55)]"
                    style={{ backgroundColor: medicine.palette.base }}
                  >
                    <div
                      className="flex items-center justify-between px-1.5 py-1"
                      style={{ backgroundColor: medicine.palette.band }}
                    >
                      <span
                        className="font-mono text-[5.5px] font-semibold tracking-[0.06em]"
                        style={{
                          color: medicine.palette.band.toLowerCase().startsWith('#f')
                            ? '#1E4335'
                            : '#FAF6EE',
                        }}
                      >
                        + D01
                      </span>
                      <span
                        className="font-mono text-[5.5px] opacity-80"
                        style={{
                          color: medicine.palette.band.toLowerCase().startsWith('#f')
                            ? '#1E4335'
                            : '#FAF6EE',
                        }}
                      >
                        {BAY_META[medicine.bay].code}
                      </span>
                    </div>

                    <div className="px-1.5">
                      <div
                        className="text-[7.5px] font-semibold leading-[1.1] tracking-[-0.02em]"
                        style={{ color: medicine.palette.text }}
                      >
                        {medicine.name}
                      </div>
                    </div>

                    <div className="flex items-end justify-between px-1.5 pb-1">
                      <div className="flex items-end gap-[1px] h-2 opacity-80">
                        {[1.5, 1, 2, 1, 1.5, 2, 1, 1.5].map((w, i) => (
                          <span
                            key={i}
                            style={{
                              width: `${w}px`,
                              height: '100%',
                              backgroundColor: medicine.palette.text,
                            }}
                          />
                        ))}
                      </div>
                      <span
                        className="font-mono text-[6px] font-semibold tabular-nums"
                        style={{ color: medicine.palette.text }}
                      >
                        ${medicine.price.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* RX Metadata + Category Color Bar */}
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-2">
                      <span
                        className="h-3.5 w-1 rounded-full"
                        style={{ backgroundColor: accent }}
                      />
                      <span className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-white/90">
                        {rxCode}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-white/45">
                      {medicine.sku}
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-white/65">
                      BAY {BAY_META[medicine.bay].code} · {BAY_META[medicine.bay].title}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close product monograph"
                  className="self-start flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.08] text-white/75 transition hover:bg-white/[0.16] hover:text-white focus:outline-none"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* ===== SCROLL-SAFE COMPACT BODY ===== */}
              <div className="flex-1 overflow-y-auto px-5 py-4">
                {/* Title Block */}
                <div>
                  <h2 className="text-[22px] font-semibold tracking-[-0.025em] text-white leading-tight">
                    {medicine.name}
                  </h2>
                  <p className="mt-0.5 text-[12.5px] text-white/55 tracking-[-0.01em]">
                    {medicine.genericName}
                  </p>
                </div>

                {/* 2×2 Hairline Clinical Spec Grid */}
                <div className="mt-3.5 grid grid-cols-2 overflow-hidden rounded-[12px] border border-white/[0.10] bg-white/[0.02]">
                  <div className="border-b border-r border-white/[0.10] px-3 py-2">
                    <div className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-white/40">
                      DOSAGE
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] font-medium text-white/95">
                      {medicine.dosage}
                    </div>
                  </div>

                  <div className="border-b border-white/[0.10] px-3 py-2">
                    <div className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-white/40">
                      CATEGORY
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[11px] font-medium text-white/95">
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: accent }}
                      />
                      <span>{BAY_META[medicine.bay].title}</span>
                    </div>
                  </div>

                  <div className="border-r border-white/[0.10] px-3 py-2">
                    <div className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-white/40">
                      FORM
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] font-medium text-white/95 truncate">
                      {medicine.form}
                    </div>
                  </div>

                  <div className="px-3 py-2">
                    <div className="font-mono text-[9.5px] uppercase tracking-[0.08em] text-white/40">
                      UNIT PRICE
                    </div>
                    <div className="mt-0.5 font-mono text-[11px] font-medium tabular-nums text-white/95">
                      ${medicine.price.toFixed(2)}
                    </div>
                  </div>
                </div>

                {/* Indications + Refined Hairline Symptom Tags */}
                <p className="mt-3.5 text-[12.5px] leading-[1.5] text-white/70">
                  {medicine.description}
                </p>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {medicine.keywords.slice(0, 5).map((kw) => (
                    <span
                      key={kw}
                      className="rounded-full border border-white/[0.12] px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.06em] text-white/60"
                    >
                      {kw}
                    </span>
                  ))}
                </div>
              </div>

              {/* ===== PINNED FOOTER ACTION BAR (100% Visible Without Scrolling) ===== */}
              <div className="shrink-0 flex items-center gap-2.5 border-t border-white/[0.08] bg-black/20 px-5 py-3.5">
                <div className="flex h-10 items-center rounded-full border border-white/[0.12] bg-white/[0.05] px-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white focus:outline-none"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-6 text-center font-mono text-[12px] font-medium tabular-nums text-white">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(9, q + 1))}
                    aria-label="Increase quantity"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white focus:outline-none"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => onAddToBag(medicine, quantity)}
                  className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-white px-5 text-[13px] font-medium tracking-[-0.01em] text-[#0E0F0E] transition hover:bg-[#F2F2F0] active:scale-[0.98] focus:outline-none"
                >
                  <span>Add to Bag</span>
                  <span className="text-black/30">·</span>
                  <span className="font-mono text-[12px] font-medium tabular-nums">
                    ${(medicine.price * quantity).toFixed(2)}
                  </span>
                </button>
              </div>
            </motion.aside>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
