import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Minus, Plus, RotateCcw, X } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { CartItem } from '../types';

interface ReceiptModalProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (medicineId: string, delta: number) => void;
  onConfirmAndReset: () => void;
}

/** Crisp SVG serrated thermal-paper edge (top or bottom) */
const SerratedEdge: React.FC<{ flip?: boolean }> = ({ flip = false }) => {
  const teeth = 30;
  const width = 360;
  const step = width / teeth;
  const points: string[] = [];

  if (!flip) {
    points.push(`0,10`);
    for (let i = 0; i < teeth; i++) {
      const x1 = i * step + step / 2;
      const x2 = (i + 1) * step;
      points.push(`${x1.toFixed(1)},0`);
      points.push(`${x2.toFixed(1)},10`);
    }
    points.push(`${width},10`);
  } else {
    points.push(`0,0`);
    for (let i = 0; i < teeth; i++) {
      const x1 = i * step + step / 2;
      const x2 = (i + 1) * step;
      points.push(`${x1.toFixed(1)},10`);
      points.push(`${x2.toFixed(1)},0`);
    }
    points.push(`${width},0`);
  }

  return (
    <svg
      viewBox={`0 0 ${width} 10`}
      preserveAspectRatio="none"
      className="block h-[10px] w-full"
      aria-hidden="true"
    >
      <polygon points={points.join(' ')} fill="#FAF9F5" />
    </svg>
  );
};

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  open,
  items,
  onClose,
  onUpdateQty,
  onConfirmAndReset,
}) => {
  const [stamped, setStamped] = useState(false);

  useEffect(() => {
    if (!open) setStamped(false);
  }, [open]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.medicine.price * item.quantity, 0),
    [items]
  );
  const tax = subtotal * 0.08;
  const total = subtotal + tax;

  const receiptNo = useMemo(() => {
    const n = 1040 + items.reduce((s, i) => s + i.quantity * 7, 0);
    return `D01-${n}`;
  }, [items]);

  const dateLabel = useMemo(() => {
    const now = new Date();
    const d = now.toISOString().slice(0, 10);
    const t = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    return `${d} · ${t}`;
  }, [open]);

  // High-density Code-128 style vector barcode
  const barcode = useMemo(() => {
    const bars: { x: number; w: number }[] = [];
    let x = 0;
    const weights = [2, 1, 1, 3, 1, 2, 1, 1, 3, 2, 1, 1, 2, 3, 1, 1, 2, 1];
    for (let i = 0; i < 66; i++) {
      const w = weights[(i * 7 + 3) % weights.length];
      if (i % 2 === 0) bars.push({ x, w });
      x += w + 1.1;
    }
    return { bars, totalW: x };
  }, []);

  const handleConfirmPrint = () => {
    if (items.length === 0 || stamped) return;
    soundEngine.playReceiptConfirm();
    setStamped(true);
  };

  const handleNewVisit = () => {
    setStamped(false);
    onConfirmAndReset();
  };

  /** Once stamped PAID // DISPENSED, dismissing via X or backdrop triggers the same clean visit reset */
  const handleDismiss = () => {
    if (stamped) {
      handleNewVisit();
    } else {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-md p-4"
          onClick={handleDismiss}
        >
          <motion.div
            role="dialog"
            aria-label="Thermal POS Receipt"
            initial={{ opacity: 0, y: 28, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-[360px] max-w-[calc(100vw-2rem)] drop-shadow-[0_32px_70px_rgba(0,0,0,0.5)]"
          >
            {/* Top Serrated Thermal Paper Edge */}
            <SerratedEdge />

            <div className="relative bg-[#FAF9F5] px-6 py-5 text-[#111111] font-mono">
              {/* Subtle Close Button (also resets visit if receipt is already PAID // DISPENSED) */}
              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Close receipt"
                className="absolute right-4 top-3 flex h-7 w-7 items-center justify-center rounded-full text-black/40 transition hover:bg-black/[0.06] hover:text-black focus:outline-none"
              >
                <X className="h-3.5 w-3.5" />
              </button>

              {/* Centered Apothecary + Cross Mark & Store Header */}
              <div className="flex flex-col items-center text-center">
                <div className="flex h-7 w-7 items-center justify-center text-[#111111]">
                  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
                    <rect x="9.5" y="3" width="5" height="18" />
                    <rect x="3" y="9.5" width="18" height="5" />
                  </svg>
                </div>
                <div className="mt-2 text-[12px] font-semibold tracking-[0.14em] text-[#111111]">
                  DISPENSARY 01 — TOKYO
                </div>
                <div className="mt-1 text-[10px] uppercase tracking-[0.08em] text-black/50 tabular-nums">
                  {dateLabel} · #{receiptNo}
                </div>
              </div>

              {/* Dashed Divider */}
              <div className="my-4 border-t border-dashed border-black/20" />

              {/* Itemized List with Inline - / + Micro-Adjusters */}
              <div className="max-h-[225px] space-y-3 overflow-y-auto pr-0.5">
                {items.length === 0 ? (
                  <div className="py-7 text-center">
                    <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-black/75">
                      NO ITEMS IN BAG
                    </div>
                    <p className="mt-1.5 font-sans text-[12px] text-black/45">
                      Write a consultation slip or select formulations from Shelves 01–03.
                    </p>
                  </div>
                ) : (
                  items.map(({ medicine, quantity }) => (
                    <div key={medicine.id} className="flex items-center justify-between gap-2.5">
                      <div className="min-w-0 flex-1">
                        <div className="truncate font-sans text-[13px] font-medium tracking-[-0.015em] text-[#111111]">
                          {medicine.name}
                        </div>
                        <div className="mt-0.5 text-[10px] uppercase tracking-[0.06em] text-black/45 tabular-nums">
                          {medicine.sku} · ${medicine.price.toFixed(2)}
                        </div>
                      </div>

                      {!stamped ? (
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(medicine.id, -1)}
                            aria-label={`Decrease ${medicine.name}`}
                            className="flex h-5 w-5 items-center justify-center rounded-full border border-black/15 text-black/70 transition hover:bg-black hover:text-white focus:outline-none"
                          >
                            <Minus className="h-2.5 w-2.5" />
                          </button>
                          <span className="w-5 text-center text-[11px] font-semibold tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(medicine.id, 1)}
                            aria-label={`Increase ${medicine.name}`}
                            className="flex h-5 w-5 items-center justify-center rounded-full border border-black/15 text-black/70 transition hover:bg-black hover:text-white focus:outline-none"
                          >
                            <Plus className="h-2.5 w-2.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-[11px] text-black/55 tabular-nums">×{quantity}</span>
                      )}

                      <div className="w-14 text-right text-[12px] font-semibold tabular-nums text-[#111111]">
                        ${(medicine.price * quantity).toFixed(2)}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Dashed Divider */}
              <div className="my-4 border-t border-dashed border-black/20" />

              {/* Totals Block */}
              <div className="space-y-1.5 text-[10.5px] uppercase tracking-[0.06em] tabular-nums">
                <div className="flex justify-between text-black/55">
                  <span>SUBTOTAL</span>
                  <span>${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-black/55">
                  <span>DISPENSARY TAX (8.0%)</span>
                  <span>${tax.toFixed(2)}</span>
                </div>
                <div className="mt-2.5 flex items-baseline justify-between border-t border-black/15 pt-2.5 text-[14px] font-semibold text-[#111111]">
                  <span>TOTAL</span>
                  <span className="text-[16px]">${total.toFixed(2)}</span>
                </div>
              </div>

              {/* Stamped PAID // DISPENSED Ink Badge Overlay */}
              <AnimatePresence>
                {stamped && (
                  <motion.div
                    initial={{ opacity: 0, scale: 1.35, rotate: -10 }}
                    animate={{ opacity: 1, scale: 1, rotate: -4 }}
                    exit={{ opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                    className="my-4 flex justify-center"
                  >
                    <div className="inline-block rounded-[4px] border-2 border-[#1E4335] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1E4335]">
                      PAID // DISPENSED
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* High-Density Code-128 Style SVG Barcode */}
              <div className="mt-5 flex flex-col items-center">
                <svg
                  viewBox={`0 0 ${barcode.totalW} 40`}
                  className="h-10 w-full max-w-[260px]"
                  aria-hidden="true"
                >
                  {barcode.bars.map((b, idx) => (
                    <rect key={idx} x={b.x} y={0} width={b.w} height={40} fill="#111111" />
                  ))}
                </svg>
                <span className="mt-1.5 text-[9.5px] uppercase tracking-[0.24em] text-black/45 tabular-nums">
                  {receiptNo}-JP-OTC
                </span>
              </div>

              {/* Action CTA: Confirm & Print Receipt -> New Visit */}
              <div className="mt-5">
                {!stamped ? (
                  <button
                    type="button"
                    disabled={items.length === 0}
                    onClick={handleConfirmPrint}
                    className="flex h-11 w-full items-center justify-center rounded-full bg-[#111111] font-sans text-[13px] font-medium tracking-[-0.01em] text-[#FAF9F5] transition hover:bg-black/85 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-30 focus:outline-none"
                  >
                    Confirm &amp; Print Receipt
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleNewVisit}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[#111111] bg-transparent font-sans text-[13px] font-medium tracking-[-0.01em] text-[#111111] transition hover:bg-[#111111] hover:text-[#FAF9F5] active:scale-[0.98] focus:outline-none"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>New Visit</span>
                  </button>
                )}
              </div>
            </div>

            {/* Bottom Serrated Thermal Paper Edge */}
            <SerratedEdge flip />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
