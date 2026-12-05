import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MEDICINES } from '../data/medicines';
import { Medicine, ZoneId } from '../types';

interface Floorplan2DProps {
  visible: boolean;
  activeZone: ZoneId;
  trayCount: number;
  bagCount: number;
  hasNote: boolean;
  onEnterZone: (zone: ZoneId) => void;
}

export const Floorplan2D: React.FC<Floorplan2DProps> = ({
  visible,
  activeZone,
  trayCount,
  bagCount,
  hasNote,
  onEnterZone,
}) => {
  const [hoveredZone, setHoveredZone] = useState<ZoneId | null>(null);
  const [hoveredMed, setHoveredMed] = useState<Medicine | null>(null);

  const reliefMeds = MEDICINES.filter((m) => m.bay === 'relief');
  const dailyMeds = MEDICINES.filter((m) => m.bay === 'daily');
  const firstAidMeds = MEDICINES.filter((m) => m.bay === 'firstaid');

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="floorplan-2d"
          initial={{ opacity: 0, scale: 1.03 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.06 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-10 flex items-center justify-center bg-[#F4F1EA] select-none"
        >
          {/* Ultra-fine Swiss CAD drafting dot/line grid */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage:
                'linear-gradient(to right, rgba(20,22,20,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(20,22,20,0.045) 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }}
          />

          {/* Centered 1:1 Architectural CAD Drawing */}
          <div className="relative flex h-full w-full max-w-[720px] items-center justify-center px-6 pt-12 pb-20">
            <svg
              viewBox="0 0 640 620"
              className="h-full max-h-[75vh] w-full overflow-visible"
              aria-label="Dispensary 01 Architectural CAD Floorplan"
            >
              {/* ===== CAD DIMENSION LINES & ARCHITECTURAL 45° TICKS ===== */}
              <g stroke="#141614" strokeOpacity="0.35" strokeWidth="0.85" fill="none">
                {/* Top Overall Width Dimension: 8.60m */}
                <line x1="92" y1="54" x2="548" y2="54" />
                <line x1="92" y1="46" x2="92" y2="74" />
                <line x1="548" y1="46" x2="548" y2="74" />
                <line x1="87" y1="59" x2="97" y2="49" />
                <line x1="543" y1="59" x2="553" y2="49" />

                {/* Left Overall Depth Dimension: 8.40m */}
                <line x1="60" y1="84" x2="60" y2="540" />
                <line x1="52" y1="84" x2="80" y2="84" />
                <line x1="52" y1="540" x2="80" y2="540" />
                <line x1="55" y1="89" x2="65" y2="79" />
                <line x1="55" y1="545" x2="65" y2="535" />

                {/* Right Split Dimension Ticks: 4.20m / 3.60m */}
                <line x1="580" y1="84" x2="580" y2="540" />
                <line x1="560" y1="84" x2="588" y2="84" />
                <line x1="568" y1="312" x2="588" y2="312" />
                <line x1="560" y1="540" x2="588" y2="540" />
                <line x1="575" y1="89" x2="585" y2="79" />
                <line x1="575" y1="317" x2="585" y2="307" />
                <line x1="575" y1="545" x2="585" y2="535" />
              </g>

              {/* CAD Dimension Callouts */}
              <g
                fill="#141614"
                fillOpacity="0.55"
                fontSize="9.5"
                fontFamily='"Inter", -apple-system, sans-serif'
                letterSpacing="0.08em"
              >
                <rect x="292" y="46" width="56" height="14" fill="#F4F1EA" />
                <text x="320" y="56" textAnchor="middle">
                  8.60m
                </text>

                <text
                  x="48"
                  y="312"
                  textAnchor="middle"
                  transform="rotate(-90 48 312)"
                >
                  8.40m
                </text>

                <text
                  x="594"
                  y="198"
                  textAnchor="middle"
                  transform="rotate(90 594 198)"
                >
                  4.20m
                </text>
                <text
                  x="594"
                  y="426"
                  textAnchor="middle"
                  transform="rotate(90 594 426)"
                >
                  3.60m
                </text>
              </g>

              {/* ===== ARCHITECTURAL DOUBLE-LINE ROOM WALLS (1px CAD Precision) ===== */}
              {/* Outer structural shell */}
              <rect
                x="86"
                y="78"
                width="468"
                height="468"
                fill="#EDE9DF"
                stroke="#141614"
                strokeWidth="1"
              />
              {/* Interior room footprint */}
              <rect
                x="92"
                y="84"
                width="456"
                height="456"
                fill="#FAF8F3"
                stroke="#141614"
                strokeWidth="1"
              />

              {/* Subtle Architectural Centerline Datum */}
              <line
                x1="320"
                y1="84"
                x2="320"
                y2="540"
                stroke="#141614"
                strokeOpacity="0.08"
                strokeWidth="0.8"
                strokeDasharray="4 4"
              />
              <line
                x1="92"
                y1="298"
                x2="548"
                y2="298"
                stroke="#141614"
                strokeOpacity="0.08"
                strokeWidth="0.8"
                strokeDasharray="4 4"
              />

              {/* ===== RX PRESCRIPTION DRAWER MILLWORK (Back Wall Left & Right) ===== */}
              <g stroke="#141614" strokeOpacity="0.45" strokeWidth="0.85" fill="#F2EFE7">
                <rect x="96" y="88" width="132" height="16" />
                <rect x="412" y="88" width="132" height="16" />
                {[129, 162, 195, 445, 478, 511].map((x) => (
                  <line key={x} x1={x} y1="88" x2={x} y2="104" />
                ))}
              </g>
              <text
                x="162"
                y="117"
                textAnchor="middle"
                fill="#141614"
                fillOpacity="0.45"
                fontSize="8"
                fontFamily='"Inter", -apple-system, sans-serif'
                letterSpacing="0.1em"
              >
                RX DRAWERS · A–L
              </text>
              <text
                x="478"
                y="117"
                textAnchor="middle"
                fill="#141614"
                fillOpacity="0.45"
                fontSize="8"
                fontFamily='"Inter", -apple-system, sans-serif'
                letterSpacing="0.1em"
              >
                RX DRAWERS · M–Z
              </text>

              {/* Minimal CAD Planter Circles (clean architectural drafting symbols) */}
              <g stroke="#141614" strokeOpacity="0.35" strokeWidth="0.85" fill="none">
                <circle cx="194" cy="174" r="13" />
                <circle cx="194" cy="174" r="5" />
                <circle cx="446" cy="174" r="13" />
                <circle cx="446" cy="174" r="5" />
              </g>

              {/* ===== HOTSPOT: BAY 02 — DAILY CARE (Top / Back Wall) ===== */}
              <g
                className="cursor-pointer transition-transform duration-200"
                style={{
                  transformOrigin: '320px 110px',
                  transform: hoveredZone === 'daily' ? 'scale(1.02)' : 'scale(1)',
                }}
                onMouseEnter={() => setHoveredZone('daily')}
                onMouseLeave={() => {
                  setHoveredZone(null);
                  setHoveredMed(null);
                }}
                onClick={() => onEnterZone('daily')}
              >
                <rect
                  x="236"
                  y="90"
                  width="168"
                  height="44"
                  fill={
                    hoveredZone === 'daily' || activeZone === 'daily'
                      ? 'rgba(45,106,79,0.10)'
                      : '#F5F2EB'
                  }
                  stroke={hoveredZone === 'daily' ? '#2D6A4F' : '#141614'}
                  strokeWidth={hoveredZone === 'daily' ? '1.4' : '1'}
                />
                {/* Top category accent hairline */}
                <line x1="236" y1="91" x2="404" y2="91" stroke="#2D6A4F" strokeWidth="2.5" />
                {dailyMeds.map((med, i) => {
                  const mx = 258 + i * 36;
                  const isHov = hoveredMed?.id === med.id;
                  return (
                    <rect
                      key={med.id}
                      x={mx}
                      y={104}
                      width={18}
                      height={16}
                      fill={isHov ? '#2D6A4F' : '#FFFFFF'}
                      stroke="#141614"
                      strokeOpacity={isHov ? 1 : 0.55}
                      strokeWidth="1"
                      onMouseEnter={(e) => {
                        e.stopPropagation();
                        setHoveredZone('daily');
                        setHoveredMed(med);
                      }}
                    />
                  );
                })}
                <text
                  x="320"
                  y="152"
                  textAnchor="middle"
                  fill={hoveredZone === 'daily' ? '#2D6A4F' : '#141614'}
                  fontSize="9.5"
                  fontWeight="600"
                  fontFamily='"Inter", -apple-system, sans-serif'
                  letterSpacing="0.1em"
                >
                  02 DAILY CARE
                </text>
              </g>

              {/* ===== HOTSPOT: BAY 01 — RELIEF (Left Wall) ===== */}
              <g
                className="cursor-pointer transition-transform duration-200"
                style={{
                  transformOrigin: '120px 318px',
                  transform: hoveredZone === 'relief' ? 'scale(1.02)' : 'scale(1)',
                }}
                onMouseEnter={() => setHoveredZone('relief')}
                onMouseLeave={() => {
                  setHoveredZone(null);
                  setHoveredMed(null);
                }}
                onClick={() => onEnterZone('relief')}
              >
                <rect
                  x="98"
                  y="220"
                  width="44"
                  height="196"
                  fill={
                    hoveredZone === 'relief' || activeZone === 'relief'
                      ? 'rgba(200,90,63,0.10)'
                      : '#F5F2EB'
                  }
                  stroke={hoveredZone === 'relief' ? '#C85A3F' : '#141614'}
                  strokeWidth={hoveredZone === 'relief' ? '1.4' : '1'}
                />
                <line x1="99" y1="220" x2="99" y2="416" stroke="#C85A3F" strokeWidth="2.5" />
                {reliefMeds.map((med, i) => {
                  const my = 240 + i * 44;
                  const isHov = hoveredMed?.id === med.id;
                  return (
                    <rect
                      key={med.id}
                      x={112}
                      y={my}
                      width={16}
                      height={18}
                      fill={isHov ? '#C85A3F' : '#FFFFFF'}
                      stroke="#141614"
                      strokeOpacity={isHov ? 1 : 0.55}
                      strokeWidth="1"
                      onMouseEnter={(e) => {
                        e.stopPropagation();
                        setHoveredZone('relief');
                        setHoveredMed(med);
                      }}
                    />
                  );
                })}
                <text
                  x="154"
                  y="314"
                  fill={hoveredZone === 'relief' ? '#C85A3F' : '#141614'}
                  fontSize="9.5"
                  fontWeight="600"
                  fontFamily='"Inter", -apple-system, sans-serif'
                  letterSpacing="0.1em"
                >
                  01
                </text>
                <text
                  x="154"
                  y="328"
                  fill={hoveredZone === 'relief' ? '#C85A3F' : '#141614'}
                  fillOpacity={hoveredZone === 'relief' ? 1 : 0.6}
                  fontSize="9"
                  fontFamily='"Inter", -apple-system, sans-serif'
                  letterSpacing="0.1em"
                >
                  RELIEF
                </text>
              </g>

              {/* ===== HOTSPOT: BAY 03 — FIRST AID (Right Wall) ===== */}
              <g
                className="cursor-pointer transition-transform duration-200"
                style={{
                  transformOrigin: '520px 318px',
                  transform: hoveredZone === 'firstaid' ? 'scale(1.02)' : 'scale(1)',
                }}
                onMouseEnter={() => setHoveredZone('firstaid')}
                onMouseLeave={() => {
                  setHoveredZone(null);
                  setHoveredMed(null);
                }}
                onClick={() => onEnterZone('firstaid')}
              >
                <rect
                  x="498"
                  y="220"
                  width="44"
                  height="196"
                  fill={
                    hoveredZone === 'firstaid' || activeZone === 'firstaid'
                      ? 'rgba(53,104,153,0.10)'
                      : '#F5F2EB'
                  }
                  stroke={hoveredZone === 'firstaid' ? '#356899' : '#141614'}
                  strokeWidth={hoveredZone === 'firstaid' ? '1.4' : '1'}
                />
                <line x1="541" y1="220" x2="541" y2="416" stroke="#356899" strokeWidth="2.5" />
                {firstAidMeds.map((med, i) => {
                  const my = 240 + i * 44;
                  const isHov = hoveredMed?.id === med.id;
                  return (
                    <rect
                      key={med.id}
                      x={512}
                      y={my}
                      width={16}
                      height={18}
                      fill={isHov ? '#356899' : '#FFFFFF'}
                      stroke="#141614"
                      strokeOpacity={isHov ? 1 : 0.55}
                      strokeWidth="1"
                      onMouseEnter={(e) => {
                        e.stopPropagation();
                        setHoveredZone('firstaid');
                        setHoveredMed(med);
                      }}
                    />
                  );
                })}
                <text
                  x="486"
                  y="314"
                  textAnchor="end"
                  fill={hoveredZone === 'firstaid' ? '#356899' : '#141614'}
                  fontSize="9.5"
                  fontWeight="600"
                  fontFamily='"Inter", -apple-system, sans-serif'
                  letterSpacing="0.1em"
                >
                  03
                </text>
                <text
                  x="486"
                  y="328"
                  textAnchor="end"
                  fill={hoveredZone === 'firstaid' ? '#356899' : '#141614'}
                  fillOpacity={hoveredZone === 'firstaid' ? 1 : 0.6}
                  fontSize="9"
                  fontFamily='"Inter", -apple-system, sans-serif'
                  letterSpacing="0.1em"
                >
                  FIRST AID
                </text>
              </g>

              {/* ===== HOTSPOT: CENTER RECEPTION COUNTER 01 ===== */}
              <g
                className="cursor-pointer transition-transform duration-200"
                style={{
                  transformOrigin: '320px 305px',
                  transform: hoveredZone === 'counter' ? 'scale(1.018)' : 'scale(1)',
                }}
                onMouseEnter={() => setHoveredZone('counter')}
                onMouseLeave={() => setHoveredZone(null)}
                onClick={() => onEnterZone('counter')}
              >
                {/* Pharmacist Station CAD Marker */}
                <ellipse
                  cx="318"
                  cy="242"
                  rx="15"
                  ry="8"
                  fill="#FAF8F3"
                  stroke="#141614"
                  strokeWidth="1"
                />
                <circle cx="318" cy="242" r="3.5" fill="#141614" />
                <text
                  x="318"
                  y="224"
                  textAnchor="middle"
                  fill="#141614"
                  fillOpacity="0.52"
                  fontSize="8"
                  fontFamily='"Inter", -apple-system, sans-serif'
                  letterSpacing="0.12em"
                >
                  PHARMACIST · RPh
                </text>

                {/* Counter Dimension Line: 3.10m */}
                <g stroke="#141614" strokeOpacity="0.3" strokeWidth="0.75">
                  <line x1="232" y1="336" x2="408" y2="336" />
                  <line x1="232" y1="331" x2="232" y2="341" />
                  <line x1="408" y1="331" x2="408" y2="341" />
                </g>
                <rect x="301" y="329" width="38" height="12" fill="#FAF8F3" />
                <text
                  x="320"
                  y="338"
                  textAnchor="middle"
                  fill="#141614"
                  fillOpacity="0.45"
                  fontSize="8"
                  fontFamily='"Inter", -apple-system, sans-serif'
                >
                  3.10m
                </text>

                {/* Countertop CAD Rectangle */}
                <rect
                  x="232"
                  y="270"
                  width="176"
                  height="52"
                  fill={hoveredZone === 'counter' ? '#EFECE4' : '#FFFFFF'}
                  stroke="#141614"
                  strokeWidth={hoveredZone === 'counter' || activeZone === 'counter' ? '1.5' : '1.1'}
                />

                {/* CAD Counter Equipment Outlines */}
                {/* POS */}
                <rect x="242" y="278" width="20" height="12" fill="#141614" fillOpacity="0.85" />
                {/* Note Pad */}
                <rect
                  x="274"
                  y="294"
                  width="14"
                  height="18"
                  fill={hasNote ? '#1E4335' : '#FAF8F3'}
                  stroke="#141614"
                  strokeWidth="0.9"
                />
                {/* Serving Tray */}
                <rect
                  x="297"
                  y="284"
                  width="54"
                  height="24"
                  fill="#F7F4ED"
                  stroke="#141614"
                  strokeOpacity="0.6"
                  strokeWidth="0.9"
                />
                {trayCount > 0 &&
                  Array.from({ length: Math.min(4, trayCount) }).map((_, idx) => {
                    const spacing = 11;
                    const cx = 324 + (idx - (Math.min(4, trayCount) - 1) / 2) * spacing;
                    return (
                      <rect key={idx} x={cx - 3.5} y={291} width={7} height={10} fill="#141614" />
                    );
                  })}
                {/* Desk Bell */}
                <circle
                  cx="363"
                  cy="304"
                  r="4.5"
                  fill={hasNote ? '#C8A464' : '#FAF8F3'}
                  stroke="#141614"
                  strokeWidth="0.9"
                />
                {/* Printer */}
                <rect x="370" y="278" width="10" height="10" fill="#141614" fillOpacity="0.7" />
                {/* Bag */}
                <rect
                  x="385"
                  y="286"
                  width="15"
                  height="22"
                  fill={bagCount > 0 ? '#1E4335' : '#F4F1EA'}
                  stroke="#141614"
                  strokeWidth="1"
                />

                {/* Crisp Architectural Visitor Sightline Wedge (No glowing circles) */}
                <path
                  d="M 320 404 L 290 354 M 320 404 L 350 354"
                  stroke="#141614"
                  strokeOpacity={hoveredZone === 'counter' ? 0.55 : 0.25}
                  strokeWidth="0.9"
                  strokeDasharray="3 3"
                />
                <polygon points="320,398 315,408 325,408" fill="#141614" />

                <text
                  x="320"
                  y="428"
                  textAnchor="middle"
                  fill="#141614"
                  fontSize="9.5"
                  fontWeight="600"
                  fontFamily='"Inter", -apple-system, sans-serif'
                  letterSpacing="0.12em"
                >
                  COUNTER 01
                </text>
              </g>

              {/* Entrance Threshold CAD Opening */}
              <rect x="278" y="538" width="84" height="10" fill="#F4F1EA" />
              <line x1="278" y1="540" x2="362" y2="540" stroke="#141614" strokeWidth="1.5" />
              <text
                x="320"
                y="565"
                textAnchor="middle"
                fill="#141614"
                fillOpacity="0.45"
                fontSize="8.5"
                fontFamily='"Inter", -apple-system, sans-serif'
                letterSpacing="0.18em"
              >
                ENTRANCE · LEVEL 01
              </text>
            </svg>

            {/* Clean Architectural Hover Label Reveal (dead-center flex wrapper) */}
            <div className="pointer-events-none fixed inset-x-0 bottom-24 z-20 flex justify-center px-4">
              <AnimatePresence>
                {(hoveredMed || hoveredZone) && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: 4, filter: 'blur(4px)' }}
                    transition={{ duration: 0.16 }}
                    className="flex items-center gap-2.5 rounded-full bg-[#0F1110]/[0.82] px-4 py-1.5 backdrop-blur-2xl border border-white/[0.10] shadow-[0_24px_60px_-12px_rgba(0,0,0,0.45)] text-[11.5px] text-white whitespace-nowrap"
                  >
                    {hoveredMed ? (
                      <>
                        <span className="font-medium text-white">{hoveredMed.name}</span>
                        <span className="text-white/25">·</span>
                        <span className="font-mono text-[11px] tabular-nums text-white/90">
                          ${hoveredMed.price.toFixed(2)}
                        </span>
                        <span className="text-white/25">·</span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-white/55">
                          ENTER BAY →
                        </span>
                      </>
                    ) : (
                      <>
                        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-white/90">
                          {hoveredZone === 'counter'
                            ? 'COUNTER 01 · RECEPTION'
                            : hoveredZone === 'relief'
                              ? '01 RELIEF · ANALGESICS'
                              : hoveredZone === 'daily'
                                ? '02 DAILY CARE · BOTANICALS'
                                : '03 FIRST AID · CARE'}
                        </span>
                        <span className="text-white/25">·</span>
                        <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-white/55">
                          CLICK TO ENTER 3D →
                        </span>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            {/* Subtle CC Attribution Credit — 2D Floorplan View Only */}
            <div className="pointer-events-none fixed bottom-5 right-6 z-20 select-none text-[9px] font-normal tracking-[0.04em] text-[#141614]/45">
              Pharmacist 3D: restore50 · CC BY 4.0
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
