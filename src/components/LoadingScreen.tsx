import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { useProgress } from '@react-three/drei';
import { BrandMark } from './BrandMark';

const PANEL_COUNT = 5;
const PANELS = [0, 1, 2, 3, 4] as const;

const MIN_SETTLE_MS = 720;
const SAFETY_RELEASE_MS = 5000;
const SHUTTER_BASE_DELAY = 0.1;
const SHUTTER_STAGGER = 0.055;
const SHUTTER_DURATION = 0.75;
const ARCHITECTURAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Architectural Swiss / Apothecary Louver & Shutter Reveal:
 * Five precision vertical smoked-walnut / bronze-charcoal shutter panels hold poised
 * stillness while Three.js assets and fonts settle, then lift upward in a staggered
 * architectural wave to reveal the live 3D counter underneath.
 */
export const LoadingScreen: React.FC = () => {
  const { active, progress, total } = useProgress();

  const [revealing, setRevealing] = useState(false);
  const [unmounted, setUnmounted] = useState(false);

  const activeRef = useRef(active);
  const progressRef = useRef(progress);
  const totalRef = useRef(total);
  const fontsReadyRef = useRef(false);

  activeRef.current = active;
  progressRef.current = progress;
  totalRef.current = total;

  useEffect(() => {
    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) fontsReadyRef.current = true;
      });
    } else {
      fontsReadyRef.current = true;
    }
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const startTime = performance.now();
    let rafId = 0;
    let readyFrames = 0;

    const checkReady = (now: number) => {
      const elapsed = now - startTime;
      const isLoading = activeRef.current;
      const realProgress = progressRef.current;
      const trackedTotal = totalRef.current;

      const assetsSettled =
        (!isLoading && realProgress >= 100) ||
        (!isLoading && trackedTotal === 0 && elapsed >= MIN_SETTLE_MS) ||
        elapsed >= SAFETY_RELEASE_MS;

      const fontsSettled = fontsReadyRef.current || elapsed >= 1800;

      if (assetsSettled && fontsSettled && elapsed >= MIN_SETTLE_MS) {
        readyFrames += 1;
        // Allow two painted WebGL frames behind the shutters before opening
        if (readyFrames >= 2) {
          setRevealing(true);
          return;
        }
      } else {
        readyFrames = 0;
      }

      rafId = window.requestAnimationFrame(checkReady);
    };

    rafId = window.requestAnimationFrame(checkReady);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  // Fallback unmount guard in case animation callbacks are throttled in background tabs
  useEffect(() => {
    if (!revealing) return;
    const totalRevealMs =
      (SHUTTER_BASE_DELAY + (PANEL_COUNT - 1) * SHUTTER_STAGGER + SHUTTER_DURATION) * 1000 + 180;
    const timer = window.setTimeout(() => {
      setUnmounted(true);
    }, totalRevealMs);
    return () => window.clearTimeout(timer);
  }, [revealing]);

  if (unmounted) return null;

  return (
    <div
      data-preloader="architectural-shutter"
      aria-hidden="true"
      className="fixed inset-0 z-[100] pointer-events-none select-none overflow-hidden"
    >
      {/* 5 Precision Vertical Architectural Shutter Panels / Louvers */}
      <div className="grid h-full w-full grid-cols-5">
        {PANELS.map((panelIndex) => {
          const isLast = panelIndex === PANEL_COUNT - 1;
          return (
            <motion.div
              key={panelIndex}
              data-shutter-panel={panelIndex}
              initial={{ y: '0%' }}
              animate={revealing ? { y: '-100%' } : { y: '0%' }}
              transition={{
                delay: revealing ? SHUTTER_BASE_DELAY + panelIndex * SHUTTER_STAGGER : 0,
                duration: SHUTTER_DURATION,
                ease: ARCHITECTURAL_EASE,
              }}
              onAnimationComplete={() => {
                if (revealing && isLast) {
                  setUnmounted(true);
                }
              }}
              className="relative box-border h-full w-full will-change-transform"
              style={{
                background:
                  'linear-gradient(180deg, #1B1714 0%, #141210 48%, #12100E 100%)',
                borderRight: isLast ? 'none' : '1px solid #090807',
                boxShadow:
                  'inset 1px 0 0 rgba(191, 160, 101, 0.05), inset -1px 0 0 rgba(0, 0, 0, 0.45)',
              }}
            >
              {/* Subtle vertical milled smoked-walnut slat tonal depth */}
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(18, 16, 14, 0.55) 0%, rgba(27, 23, 20, 0.32) 18%, rgba(27, 23, 20, 0.08) 54%, rgba(14, 12, 10, 0.48) 100%)',
                }}
              />

              {/* Top whisper-thin brass architectural hairline registration tick */}
              <div
                className="absolute top-6 left-1/2 h-2.5 w-[1px] -translate-x-1/2"
                style={{ backgroundColor: 'rgba(191, 160, 101, 0.28)' }}
              />

              {/* Bottom whisper-thin brass architectural hairline registration tick */}
              <div
                className="absolute bottom-6 left-1/2 h-2.5 w-[1px] -translate-x-1/2"
                style={{ backgroundColor: 'rgba(191, 160, 101, 0.28)' }}
              />

              {/* Precision brushed-brass trailing edge hairline visible as shutter lifts */}
              <div
                className="absolute inset-x-0 bottom-0 h-[1px]"
                style={{ backgroundColor: 'rgba(191, 160, 101, 0.26)' }}
              />
            </motion.div>
          );
        })}
      </div>

      {/* Centered Architectural Brand Lockup — poised stillness, fades gently before shutters part */}
      <motion.div
        initial={{ opacity: 1, scale: 1 }}
        animate={revealing ? { opacity: 0, scale: 0.98 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.35, ease: ARCHITECTURAL_EASE }}
        className="absolute inset-0 z-10 flex flex-col items-center justify-center px-6"
      >
        <div className="flex items-center gap-3.5">
          <BrandMark size={28} color="#F5F2EB" />
          <span className="text-[15px] font-medium uppercase leading-none tracking-[0.22em] text-[#F5F2EB]">
            DISPENSARY
          </span>
        </div>

        <p className="mt-3.5 text-[10px] font-medium uppercase leading-none tracking-[0.2em] text-white/40">
          WARM ARCHIVE · OTC &amp; BOTANICALS
        </p>
      </motion.div>
    </div>
  );
};
