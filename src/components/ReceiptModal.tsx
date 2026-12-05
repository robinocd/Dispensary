import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Minus, Plus, Printer, RotateCcw, X } from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { CartItem } from '../types';

interface ReceiptModalProps {
  open: boolean;
  items: CartItem[];
  onClose: () => void;
  onUpdateQty: (medicineId: string, delta: number) => void;
  onStartPrinting: () => void;
  onPrintComplete: () => void;
  onConfirmAndReset: () => void;
}

const PRINT_DURATION_MS = 1550;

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
  onStartPrinting,
  onPrintComplete,
  onConfirmAndReset,
}) => {
  const [stage, setStage] = useState<'review' | 'printing' | 'printed'>('review');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!open) {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setStage('review');
    }
    return () => {
      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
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
    if (items.length === 0 || stage !== 'review') return;
    setStage('printing');
    soundEngine.playPrinterFeed(PRINT_DURATION_MS);
    onStartPrinting();

    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setStage('printed');
      soundEngine.playReceiptConfirm();
      onPrintComplete();
    }, PRINT_DURATION_MS);
  };

  const handleNewVisit = () => {
    soundEngine.playPaperTear();
    setStage('review');
    onConfirmAndReset();
  };

  const handleDismiss = () => {
    if (stage === 'printing') return; // Wait for live print feed to finish cleanly
    if (stage === 'printed') {
      handleNewVisit();
    } else {
      onClose();
    }
  };

  const isPrinting = stage === 'printing';
  const isPrinted = stage === 'printed';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-300 ${
            isPrinting || isPrinted
              ? 'bg-black/32 backdrop-blur-[2px] sm:justify-start sm:pl-[12vw]'
              : 'bg-black/52 backdrop-blur-md'
          }`}
          onClick={handleDismiss}
        >
          <motion.div
            role="dialog"
            aria-label="Thermal POS Receipt"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.97 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-[366px] max-w-[calc(100vw-2rem)] drop-shadow-[0_32px_70px_rgba(0,0,0,0.5)]"
          >
            {/* Sleek Architectural Dark Printer-Slot Lip (visible & active during print feed) */}
            <div className="relative z-20 mx-auto w-[374px] max-w-full rounded-t-[12px] rounded-b-[6px] border border-white/10 bg-[#1B1C1E] px-4 py-2.5 shadow-[0_12px_28px_rgba(0,0,0,0.45)]">
              <div className="flex items-center justify-between text-[9.5px] font-medium uppercase tracking-[0.12em] text-white/55">
                <span className="flex items-center gap-2">
                  <span
                    className={`h-1.5 w-1.5 rounded-full transition-colors ${
                      isPrinting
                        ? 'bg-amber-400 animate-pulse'
                        : isPrinted
                          ? 'bg-emerald-400'
                          : 'bg-emerald-400/75'
                    }`}
                  />
                  <span>
                    {isPrinting
                      ? 'THERMAL FEED · PRINTING'
                      : isPrinted
                        ? 'RECEIPT READY'
                        : 'DISPENSARY 01 · THERMAL POS'}
                  </span>
                </span>
                <span className="tabular-nums text-white/40">80MM</span>
              </div>
              {/* Recessed mechanical paper exit slot */}
              <div className="mt-2 h-[5px] w-full rounded-full bg-[#090A0B] shadow-inner" />
            </div>

            {/* Paper Container Masked at Printer-Slot Exit Edge */}
            <div className="relative -mt-1.5 overflow-hidden px-1 pt-0.5">
              <motion.div
                key={isPrinting ? 'feeding' : 'settled'}
                initial={
                  isPrinting
                    ? {
                        clipPath: 'inset(0% 0% 96% 0%)',
                        y: -36,
                      }
                    : false
                }
                animate={{
                  clipPath: 'inset(0% 0% 0% 0%)',
                  y: 0,
                }}
                transition={
                  isPrinting
                    ? {
                        duration: PRINT_DURATION_MS / 1000,
                        ease: [0.22, 0.61, 0.36, 1],
                      }
                    : { duration: 0.2 }
                }
              >
                {/* Top Serrated Thermal Paper Edge */}
                <SerratedEdge />

                <div className="relative bg-[#FAF9F5] px-6 py-5 text-[#111111] font-mono">
                  {/* Subtle Close Button */}
                  <button
                    type="button"
                    onClick={handleDismiss}
                    disabled={isPrinting}
                    aria-label="Close receipt"
                    className="absolute right-4 top-3 flex h-7 w-7 items-center justify-center rounded-full text-black/40 transition hover:bg-black/[0.06] hover:text-black disabled:opacity-25 focus:outline-none"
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

                  {/* Itemized List */}
                  <div className="max-h-[210px] space-y-3 overflow-y-auto pr-0.5">
                    {items.length === 0 ? (
                      <div className="py-7 text-center">
                        <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-black/75">
                          NO ITEMS IN BAG
                        </div>
                        <p className="mt-1.5 font-sans text-[12px] text-black/45">
                          Ask the pharmacist, write a note, or browse Bays 01–03.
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

                          {stage === 'review' ? (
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

                  {/* Stamped PAID · PRINTED Badge */}
                  <AnimatePresence>
                    {isPrinted && (
                      <motion.div
                        initial={{ opacity: 0, scale: 1.35, rotate: -10 }}
                        animate={{ opacity: 1, scale: 1, rotate: -3.5 }}
                        exit={{ opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                        className="my-4 flex justify-center"
                      >
                        <div className="inline-block rounded-[4px] border-2 border-[#1E4335] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#1E4335]">
                          PAID · PRINTED
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* High-Density Code-128 Style SVG Barcode */}
                  <div className="mt-5 flex flex-col items-center">
                    <svg
                      viewBox={`0 0 ${barcode.totalW} 40`}
                      className="h-9 w-full max-w-[250px]"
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

                  {/* Action CTA: Confirm & Print Receipt -> Printing... -> Tear & New Visit */}
                  <div className="mt-5">
                    {stage === 'review' && (
                      <button
                        type="button"
                        disabled={items.length === 0}
                        onClick={handleConfirmPrint}
                        className="flex h-11 w-full items-center justify-center gap-2 rounded-[10px] bg-[#141413] font-sans text-[13px] font-medium tracking-[-0.01em] text-[#FAF9F5] transition hover:bg-[#292826] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-30 focus:outline-none"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        <span>Confirm &amp; Print Receipt</span>
                      </button>
                    )}
                    {isPrinting && (
                      <div className="flex h-11 w-full items-center justify-center gap-2 rounded-[10px] border border-black/15 bg-black/[0.04] font-sans text-[12.5px] font-medium text-[#141413]/75">
                        <span className="h-2 w-2 rounded-full bg-[#1E4335] animate-ping" />
                        <span>Printing on counter thermal slip…</span>
                      </div>
                    )}
                    {isPrinted && (
                      <button
                        type="button"
                        onClick={handleNewVisit}
                        className="flex h-11 w-full items-center justify-center gap-2 rounded-[10px] border border-[#141413] bg-transparent font-sans text-[13px] font-medium tracking-[-0.01em] text-[#141413] transition hover:bg-[#141413] hover:text-[#FAF9F5] active:scale-[0.98] focus:outline-none"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Tear Receipt &amp; New Visit</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Bottom Serrated Thermal Paper Edge */}
                <SerratedEdge flip />
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
