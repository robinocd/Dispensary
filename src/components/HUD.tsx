import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, MessageCircle, PenLine } from 'lucide-react';
import { ZONES } from '../data/medicines';
import { OperatorPhase, PrinterStatus, ZoneId } from '../types';

interface HUDProps {
  activeZone: ZoneId;
  muted: boolean;
  bagCount: number;
  bagTotal: number;
  trayCount: number;
  hasNote: boolean;
  noteModalOpen: boolean;
  readyToRing: boolean;
  chatOpen: boolean;
  operatorPhase: OperatorPhase;
  printerStatus: PrinterStatus;
  onSelectZone: (zone: ZoneId) => void;
  onToggleMute: () => void;
  onOpenNoteModal: () => void;
  onToggleChat: () => void;
  onRingBell: () => void;
  onPackAllTray: () => void;
  onOpenCheckout: () => void;
}

/** Animated 4-bar mini waveform (Audio ON) vs minimal muted resting bars (Audio OFF) */
const AudioWaveformIcon: React.FC<{ muted: boolean }> = ({ muted }) => {
  if (muted) {
    return (
      <div className="flex items-center gap-[2.5px] opacity-45" aria-hidden="true">
        {[3, 3, 3, 3].map((h, i) => (
          <span
            key={i}
            style={{ height: `${h}px` }}
            className="w-[2px] rounded-full bg-[#F5F2EB]"
          />
        ))}
      </div>
    );
  }

  const barConfigs = [
    { heights: [4, 11, 5, 9, 4], duration: 1.15, delay: 0 },
    { heights: [9, 4, 13, 6, 9], duration: 0.95, delay: 0.12 },
    { heights: [5, 13, 6, 11, 5], duration: 1.05, delay: 0.24 },
    { heights: [7, 4, 10, 4, 7], duration: 1.2, delay: 0.08 },
  ];

  return (
    <div className="flex h-3.5 items-center gap-[2.5px]" aria-hidden="true">
      {barConfigs.map((cfg, i) => (
        <motion.span
          key={i}
          animate={{ height: cfg.heights }}
          transition={{
            duration: cfg.duration,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: cfg.delay,
          }}
          className="w-[2px] rounded-full bg-[#F5F2EB]"
        />
      ))}
    </div>
  );
};

/** Crisp animated mini progress ring for the Top Dynamic Status Island */
const MiniProgressRing: React.FC<{ color: string }> = ({ color }) => (
  <motion.svg
    width="14"
    height="14"
    viewBox="0 0 14 14"
    fill="none"
    aria-hidden="true"
    animate={{ rotate: 360 }}
    transition={{ duration: 1.15, repeat: Infinity, ease: 'linear' }}
    className="shrink-0"
  >
    <circle cx="7" cy="7" r="5" stroke="rgba(255,255,255,0.16)" strokeWidth="1.6" />
    <path
      d="M7 2 A5 5 0 0 1 12 7"
      stroke={color}
      strokeWidth="1.7"
      strokeLinecap="round"
    />
  </motion.svg>
);

export const HUD: React.FC<HUDProps> = ({
  activeZone,
  muted,
  bagCount,
  bagTotal,
  trayCount,
  hasNote,
  noteModalOpen,
  readyToRing,
  chatOpen,
  operatorPhase,
  printerStatus,
  onSelectZone,
  onToggleMute,
  onOpenNoteModal,
  onToggleChat,
  onRingBell,
  onPackAllTray,
  onOpenCheckout,
}) => {
  // Dynamic Island Live Status Morph state
  const liveStatus =
    printerStatus === 'printing'
      ? { label: 'Printing receipt…', accent: '#D45534' }
      : operatorPhase === 'fetching'
        ? { label: 'Fetching item…', accent: '#D4AE6A' }
        : operatorPhase === 'presenting'
          ? { label: 'Dispensing…', accent: '#D4AE6A' }
          : null;

  // Actionable Contextual Micro-Pill above the Liquid-Glass Dock (zero permanent clutter)
  const contextualPrompt = !chatOpen
    ? trayCount > 0
      ? {
          key: `tray-${trayCount}`,
          text: `${trayCount} ${trayCount === 1 ? 'item' : 'items'} ready on tray`,
          actionLabel: 'Pack Bag',
          onAction: onPackAllTray,
        }
      : readyToRing && activeZone === 'counter'
        ? {
            key: 'note-ready',
            text: 'Note ready on counter',
            actionLabel: 'Ring Bell',
            onAction: onRingBell,
          }
        : printerStatus === 'printed'
          ? {
              key: 'receipt-printed',
              text: 'Receipt printed on counter',
              actionLabel: 'View Receipt',
              onAction: onOpenCheckout,
            }
          : null
    : null;

  return (
    <div className="pointer-events-none fixed inset-0 z-20">
      {/* ===== TOP-LEFT: BORDERLESS SWISS ARCHITECTURAL WORDMARK (left-7 top-6) ===== */}
      <div className="pointer-events-none fixed left-7 top-6 z-20 flex h-10 items-center gap-2.5 select-none">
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

      {/* ===== TOP-CENTER: DOUBLE-BEZEL PRECISION INSTRUMENT & DYNAMIC STATUS ISLAND ===== */}
      <div className="pointer-events-none fixed inset-x-0 top-6 z-20 hidden sm:flex justify-center">
        <motion.div
          layout
          transition={{ layout: { type: 'spring', stiffness: 420, damping: 34 } }}
          className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-white/[0.14] bg-[#121110]/65 p-[4px] backdrop-blur-2xl shadow-[0_14px_36px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.22)]"
        >
          {/* Inner Recessed Matte Hardware Track */}
          <nav
            aria-label="Pharmacy Zones"
            className="flex items-center gap-0.5 rounded-full bg-[#0A0909]/85 p-[3px] shadow-[inset_0_2px_6px_rgba(0,0,0,0.75)]"
          >
            {ZONES.map((zone) => {
              const active = activeZone === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => onSelectZone(zone.id)}
                  className={`relative rounded-full px-3.5 py-1.5 text-[12px] font-medium tracking-[-0.01em] transition-colors focus:outline-none ${
                    active ? 'text-[#F7F4EC]' : 'text-white/50 hover:text-white/85'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="hud-convex-lens"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 rounded-full border border-white/[0.16] bg-gradient-to-b from-[#3B3632] via-[#262320] to-[#1A1816] shadow-[0_3px_10px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.32),inset_0_-1px_2px_rgba(0,0,0,0.5)]"
                    />
                  )}
                  <span className="relative z-10 block leading-none pb-[2px]">
                    {zone.shortLabel}
                  </span>
                  {active && (
                    <motion.span
                      layoutId="hud-brass-dot"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      aria-hidden="true"
                      className="absolute bottom-[3px] left-1/2 z-10 h-1 w-1 -translate-x-1/2 rounded-full bg-[#D4AE6A] shadow-[0_0_6px_rgba(212,174,106,0.7)]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Dynamic Island Live Status Segment (smoothly expands inside same bezel) */}
          <AnimatePresence mode="popLayout">
            {liveStatus && (
              <motion.div
                key={liveStatus.label}
                layout
                initial={{ opacity: 0, width: 0, scale: 0.9 }}
                animate={{ opacity: 1, width: 'auto', scale: 1 }}
                exit={{ opacity: 0, width: 0, scale: 0.9 }}
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="flex items-center gap-2 whitespace-nowrap rounded-full bg-[#0A0909]/85 py-[7px] pl-2.5 pr-3.5 shadow-[inset_0_2px_6px_rgba(0,0,0,0.75)]">
                  <MiniProgressRing color={liveStatus.accent} />
                  <span className="text-[11.5px] font-medium leading-none tracking-[-0.01em] text-[#F5F2EB] tabular-nums">
                    {liveStatus.label}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Mobile Zone Switcher Fallback (matching double-bezel language) */}
      <div className="pointer-events-none fixed inset-x-0 top-[68px] z-20 flex sm:hidden justify-center px-4">
        <nav
          aria-label="Pharmacy Zones Mobile"
          className="pointer-events-auto flex items-center rounded-full border border-white/[0.14] bg-[#121110]/65 p-[3.5px] backdrop-blur-2xl shadow-[0_14px_36px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.22)]"
        >
          <div className="flex items-center gap-0.5 rounded-full bg-[#0A0909]/85 p-[2.5px] shadow-[inset_0_2px_6px_rgba(0,0,0,0.75)]">
            {ZONES.map((zone) => {
              const active = activeZone === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => onSelectZone(zone.id)}
                  className={`relative rounded-full px-3 py-1.5 text-[11.5px] font-medium transition-colors focus:outline-none ${
                    active ? 'text-[#F7F4EC]' : 'text-white/50'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="hud-convex-lens-mobile"
                      className="absolute inset-0 rounded-full border border-white/[0.16] bg-gradient-to-b from-[#3B3632] via-[#262320] to-[#1A1816]"
                    />
                  )}
                  <span className="relative z-10">{zone.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </nav>
      </div>

      {/* ===== TOP-RIGHT: DOUBLE-BEZEL RECESSED AUDIO HARDWARE KEY ===== */}
      <div className="pointer-events-auto fixed right-7 top-6 z-20">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.14] bg-[#121110]/65 p-[3.5px] backdrop-blur-2xl shadow-[0_14px_36px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.22)] transition active:scale-[0.94] focus:outline-none"
        >
          <span className="flex h-full w-full items-center justify-center rounded-full border border-white/[0.12] bg-gradient-to-b from-[#2E2A27] via-[#1C1A18] to-[#131211] shadow-[inset_0_1px_0_rgba(255,255,255,0.26),inset_0_-1px_2px_rgba(0,0,0,0.65)] transition hover:from-[#38332F] hover:to-[#181614]">
            <AudioWaveformIcon muted={muted} />
          </span>
        </button>
      </div>

      {/* ===== BOTTOM-CENTER: CONTEXTUAL MICRO-PILL + UNIFIED LIQUID-GLASS TACTILE COMMAND DOCK ===== */}
      <div className="pointer-events-none fixed inset-x-0 bottom-6 z-20 flex flex-col items-center px-4">
        {/* Sleek Actionable Contextual Micro-Pill floating 10px above dock (only when actionable) */}
        <AnimatePresence mode="wait">
          {contextualPrompt && (
            <motion.div
              key={contextualPrompt.key}
              initial={{ opacity: 0, y: 6, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.96 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto mb-[10px]"
            >
              <div className="flex items-center gap-2.5 rounded-full border border-white/[0.14] bg-[#121110]/78 py-1.5 pl-3.5 pr-1.5 text-[11.5px] font-medium text-[#F5F2EB]/90 backdrop-blur-2xl shadow-[0_12px_30px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.18)]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D4AE6A]" aria-hidden="true" />
                <span className="tracking-[-0.01em] tabular-nums">{contextualPrompt.text}</span>
                <button
                  type="button"
                  onClick={contextualPrompt.onAction}
                  className="rounded-full bg-[#F5F2EB] px-2.5 py-0.5 text-[11px] font-semibold tracking-[-0.01em] text-[#141413] transition hover:bg-white active:scale-95 focus:outline-none"
                >
                  {contextualPrompt.actionLabel}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Unified Liquid-Glass Outer Hardware Capsule */}
        <motion.div
          layout
          transition={{ layout: { type: 'spring', stiffness: 420, damping: 34 } }}
          className="pointer-events-auto flex items-center gap-[6px] rounded-[22px] border border-white/[0.18] bg-[#1F1B18]/40 p-[6px] backdrop-blur-2xl shadow-[0_24px_60px_-10px_rgba(0,0,0,0.65),inset_0_1px_0_rgba(255,255,255,0.32),inset_0_-1px_1px_rgba(0,0,0,0.45)]"
        >
          {/* Key 1: Ask Pharmacist — Tactile Recessed Obsidian Keycap */}
          <button
            type="button"
            onClick={onToggleChat}
            className={`flex h-11 items-center gap-2.5 rounded-[16px] bg-gradient-to-b px-4 text-[12.5px] font-medium tracking-[-0.01em] transition-all active:scale-[0.97] focus:outline-none ${
              chatOpen
                ? 'from-[#221F1C] to-[#121110] text-[#F7F1E2] border border-[#D4AE6A]/45 shadow-[0_2px_8px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(212,174,106,0.38),inset_0_0_14px_rgba(212,174,106,0.12)]'
                : 'from-[#292623] to-[#151412] hover:from-[#322E2A] hover:to-[#1A1816] text-[#F2EFE8] border border-white/[0.09] shadow-[0_4px_12px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.18),inset_0_-1px_2px_rgba(0,0,0,0.6)]'
            }`}
          >
            <MessageCircle
              className={`h-[14px] w-[14px] ${chatOpen ? 'text-[#D4AE6A]' : 'text-[#F2EFE8]/75'}`}
            />
            <span>Ask Pharmacist</span>
          </button>

          {/* Subtle Recessed Hardware Tick + Key 2 (Write Note / Ring Bell) in Counter View */}
          <AnimatePresence mode="popLayout">
            {activeZone === 'counter' && (
              <motion.div
                key="counter-key-group"
                layout
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center gap-[6px]"
              >
                <span
                  aria-hidden="true"
                  className="select-none px-0.5 text-[10px] font-medium text-white/25"
                >
                  +
                </span>

                <button
                  type="button"
                  onClick={readyToRing ? onRingBell : onOpenNoteModal}
                  className={`flex h-11 items-center gap-2.5 rounded-[16px] bg-gradient-to-b px-4 text-[12.5px] font-medium tracking-[-0.01em] transition-all active:scale-[0.97] focus:outline-none ${
                    noteModalOpen || readyToRing
                      ? 'from-[#221F1C] to-[#121110] text-[#F7F1E2] border border-[#D4AE6A]/45 shadow-[0_2px_8px_rgba(0,0,0,0.55),inset_0_1px_0_rgba(212,174,106,0.38),inset_0_0_14px_rgba(212,174,106,0.12)]'
                      : 'from-[#292623] to-[#151412] hover:from-[#322E2A] hover:to-[#1A1816] text-[#F2EFE8] border border-white/[0.09] shadow-[0_4px_12px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.18),inset_0_-1px_2px_rgba(0,0,0,0.6)]'
                  }`}
                >
                  {readyToRing ? (
                    <>
                      <Bell className="h-[14px] w-[14px] text-[#D4AE6A]" />
                      <span>Ring Bell</span>
                    </>
                  ) : (
                    <>
                      <PenLine
                        className={`h-[14px] w-[14px] ${
                          noteModalOpen ? 'text-[#D4AE6A]' : 'text-[#F2EFE8]/75'
                        }`}
                      />
                      <span>{hasNote ? 'Edit Note' : 'Write Note'}</span>
                    </>
                  )}
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Key 3: Checkout — Signature High-Contrast Limestone (Empty) -> Apothecary Vermilion-Terracotta (Filled) Keycap */}
          <button
            type="button"
            onClick={onOpenCheckout}
            className={`flex h-11 items-center gap-2.5 rounded-[16px] bg-gradient-to-b pl-4 pr-3 text-[12.5px] font-semibold tracking-[-0.01em] transition-all duration-300 active:scale-[0.97] focus:outline-none ${
              bagCount > 0
                ? 'from-[#DF5B36] to-[#B53D1E] hover:from-[#EA653F] hover:to-[#C44423] text-[#FAF7F2] border border-[#FFAD94]/35 shadow-[0_8px_24px_rgba(213,80,42,0.42),inset_0_1.5px_0_rgba(255,215,195,0.5),inset_0_-2px_4px_rgba(90,20,8,0.45)]'
                : 'from-[#F5F2EB] to-[#DCD5C8] hover:from-[#FAF8F3] hover:to-[#E4DDD0] text-[#151412] border border-white/70 shadow-[0_4px_14px_rgba(0,0,0,0.35),inset_0_1.5px_0_rgba(255,255,255,0.95),inset_0_-2px_3px_rgba(0,0,0,0.12)]'
            }`}
          >
            <span>Checkout</span>
            {bagCount > 0 ? (
              <span className="rounded-[8px] bg-black/25 px-2 py-0.5 text-[11.5px] font-medium tabular-nums text-[#FAF7F2] shadow-[inset_0_1px_2px_rgba(0,0,0,0.3)]">
                ${bagTotal.toFixed(2)} · {bagCount}
              </span>
            ) : (
              <span className="rounded-[8px] bg-black/[0.07] px-2 py-0.5 text-[11.5px] font-medium tabular-nums text-[#151412]/80">
                ${bagTotal.toFixed(2)}
              </span>
            )}
          </button>
        </motion.div>
      </div>

      {/* Whisper-quiet non-intrusive CC BY 4.0 attribution credit */}
      <div className="pointer-events-auto fixed bottom-3.5 right-6 z-20 hidden sm:block select-none">
        <span className="text-[9px] font-normal tracking-[0.04em] text-[#F5F3EE] opacity-40 transition-opacity hover:opacity-80 [text-shadow:0_1px_4px_rgba(0,0,0,0.45)]">
          Pharmacist 3D: restore50 · CC BY 4.0
        </span>
      </div>
    </div>
  );
};
