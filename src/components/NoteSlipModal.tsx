import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { matchMedicinesFromNote, QUICK_SYMPTOM_CHIPS } from '../data/medicines';
import { BrandMark } from './BrandMark';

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
          transition={{ duration: 0.22 }}
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/45 backdrop-blur-md p-4"
          style={{ perspective: 1200 }}
          onClick={onClose}
        >
          {/* Physical Smoked-Walnut / Charcoal Architectural Clipboard lifting off counter */}
          <motion.form
            onSubmit={handleSubmit}
            initial={{ opacity: 0, y: 68, rotateX: 22, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
            exit={{ opacity: 0, y: 46, rotateX: 15, scale: 0.96 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: '50% 85%' }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-[436px] max-w-[calc(100vw-2rem)] rounded-[18px] border border-white/10 bg-[#221D1A] p-3.5 pt-7 shadow-[0_36px_90px_rgba(0,0,0,0.55)]"
          >
            {/* Subtle smoked-walnut directional grain & bevel sheen on clipboard frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[18px] opacity-40"
              style={{
                backgroundImage:
                  'linear-gradient(155deg, rgba(255,244,228,0.08) 0%, transparent 38%, rgba(0,0,0,0.28) 100%), repeating-linear-gradient(90deg, rgba(255,235,210,0.02) 0px, rgba(255,235,210,0.02) 2px, transparent 2px, transparent 9px)',
              }}
            />

            {/* ===== REALISTIC BRUSHED ANTIQUE-BRASS SPRING CLIP ===== */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-0 z-20 flex -translate-x-1/2 -translate-y-[10px] flex-col items-center"
            >
              {/* Top hanging arch / wire loop */}
              <div className="h-3.5 w-11 rounded-t-full border-[2.5px] border-b-0 border-[#CBB078] bg-gradient-to-b from-[#3A3028]/70 to-transparent shadow-sm" />
              {/* Brushed brass clip housing plate */}
              <div className="relative -mt-[2px] flex h-7 w-[124px] items-center justify-between rounded-[6px] border border-[#EAD49E]/40 bg-gradient-to-b from-[#DFC58C] via-[#BA9A5E] to-[#8C6F3D] px-3 shadow-[0_10px_20px_-4px_rgba(0,0,0,0.5)]">
                <span className="h-2 w-2 rounded-full border border-black/25 bg-gradient-to-br from-[#F3E2B8] to-[#866939]" />
                <span className="h-[2px] w-11 rounded-full bg-[#4A3A1E]/45" />
                <span className="h-2 w-2 rounded-full border border-black/25 bg-gradient-to-br from-[#F3E2B8] to-[#866939]" />
              </div>
              {/* Lower clamping lip pressing firmly onto cotton paper */}
              <div className="h-[7px] w-[108px] rounded-b-[4px] border-x border-b border-black/20 bg-gradient-to-b from-[#B39359] to-[#7F6436] shadow-[0_7px_14px_rgba(0,0,0,0.38)]" />
            </div>

            {/* ===== ELEVATED WARM-CREAM COTTON PAPER NOTE SHEET ===== */}
            <div className="relative z-10 overflow-hidden rounded-[6px] bg-[#F7F4EC] text-[#171614] shadow-[0_10px_26px_rgba(0,0,0,0.34)]">
              {/* Soft downward cast shadow from brass spring clip onto top paper edge */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-black/[0.08] via-black/[0.02] to-transparent"
              />
              {/* Fine cotton paper grain overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-[0.045]"
                style={{
                  backgroundImage:
                    'radial-gradient(rgba(23,22,20,0.45) 0.5px, transparent 0.5px)',
                  backgroundSize: '4px 4px',
                }}
              />

              {/* Printed Pharmacy Prescription Header */}
              <div className="relative flex items-center justify-between border-b border-[#171614]/12 px-5 pt-7 pb-3">
                <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.12em] text-[#7A766E]">
                  <BrandMark size={13} color="#171614" />
                  <span className="font-semibold text-[#171614]">
                    DISPENSARY — CONSULTATION NOTE
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#7A766E] tabular-nums">
                    {timestamp}
                  </span>
                  <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close consultation clipboard"
                    className="-mr-1 p-1 text-[#7A766E] transition-colors hover:text-[#171614] focus:outline-none"
                  >
                    <X className="h-3.5 w-3.5 stroke-[1.75]" />
                  </button>
                </div>
              </div>

              {/* Ruled Cotton Paper Body */}
              <div className="relative px-5 pt-4 pb-5">
                <div className="flex items-baseline justify-between">
                  <label
                    htmlFor="rx-note-input"
                    className="text-[18px] font-semibold tracking-[-0.025em] text-[#171614]"
                  >
                    Symptoms &amp; Request
                  </label>
                  {text.trim().length > 0 && (
                    <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#1E4335] tabular-nums">
                      {previewMatches.length}{' '}
                      {previewMatches.length === 1 ? 'MATCH READY' : 'MATCHES READY'}
                    </span>
                  )}
                </div>

                {/* Genuine Horizontal Ruled Cotton Writing Area */}
                <div
                  className="mt-3.5 border-y border-[#171614]/10 py-1"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(to bottom, transparent 0px, transparent 31px, rgba(23,22,20,0.10) 31px, rgba(23,22,20,0.10) 32px)',
                    backgroundPosition: '0 4px',
                  }}
                >
                  <textarea
                    id="rx-note-input"
                    rows={4}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Write symptoms, discomfort, or formulations needed..."
                    autoFocus
                    className="w-full resize-none bg-transparent py-1 text-[15px] font-normal leading-[32px] tracking-[-0.01em] text-[#171614] placeholder:text-[#171614]/35 focus:outline-none"
                  />
                </div>

                {/* Refined Hairline Quick-Indication Chips */}
                <div className="mt-4">
                  <div className="mb-2 text-[9.5px] font-medium uppercase tracking-[0.12em] text-[#7A766E]">
                    Quick Indications
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_SYMPTOM_CHIPS.map((chip) => {
                      const selected = text.toLowerCase().includes(chip.toLowerCase());
                      return (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => appendChip(chip)}
                          className={`rounded-[7px] border px-2.5 py-1 text-[11.5px] font-medium tracking-[-0.01em] transition-colors focus:outline-none ${
                            selected
                              ? 'border-[#141413] bg-[#141413] text-[#F7F4EC]'
                              : 'border-[#171614]/14 bg-transparent text-[#2C2B28] hover:border-[#141413] hover:bg-[#141413]/[0.05]'
                          }`}
                        >
                          {chip}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Bottom Action Bar tucked cleanly at bottom of cotton sheet */}
                <div className="mt-6 flex items-center justify-between border-t border-[#171614]/10 pt-4">
                  <button
                    type="button"
                    onClick={() => setText('')}
                    disabled={!text.trim()}
                    className="px-2 py-2 text-[12.5px] font-medium text-[#7A766E] transition-colors hover:text-[#171614] disabled:cursor-not-allowed disabled:opacity-30 focus:outline-none"
                  >
                    Clear
                  </button>

                  <button
                    type="submit"
                    disabled={!text.trim()}
                    className="flex h-10 items-center gap-2 rounded-[10px] bg-[#141413] px-5 text-[13px] font-medium tracking-[-0.01em] text-[#F7F4EC] transition-colors hover:bg-[#292826] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-30 focus:outline-none"
                  >
                    <span>Slide to Counter</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
