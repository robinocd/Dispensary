import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, MessageCircle, PenLine, Volume2, VolumeX } from 'lucide-react';
import { ZONES } from '../data/medicines';
import { OperatorPhase, ZoneId } from '../types';

interface HUDProps {
  activeZone: ZoneId;
  muted: boolean;
  bagCount: number;
  bagTotal: number;
  hasNote: boolean;
  readyToRing: boolean;
  chatOpen: boolean;
  operatorPhase: OperatorPhase;
  operatorCaption: string | null;
  onSelectZone: (zone: ZoneId) => void;
  onToggleMute: () => void;
  onOpenNoteModal: () => void;
  onToggleChat: () => void;
  onRingBell: () => void;
  onOpenCheckout: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  activeZone,
  muted,
  bagCount,
  bagTotal,
  hasNote,
  readyToRing,
  chatOpen,
  operatorPhase,
  operatorCaption,
  onSelectZone,
  onToggleMute,
  onOpenNoteModal,
  onToggleChat,
  onRingBell,
  onOpenCheckout,
}) => {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-5 sm:p-7">
      {/* ===== TOP-LEFT: BORDERLESS SWISS ARCHITECTURAL WORDMARK (left-7 top-6) ===== */}
      <div className="pointer-events-none fixed left-7 top-6 z-20 flex h-9 items-center gap-2.5 select-none">
        <svg
          width="11"
          height="11"
          viewBox="0 0 11 11"
          fill="none"
          aria-hidden="true"
          className="shrink-0 text-[#F5F3EE] drop-shadow-[0_1px_6px_rgba(0,0,0,0.5)]"
        >
          <path
            d="M5.5 0.75V10.25M0.75 5.5H10.25"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="square"
          />
        </svg>
        <h1 className="text-[12px] font-semibold uppercase tracking-[0.16em] leading-none text-[#F5F3EE] [text-shadow:0_1px_10px_rgba(0,0,0,0.48)]">
          DISPENSARY 01
        </h1>
      </div>

      {/* ===== TOP BAR: Center Zone Pill · Right Sound Button ===== */}
      <div className="relative flex items-center justify-end min-h-[36px]">
        {/* Top-Center: Whisper-Thin Frosted Obsidian Zone Pill */}
        <div className="pointer-events-none absolute inset-x-0 top-0 hidden sm:flex justify-center">
          <nav
            aria-label="Pharmacy Zones"
            className="pointer-events-auto flex items-center h-9 rounded-full bg-[#0F1110]/[0.78] p-1 backdrop-blur-2xl border border-white/[0.10] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.45)]"
          >
            {ZONES.map((zone) => {
              const active = activeZone === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => onSelectZone(zone.id)}
                  className={`relative h-7 rounded-full px-3.5 text-[12px] font-medium tracking-[-0.01em] transition-colors focus:outline-none ${
                    active ? 'text-[#111111]' : 'text-white/75 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="hud-active-zone"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 rounded-full bg-white shadow-sm"
                    />
                  )}
                  <span className="relative z-10">{zone.shortLabel}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Top-Right: Minimal 36x36 Circular Frosted Sound Toggle */}
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          className="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full bg-[#0F1110]/[0.78] text-white/85 backdrop-blur-2xl border border-white/[0.10] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.45)] transition hover:bg-[#0F1110]/90 hover:text-white active:scale-95 focus:outline-none"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile Zone Switcher Fallback */}
      <nav
        aria-label="Pharmacy Zones Mobile"
        className="pointer-events-auto mx-auto mt-3 flex sm:hidden items-center h-9 rounded-full bg-[#0F1110]/[0.78] p-1 backdrop-blur-2xl border border-white/[0.10] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.45)]"
      >
        {ZONES.map((zone) => {
          const active = activeZone === zone.id;
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => onSelectZone(zone.id)}
              className={`relative h-7 rounded-full px-3 text-[11.5px] font-medium transition-colors focus:outline-none ${
                active ? 'text-[#111111]' : 'text-white/75'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="hud-active-zone-mobile"
                  className="absolute inset-0 rounded-full bg-white"
                />
              )}
              <span className="relative z-10">{zone.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* ===== EPHEMERAL PHARMACIST WHISPER TOAST (Hidden when Pharmacist Chat panel is open) ===== */}
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-20 flex justify-center px-4">
        <AnimatePresence mode="wait">
          {!chatOpen && operatorCaption && (
            <motion.div
              key={operatorCaption}
              initial={{ opacity: 0, y: 8, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: 4, filter: 'blur(6px)' }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-[90vw]"
            >
              <div className="flex items-center gap-2.5 rounded-full bg-[#0F1110]/[0.80] px-4 py-2 text-[12px] leading-none text-white/95 backdrop-blur-2xl border border-white/[0.10] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.45)]">
                <span className="shrink-0 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.08em] text-[#DFC088]">
                  PHARMACIST · RPh
                </span>
                <span className="h-3 w-px shrink-0 bg-white/15" />
                <span className="truncate max-w-[360px] sm:max-w-[460px] tracking-[-0.01em]">
                  {operatorCaption}
                </span>
                {operatorPhase === 'fetching' && (
                  <span className="ml-0.5 flex shrink-0 items-center gap-0.5" aria-hidden="true">
                    <span className="h-1 w-1 rounded-full bg-white/70 animate-pulse" />
                    <span className="h-1 w-1 rounded-full bg-white/70 animate-pulse [animation-delay:150ms]" />
                    <span className="h-1 w-1 rounded-full bg-white/70 animate-pulse [animation-delay:300ms]" />
                  </span>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ===== BOTTOM-CENTER FLOATING DOCK ===== */}
      <div className="mt-auto flex items-center justify-center">
        <div className="pointer-events-auto flex items-center gap-2.5">
          {/* Ask Pharmacist Frosted Dark-Glass Pill */}
          <button
            type="button"
            onClick={onToggleChat}
            className={`flex h-11 items-center gap-2 rounded-full px-5 text-[13px] font-medium tracking-[-0.01em] backdrop-blur-2xl border shadow-[0_24px_60px_-12px_rgba(0,0,0,0.45)] transition active:scale-[0.98] focus:outline-none ${
              chatOpen
                ? 'bg-[#1D2420]/[0.92] text-[#F5EAD3] border-[#DFC088]/45'
                : 'bg-[#0F1110]/[0.78] text-white border-white/[0.10] hover:bg-[#0F1110]/90'
            }`}
          >
            <MessageCircle className={`h-[14px] w-[14px] ${chatOpen ? 'text-[#DFC088]' : 'text-white/80'}`} />
            <span>Ask Pharmacist</span>
          </button>

          {/* Counter Mode Action Pill: Write Note / Ring Bell */}
          <AnimatePresence mode="popLayout">
            {activeZone === 'counter' && (
              <motion.button
                key={readyToRing ? 'ring-bell' : 'write-note'}
                layout
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                type="button"
                onClick={readyToRing ? onRingBell : onOpenNoteModal}
                className="flex h-11 items-center gap-2 rounded-full bg-[#0F1110]/[0.78] px-5 text-[13px] font-medium tracking-[-0.01em] text-white backdrop-blur-2xl border border-white/[0.10] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.45)] transition hover:bg-[#0F1110]/90 active:scale-[0.98] focus:outline-none"
              >
                {readyToRing ? (
                  <>
                    <Bell className="h-[14px] w-[14px] text-[#DFC088]" />
                    <span>Ring Bell</span>
                  </>
                ) : (
                  <>
                    <PenLine className="h-[14px] w-[14px] text-white/80" />
                    <span>{hasNote ? 'Edit Note' : 'Write Note'}</span>
                  </>
                )}
              </motion.button>
            )}
          </AnimatePresence>

          {/* Primary CTA: Solid Pure-White Rounded-Full Checkout Pill */}
          <button
            type="button"
            onClick={onOpenCheckout}
            className="flex h-11 items-center gap-3 rounded-full bg-white px-6 text-[13px] font-medium tracking-[-0.01em] text-[#0E0F0E] border border-black/[0.06] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.38)] transition hover:bg-[#F2F2F0] active:scale-[0.98] focus:outline-none"
          >
            <span>Checkout</span>
            <span className="h-3.5 w-px bg-black/15" />
            <span className="font-mono text-[12px] font-medium tabular-nums text-[#0E0F0E]">
              ${bagTotal.toFixed(2)}
            </span>
            {bagCount > 0 && (
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#111312] px-1.5 font-mono text-[10px] font-medium tabular-nums text-white">
                {bagCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Whisper-quiet non-intrusive CC BY 4.0 attribution credit */}
      <div className="pointer-events-none fixed bottom-3.5 right-6 z-20 hidden sm:block select-none">
        <span className="text-[9px] font-normal tracking-[0.04em] text-[#F5F3EE]/40 [text-shadow:0_1px_4px_rgba(0,0,0,0.45)]">
          Pharmacist 3D: restore50 · CC BY 4.0
        </span>
      </div>
    </div>
  );
};
