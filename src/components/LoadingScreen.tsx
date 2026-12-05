import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useProgress } from '@react-three/drei';
import { BrandMark } from './BrandMark';

const MIN_DISPLAY_MS = 820;
const HOLD_AT_100_MS = 250;
const SAFETY_RELEASE_MS = 4800;

/**
 * Minimalist Swiss / Apothecary Preloader:
 * Tracks real Three.js GLB/texture/font progress via `@react-three/drei` `useProgress`,
 * smooths percentage monotonically from 00% -> 100% with an intentional ~820ms minimum window,
 * holds briefly at 100%, then lifts smoothly upward like an architectural curtain.
 */
export const LoadingScreen: React.FC = () => {
  const { active, progress } = useProgress();

  const [displayProgress, setDisplayProgress] = useState(0);
  const [visible, setVisible] = useState(true);

  const activeRef = useRef(active);
  const progressRef = useRef(progress);
  const fontsReadyRef = useRef(false);

  activeRef.current = active;
  progressRef.current = progress;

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
    let lastTime = startTime;
    let current = 0;
    let completedAt: number | null = null;
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const elapsed = now - startTime;
      const isLoading = activeRef.current;
      const realProgress = progressRef.current;

      const assetsDone =
        (!isLoading && realProgress >= 100) ||
        (!isLoading && elapsed >= 650) ||
        elapsed >= SAFETY_RELEASE_MS;

      const canFinish =
        assetsDone &&
        elapsed >= MIN_DISPLAY_MS &&
        (fontsReadyRef.current || elapsed >= 1800);

      let target: number;
      if (canFinish) {
        target = 100;
      } else {
        // Blend real Three.js progress with gentle time pacing so cached reloads never jump abruptly
        const timePaced = Math.min(94, (elapsed / MIN_DISPLAY_MS) * 92);
        const weightedReal = isLoading
          ? Math.min(96, Math.max(realProgress * 0.96, timePaced * 0.65))
          : Math.min(97, timePaced);
        target = Math.max(current, weightedReal);
      }

      // Smooth spring-like damping toward monotonic target
      const speed = canFinish ? 14 : 7.5;
      current += (target - current) * Math.min(1, dt * speed);

      if (canFinish && current >= 99.2) {
        current = 100;
      }

      setDisplayProgress(current);

      if (current >= 100) {
        if (completedAt === null) {
          completedAt = now;
        }
        if (now - completedAt >= HOLD_AT_100_MS) {
          setVisible(false);
          return;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const pct = Math.min(100, Math.max(0, Math.round(displayProgress)));
  const pctLabel = `${String(pct).padStart(2, '0')}%`;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="dispensary-preloader"
          role="status"
          aria-live="polite"
          aria-label={`Loading Dispensary, ${pctLabel}`}
          initial={{ y: 0, opacity: 1 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{
            y: '-100%',
            transition: { duration: 0.75, ease: [0.76, 0, 0.24, 1] },
          }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center border-b border-white/[0.08] bg-[#100F0E] select-none"
          style={{
            pointerEvents: pct >= 100 ? 'none' : 'auto',
          }}
        >
          {/* Subtle matte warm-brass studio center glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(560px circle at 50% 46%, rgba(212, 174, 106, 0.045), transparent 72%)',
            }}
          />

          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex flex-col items-center"
          >
            {/* Center Brand Lockup using shared <BrandMark /> */}
            <div className="flex items-center gap-3">
              <BrandMark size={30} color="#F5F2EB" />
              <span className="text-[16px] font-medium leading-none tracking-[-0.02em] text-[#F5F2EB]">
                Dispensary
              </span>
            </div>

            {/* Precision 1px Progress Rail */}
            <div className="mt-6 w-[180px]">
              <div className="relative h-[1px] w-full overflow-hidden bg-white/[0.12]">
                <div
                  className="h-full bg-[#D4AE6A]"
                  style={{ width: `${displayProgress}%` }}
                />
              </div>

              <div className="mt-2.5 flex items-center justify-between text-[10.5px] uppercase tracking-[0.14em]">
                <span className="text-white/45">PREPARING COUNTER</span>
                <span className="font-medium tabular-nums text-white/75">
                  {pctLabel}
                </span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
