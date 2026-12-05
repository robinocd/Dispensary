import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { matchMedicinesFromNote, QUICK_SYMPTOM_CHIPS } from '../data/medicines';

interface NoteSlipModalProps {
  open: boolean;
  initialNote: string;
  onClose: () => void;
  onPlaceOnCounter: (note: string) => void;
}

export const NoteSlipModal: React.FC<NoteSlipModalProps> = ({
  open,
  initialNote,
  onClose,
  onPlaceOnCounter,
}) => {
  const [text, setText] = useState(initialNote);

  useEffect(() => {
    if (open) setText(initialNote);
  }, [open, initialNote]);

  const timestamp = useMemo(() => {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
  }, [open]);

  const previewMatches = useMemo(() => matchMedicinesFromNote(text), [text]);

  const appendChip = (chip: string) => {
    setText((prev) => {
      const trimmed = prev.trim();
      if (!trimmed) return chip;
      if (trimmed.toLowerCase().includes(chip.toLowerCase())) return prev;
      return `${trimmed}, ${chip}`;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onPlaceOnCounter(text.trim());
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 backdrop-blur-md p-4"
          onClick={onClose}
        >
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, scale: 0.96, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 10 }}
            transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-[420px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-[20px] bg-[#F7F4ED] text-[#141413] border border-black/[0.08] shadow-[0_32px_80px_rgba(0,0,0,0.45)]"
          >
            {/* ===== CRISP TOP PRESCRIPTION HEADER ===== */}
            <div className="flex items-center justify-between border-b border-[#141413]/15 px-6 py-4">
              <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.08em] text-[#141413]/75">
                <span className="font-semibold text-[#141413]">DISPENSARY 01 // RX NOTE</span>
                <span className="text-[#141413]/25">·</span>
                <span className="tabular-nums text-[#141413]/55">{timestamp}</span>
                <span className="text-[#141413]/25">·</span>
                <span className="tabular-nums text-[#141413]/55">NO. 0042</span>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close consultation slip"
                className="flex h-7 w-7 items-center justify-center rounded-full text-[#141413]/50 transition hover:bg-[#141413]/[0.07] hover:text-[#141413] focus:outline-none"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* ===== BODY ===== */}
            <div className="px-6 pt-5 pb-6">
              <div className="flex items-baseline justify-between">
                <label
                  htmlFor="rx-note-input"
                  className="text-[19px] font-semibold tracking-[-0.025em] text-[#141413]"
                >
                  Consultation Slip
                </label>
                {text.trim().length > 0 && (
                  <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[#1E4335] tabular-nums">
                    {previewMatches.length} {previewMatches.length === 1 ? 'MATCH' : 'MATCHES'}
                  </span>
                )}
              </div>

              {/* Generous Ruled-Feel Paper Writing Area */}
              <div
                className="mt-4 rounded-[12px] border border-[#141413]/12 bg-[#FAF8F2] px-4 py-1"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(to bottom, transparent 0px, transparent 31px, rgba(20,20,19,0.09) 31px, rgba(20,20,19,0.09) 32px)',
                  backgroundPosition: '0 4px',
                }}
              >
                <textarea
                  id="rx-note-input"
                  rows={4}
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Describe symptoms or list medications..."
                  autoFocus
                  className="w-full resize-none bg-transparent py-1 text-[15px] leading-[32px] tracking-[-0.01em] text-[#141413] placeholder:text-[#141413]/35 focus:outline-none"
                />
              </div>

              {/* Quick-Select Monochrome Hairline Symptom Chips */}
              <div className="mt-5">
                <div className="mb-2.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#141413]/45">
                  COMMON INDICATIONS
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_SYMPTOM_CHIPS.map((chip) => {
                    const selected = text.toLowerCase().includes(chip.toLowerCase());
                    return (
                      <button
                        key={chip}
                        type="button"
                        onClick={() => appendChip(chip)}
                        className={`rounded-full border px-3 py-1 text-[11.5px] font-medium tracking-[-0.01em] transition focus:outline-none ${
                          selected
                            ? 'border-[#141413] bg-[#141413] text-[#F7F4ED]'
                            : 'border-[#141413]/15 bg-transparent text-[#141413]/80 hover:border-[#141413] hover:bg-[#141413] hover:text-[#F7F4ED]'
                        }`}
                      >
                        {chip}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Bottom Action Bar */}
              <div className="mt-7 flex items-center justify-between border-t border-[#141413]/12 pt-4">
                <button
                  type="button"
                  onClick={() => setText('')}
                  disabled={!text.trim()}
                  className="px-2 py-2 text-[12.5px] font-medium text-[#141413]/55 transition hover:text-[#141413] disabled:opacity-30 disabled:cursor-not-allowed focus:outline-none"
                >
                  Clear
                </button>

                <button
                  type="submit"
                  disabled={!text.trim()}
                  className="flex h-11 items-center gap-2 rounded-full bg-[#141413] px-6 text-[13px] font-medium tracking-[-0.01em] text-[#F7F4ED] transition hover:bg-[#262624] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-30 focus:outline-none"
                >
                  <span>Place on Counter</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
