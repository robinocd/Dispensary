import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, MessageCircle, PenLine, ShoppingBag, Volume2, VolumeX } from 'lucide-react';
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
  // Lightweight Dynamic Live Status inside top liquid-glass bar
  const liveStatus =
    printerStatus === 'printing'
      ? { label: 'Printing...', accent: '#D45534' }
      : operatorPhase === 'fetching'
        ? { label: 'Fetching...', accent: '#D4AE6A' }
        : operatorPhase === 'presenting'
          ? { label: 'Dispensing...', accent: '#D4AE6A' }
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
      {/* ===== TOP-LEFT: BESPOKE SWISS / TOKYO FLAGSHIP APOTHECARY BRAND LOCKUP ===== */}
      <div className="pointer-events-none fixed left-7 top-6 z-20 flex h-10 items-center gap-3 select-none">
        {/* Custom 22x22 Chamfered Warm-Ivory Square with True Negative-Space Swiss Cross */}
        <svg
          width="22"
          height="22"
          viewBox="0 0 22 22"
          fill="none"
          aria-hidden="true"
          className="shrink-0 drop-shadow-[0_1px_6px_rgba(0,0,0,0.42)]"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M0 0H18L22 4V22H0V0ZM9.4 5.5H12.6V9.4H16.5V12.6H12.6V16.5H9.4V12.6H5.5V9.4H9.4V5.5Z"
            fill="#F5F2EB"
          />
        </svg>

        <div className="flex items-center gap-2.5">
          <h1 className="text-[14px] font-semibold leading-none tracking-[-0.03em] text-[#F7F4EC] [text-shadow:0_1px_10px_rgba(0,0,0,0.45)]">
            Dispensary
          </h1>
          <span aria-hidden="true" className="h-3 w-[1px] bg-white/25" />
          <span className="text-[11.5px] font-medium leading-none tracking-[0.06em] text-[#F7F4EC]/65 tabular-nums [text-shadow:0_1px_8px_rgba(0,0,0,0.4)]">
            01
          </span>
        </div>
      </div>

      {/* ===== TOP-CENTER: ULTRA-CLEAN LIQUID-GLASS ARCHITECTURAL BAR ===== */}
      <div className="pointer-events-none fixed inset-x-0 top-6 z-20 hidden sm:flex justify-center">
        <motion.div
          layout
          transition={{ layout: { type: 'spring', stiffness: 420, damping: 34 } }}
          className="pointer-events-auto flex h-10 items-center gap-0.5 rounded-[14px] border border-white/[0.15] bg-[#181513]/45 p-[4px] backdrop-blur-2xl shadow-[0_12px_32px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(255,255,255,0.24)]"
        >
          <nav aria-label="Pharmacy Zones" className="flex items-center gap-0.5">
            {ZONES.map((zone) => {
              const active = activeZone === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => onSelectZone(zone.id)}
                  className={`relative flex h-8 items-center rounded-[10px] px-3.5 text-[12px] font-medium tracking-[-0.01em] transition-colors focus:outline-none ${
                    active ? 'text-[#FAF8F4]' : 'text-white/55 hover:text-white/90'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="hud-glass-tab"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 rounded-[10px] border border-white/[0.18] bg-white/[0.15] shadow-[0_2px_8px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.3)]"
                    />
                  )}
                  <span className="relative z-10">{zone.shortLabel}</span>
                </button>
              );
            })}
          </nav>

          {/* Lightweight Dynamic Live Status (smoothly expands inside same glass rail when active) */}
          <AnimatePresence mode="popLayout">
            {liveStatus && (
              <motion.div
                key={liveStatus.label}
                layout
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: 'auto' }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="flex items-center overflow-hidden"
              >
                <span aria-hidden="true" className="mx-1.5 h-4 w-[1px] shrink-0 bg-white/[0.15]" />
                <div className="flex items-center gap-2 whitespace-nowrap pl-1 pr-2.5">
                  <span
                    className="h-1.5 w-1.5 shrink-0 rounded-full animate-pulse"
                    style={{ backgroundColor: liveStatus.accent }}
                    aria-hidden="true"
                  />
                  <span className="text-[11.5px] font-medium tracking-[-0.01em] text-[#FAF8F4]/90 tabular-nums">
                    {liveStatus.label}
                  </span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Mobile Zone Switcher Fallback (matching Liquid-Glass Bar) */}
      <div className="pointer-events-none fixed inset-x-0 top-[68px] z-20 flex sm:hidden justify-center px-4">
        <nav
          aria-label="Pharmacy Zones Mobile"
          className="pointer-events-auto flex h-10 items-center gap-0.5 rounded-[14px] border border-white/[0.15] bg-[#181513]/45 p-[4px] backdrop-blur-2xl shadow-[0_12px_32px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(255,255,255,0.24)]"
        >
          {ZONES.map((zone) => {
            const active = activeZone === zone.id;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => onSelectZone(zone.id)}
                className={`relative flex h-8 items-center rounded-[10px] px-3 text-[11.5px] font-medium transition-colors focus:outline-none ${
                  active ? 'text-[#FAF8F4]' : 'text-white/55'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="hud-glass-tab-mobile"
                    className="absolute inset-0 rounded-[10px] border border-white/[0.18] bg-white/[0.15]"
                  />
                )}
                <span className="relative z-10">{zone.shortLabel}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* ===== TOP-RIGHT: LIQUID-GLASS SQUIRCLE STATIC SOUND FX TOGGLE ===== */}
      <div className="pointer-events-auto fixed right-7 top-6 z-20">
        <div className="group relative">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Sound FX Muted — Click to enable' : 'Sound FX On — Click to mute'}
            className="flex h-10 w-10 items-center justify-center rounded-[14px] border border-white/[0.15] bg-[#181513]/45 backdrop-blur-2xl shadow-[0_12px_32px_rgba(0,0,0,0.32),inset_0_1px_0_rgba(255,255,255,0.24)] transition-all hover:bg-[#181513]/65 active:scale-[0.96] focus:outline-none"
          >
            {muted ? (
              <VolumeX className="h-4 w-4 stroke-[1.5] text-white/45" />
            ) : (
              <Volume2 className="h-4 w-4 stroke-[1.5] text-[#F5F2EB]" />
            )}
          </button>

          {/* Clean Hover Tooltip explaining Sound FX toggle */}
          <div
            role="tooltip"
            className="pointer-events-none absolute right-0 top-[calc(100%+8px)] translate-y-[-2px] whitespace-nowrap rounded-[8px] border border-white/[0.12] bg-[#141210]/85 px-2.5 py-1 text-[10.5px] font-medium tracking-[-0.01em] text-[#F5F2EB]/90 opacity-0 backdrop-blur-xl shadow-[0_8px_20px_rgba(0,0,0,0.4)] transition-all duration-150 group-hover:translate-y-0 group-hover:opacity-100"
          >
            {muted ? 'Sound FX Muted' : 'Sound FX On'}
          </div>
        </div>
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
              className={`h-[14px] w-[14px] stroke-[1.5] ${chatOpen ? 'text-[#D4AE6A]' : 'text-[#F2EFE8]/75'}`}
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
                      <Bell className="h-[14px] w-[14px] stroke-[1.5] text-[#D4AE6A]" />
                      <span>Ring Bell</span>
                    </>
                  ) : (
                    <>
                      <PenLine
                        className={`h-[14px] w-[14px] stroke-[1.5] ${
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
            className={`flex h-11 items-center gap-2 rounded-[16px] bg-gradient-to-b pl-3.5 pr-3 text-[12.5px] font-semibold tracking-[-0.01em] transition-all duration-300 active:scale-[0.97] focus:outline-none ${
              bagCount > 0
                ? 'from-[#DF5B36] to-[#B53D1E] hover:from-[#EA653F] hover:to-[#C44423] text-[#FAF7F2] border border-[#FFAD94]/35 shadow-[0_8px_24px_rgba(213,80,42,0.42),inset_0_1.5px_0_rgba(255,215,195,0.5),inset_0_-2px_4px_rgba(90,20,8,0.45)]'
                : 'from-[#F5F2EB] to-[#DCD5C8] hover:from-[#FAF8F3] hover:to-[#E4DDD0] text-[#151412] border border-white/70 shadow-[0_4px_14px_rgba(0,0,0,0.35),inset_0_1.5px_0_rgba(255,255,255,0.95),inset_0_-2px_3px_rgba(0,0,0,0.12)]'
            }`}
          >
            <ShoppingBag
              className={`h-[14px] w-[14px] shrink-0 stroke-[1.5] ${
                bagCount > 0 ? 'text-[#FAF7F2]/90' : 'text-[#151412]/80'
              }`}
            />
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
