import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  Compass,
  Map,
  PenLine,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ZONES } from '../data/medicines';
import { OperatorPhase, ViewMode, ZoneId } from '../types';

interface HUDProps {
  viewMode: ViewMode;
  activeZone: ZoneId;
  muted: boolean;
  bagCount: number;
  bagTotal: number;
  hasNote: boolean;
  readyToRing: boolean;
  operatorPhase: OperatorPhase;
  operatorCaption: string | null;
  onToggleViewMode: () => void;
  onSelectZone: (zone: ZoneId) => void;
  onToggleMute: () => void;
  onOpenNoteModal: () => void;
  onRingBell: () => void;
  onOpenCheckout: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  viewMode,
  activeZone,
  muted,
  bagCount,
  bagTotal,
  hasNote,
  readyToRing,
  operatorPhase,
  operatorCaption,
  onToggleViewMode,
  onSelectZone,
  onToggleMute,
  onOpenNoteModal,
  onRingBell,
  onOpenCheckout,
}) => {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-5 sm:p-7">
      {/* ===== TOP BAR: Left Wordmark (No Box) · Center Zone Pill (3D Only) · Right Sound Button ===== */}
      <div className="relative flex items-center justify-between min-h-[36px]">
        {/* Top-Left: Architectural Wordmark (clean ink on 2D Floorplan; matching frosted obsidian pill with #F5F3EE ink in 3D) */}
        <div
          className={`pointer-events-auto select-none transition-all duration-300 ${
            viewMode === 'firstperson'
              ? 'rounded-[12px] bg-[#0F1110]/[0.72] px-3.5 py-2 backdrop-blur-2xl border border-white/[0.10] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.42)]'
              : ''
          }`}
        >
          <h1
            className={`text-[14.5px] font-semibold tracking-[-0.025em] leading-none transition-colors duration-300 ${
              viewMode === 'firstperson' ? 'text-[#F5F3EE]' : 'text-[#111312]'
            }`}
          >
            Dispensary 01
          </h1>
          <div
            className={`mt-1.5 flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-[0.09em] leading-none transition-colors duration-300 ${
              viewMode === 'firstperson'
                ? 'text-[#F5F3EE]/70'
                : 'text-[#111312]/60'
            }`}
          >
            <span
              className={`inline-block h-1.5 w-1.5 rounded-full ${
                viewMode === 'firstperson' ? 'bg-[#DFC088]' : 'bg-[#1E4335]'
              }`}
            />
            <span>OPEN · COUNTER 01</span>
          </div>
        </div>

        {/* Top-Center: Whisper-Thin Frosted Obsidian Zone Pill (3D Mode Only — dead-center flex wrapper avoids transform override) */}
        <div className="pointer-events-none absolute inset-x-0 top-0 hidden sm:flex justify-center">
          <AnimatePresence>
            {viewMode === 'firstperson' && (
              <motion.nav
                aria-label="Pharmacy Zones"
                initial={{ opacity: 0, y: -8, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -6, filter: 'blur(6px)' }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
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
              </motion.nav>
            )}
          </AnimatePresence>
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

      {/* Mobile Zone Switcher Fallback (only visible below sm breakpoint in 3D mode) */}
      <AnimatePresence>
        {viewMode === 'firstperson' && (
          <motion.nav
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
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
          </motion.nav>
        )}
      </AnimatePresence>

      {/* ===== EPHEMERAL PHARMACIST WHISPER TOAST (Anchored cleanly & dead-center at bottom-24) ===== */}
      <div className="pointer-events-none fixed inset-x-0 bottom-24 z-20 flex justify-center px-4">
        <AnimatePresence mode="wait">
          {viewMode === 'firstperson' && operatorCaption && (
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

      {/* ===== BOTTOM-CENTER FLOATING DOCK (EXACTLY ONE CLEAN ROW) ===== */}
      <div className="mt-auto flex items-center justify-center">
        <div className="pointer-events-auto flex items-center gap-2.5">
          {/* Left Pill: Frosted Dark Smoked Glass Floorplan / Enter 3D Toggle */}
          <button
            type="button"
            onClick={onToggleViewMode}
            className="flex h-11 items-center gap-2 rounded-full bg-[#0F1110]/[0.78] px-5 text-[13px] font-medium tracking-[-0.01em] text-white backdrop-blur-2xl border border-white/[0.10] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.45)] transition hover:bg-[#0F1110]/90 active:scale-[0.98] focus:outline-none"
          >
            {viewMode === 'overview' ? (
              <>
                <Compass className="h-[14px] w-[14px] text-white/85" />
                <span>Enter 3D</span>
              </>
            ) : (
              <>
                <Map className="h-[14px] w-[14px] text-white/85" />
                <span>Floorplan</span>
              </>
            )}
          </button>

          {/* Middle Compact Pill (Counter Mode in 3D Only): Write Note / Ring Bell */}
          <AnimatePresence mode="popLayout">
            {viewMode === 'firstperson' && activeZone === 'counter' && (
              <motion.button
                key={readyToRing ? 'ring-bell' : 'write-note'}
                layout
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                type="button"
                onClick={readyToRing ? onRingBell : onOpenNoteModal}
                className="flex h-11 items-center gap-2 rounded-full bg-[#0F1110]/[0.78] px-4.5 px-5 text-[13px] font-medium tracking-[-0.01em] text-white backdrop-blur-2xl border border-white/[0.10] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.45)] transition hover:bg-[#0F1110]/90 active:scale-[0.98] focus:outline-none"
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

          {/* Right Primary CTA: Solid Pure-White Rounded-Full Checkout Pill */}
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
    </div>
  );
};
