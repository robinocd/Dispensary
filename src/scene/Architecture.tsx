import React, { useMemo } from 'react';
import { MeshReflectorMaterial, RoundedBox, Text } from '@react-three/drei';
import * as THREE from 'three';
import { BAY_META, MEDICINES } from '../data/medicines';
import {
  getDrawerIndexHeaderTexture,
  getLimewashPlasterTexture,
  getMainPharmacySignTexture,
  getOakRoughnessTexture,
  getOakWoodTexture,
  getShelfItemPlaqueTexture,
  getStoneRoughnessTexture,
  getTerrazzoTexture,
} from '../textures/canvasTextures';
import { BAY_TRANSFORMS, ROOM } from './layout';
import { ShelfBayId, ZoneId } from '../types';

const BAY_SIGN_CONFIG: Record<ShelfBayId, { tickColor: string; descriptor: string }> = {
  relief: { tickColor: '#C95B42', descriptor: 'PAIN · FEVER · ALLERGY' },
  daily: { tickColor: '#5E8C71', descriptor: 'VITAMINS & BOTANICALS' },
  firstaid: { tickColor: '#5B7FA3', descriptor: 'WOUND & NASAL CARE' },
};

interface ArchitectureProps {
  activeZone: ZoneId;
  onSelectZone: (zone: ZoneId) => void;
  isDragClick: () => boolean;
}

/**
 * Floor-to-Ceiling Smoked Walnut & Antique Brass Apothecary Prescription Drawer Wall:
 * Beveled RoundedBox smoked walnut drawers (#4A3728–#5C4533) catching warm specular highlights,
 * satin brushed antique brass pulls (#BFA065), and monospace index strip headers (A–D, E–L, M–R, S–Z).
 */
const PrescriptionDrawerBank: React.FC<{
  position: [number, number, number];
  width: number;
  columns: { label: string; code: string }[];
}> = ({ position, width, columns }) => {
  const rows = 9;
  const colCount = columns.length;
  const colW = width / colCount;
  const drawerStartY = 0.14;
  const drawerEndY = 3.04;
  const totalH = drawerEndY - drawerStartY;
  const rowH = totalH / rows;
  const seam = 0.014;

  const walnutTex = useMemo(() => getOakWoodTexture(2, 2), []);
  const walnutRough = useMemo(() => getOakRoughnessTexture(2, 2), []);
  const headerTextures = useMemo(
    () => columns.map((c) => getDrawerIndexHeaderTexture(c.label, c.code)),
    [columns]
  );

  return (
    <group position={position}>
      {/* Deep recessed dark-espresso shadow carcass */}
      <mesh position={[0, ROOM.height / 2, -0.025]} receiveShadow>
        <boxGeometry args={[width + 0.08, ROOM.height, 0.065]} />
        <meshStandardMaterial color="#271D15" roughness={0.82} metalness={0.04} />
      </mesh>

      {/* Smoked Walnut Vertical Millwork Mullions */}
      {[-width / 2 - 0.025, 0, width / 2 + 0.025].map((xPos, i) => (
        <RoundedBox
          key={i}
          args={[0.038, drawerEndY + 0.24, 0.056]}
          radius={0.006}
          smoothness={3}
          position={[xPos, drawerEndY / 2 + 0.12, 0.032]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            map={walnutTex}
            roughnessMap={walnutRough}
            roughness={0.55}
            metalness={0.05}
          />
        </RoundedBox>
      ))}

      {/* Recessed Brass & Dark Walnut Toe-Kick */}
      <mesh position={[0, 0.06, 0.015]} receiveShadow>
        <boxGeometry args={[width, 0.12, 0.04]} />
        <meshStandardMaterial color="#2B2017" roughness={0.72} metalness={0.08} />
      </mesh>
      <mesh position={[0, 0.014, 0.038]}>
        <boxGeometry args={[width, 0.016, 0.006]} />
        <meshStandardMaterial color="#BFA065" roughness={0.26} metalness={0.85} />
      </mesh>

      {/* Top Travertine Plaster Soffit Cornice cleanly above index headers */}
      <mesh position={[0, 3.44, 0.035]} receiveShadow>
        <boxGeometry args={[width + 0.08, 0.32, 0.065]} />
        <meshStandardMaterial color="#D1C9BC" roughness={0.88} />
      </mesh>
      {/* Beveled Walnut Cornice Trim Bar */}
      <RoundedBox
        args={[width + 0.08, 0.036, 0.052]}
        radius={0.006}
        smoothness={3}
        position={[0, 3.275, 0.055]}
        castShadow
      >
        <meshStandardMaterial map={walnutTex} roughness={0.52} metalness={0.05} />
      </RoundedBox>

      {/* Columns of Beveled Smoked-Walnut Apothecary Drawers + Antique Brass Pulls */}
      {columns.map((col, cIdx) => {
        const cx = -width / 2 + colW * (cIdx + 0.5);
        return (
          <group key={col.label} position={[cx, 0, 0]}>
            {/* Column Index Strip Header (A–D, E–L, M–R, S–Z) */}
            <mesh position={[0, drawerEndY + 0.11, 0.054]}>
              <planeGeometry args={[colW - seam * 2.2, 0.19]} />
              <meshStandardMaterial map={headerTextures[cIdx]} roughness={0.55} />
            </mesh>

            {/* 9 Stacked Beveled Walnut Drawers */}
            {Array.from({ length: rows }).map((_, rIdx) => {
              const cy = drawerStartY + rowH * (rIdx + 0.5);
              const tone = (cIdx + rIdx) % 2 === 0 ? '#C8BCB0' : '#BEAFA2';
              return (
                <group key={rIdx} position={[0, cy, 0]}>
                  <RoundedBox
                    args={[colW - seam * 1.9, rowH - seam, 0.038]}
                    radius={0.008}
                    smoothness={3}
                    position={[0, 0, 0.032]}
                    castShadow
                    receiveShadow
                  >
                    <meshStandardMaterial
                      map={walnutTex}
                      roughnessMap={walnutRough}
                      color={tone}
                      roughness={0.55}
                      metalness={0.05}
                    />
                  </RoundedBox>
                  {/* Satin Brushed Antique Brass Horizontal Pull (#BFA065) */}
                  <RoundedBox
                    args={[colW * 0.23, 0.011, 0.018]}
                    radius={0.003}
                    smoothness={2}
                    position={[0, rowH * 0.12, 0.058]}
                    castShadow
                  >
                    <meshStandardMaterial color="#BFA065" roughness={0.25} metalness={0.85} />
                  </RoundedBox>
                  {/* Tiny Antique Brass Index Card Frame */}
                  <mesh position={[-colW * 0.32, rowH * 0.12, 0.052]}>
                    <boxGeometry args={[0.048, 0.016, 0.003]} />
                    <meshStandardMaterial color="#BFA065" roughness={0.3} metalness={0.82} />
                  </mesh>
                </group>
              );
            })}
          </group>
        );
      })}
    </group>
  );
};

/**
 * Warm Honed Travertine / Lime-Plaster Side Wall Section with Smoked Walnut Baseboard
 */
const TravertineWallSection: React.FC<{
  position: [number, number, number];
  rotationY: number;
  length: number;
}> = ({ position, rotationY, length }) => {
  const plasterTex = useMemo(() => getLimewashPlasterTexture(2, 2), []);
  const walnutTex = useMemo(() => getOakWoodTexture(2, 1), []);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, ROOM.height / 2, 0.008]} receiveShadow>
        <boxGeometry args={[length, ROOM.height, 0.02]} />
        <meshStandardMaterial map={plasterTex} roughness={0.86} metalness={0.02} />
      </mesh>
      {/* Smoked Walnut Baseboard with thin Antique Brass top reveal */}
      <mesh position={[0, 0.055, 0.022]} receiveShadow>
        <boxGeometry args={[length, 0.11, 0.016]} />
        <meshStandardMaterial map={walnutTex} roughness={0.55} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.112, 0.024]}>
        <boxGeometry args={[length, 0.005, 0.012]} />
        <meshStandardMaterial color="#BFA065" roughness={0.26} metalness={0.85} />
      </mesh>
    </group>
  );
};

/**
 * Recessed Architectural Walnut & Limestone Display Vitrine:
 * Beveled smoked-walnut outer surround & lower drawer cabinet, honed warm limestone alcove,
 * brass-trimmed honed stone shelf decks, glowing 3000K recessed under-shelf & top cove lights,
 * and warm local point-light pools making boxes & glass bottles pop with editorial contrast.
 */
const PharmacyShelfBay: React.FC<{
  bayId: ShelfBayId;
  active: boolean;
  onSelect: () => void;
  isDragClick: () => boolean;
}> = ({ bayId, active, onSelect, isDragClick }) => {
  const transform = BAY_TRANSFORMS[bayId];
  const meta = BAY_META[bayId];

  const walnutTex = useMemo(() => getOakWoodTexture(2, 2), []);
  const walnutRough = useMemo(() => getOakRoughnessTexture(2, 2), []);
  const travertineTex = useMemo(() => getTerrazzoTexture(false, 2, 1), []);

  const bayMeds = useMemo(() => MEDICINES.filter((m) => m.bay === bayId), [bayId]);
  const upperRowMeds = useMemo(
    () => [0, 1, 2].map((slot) => bayMeds.find((m) => m.shelfRow === 0 && m.shelfSlot === slot)),
    [bayMeds]
  );
  const lowerRowMeds = useMemo(
    () => [0, 1, 2].map((slot) => bayMeds.find((m) => m.shelfRow === 1 && m.shelfSlot === slot)),
    [bayMeds]
  );

  const signConfig = BAY_SIGN_CONFIG[bayId];

  const upperPlaqueTextures = useMemo(
    () =>
      upperRowMeds.map((med, i) =>
        getShelfItemPlaqueTexture(
          med?.name ?? `OTC 0${i + 1}`,
          `$${(med?.price ?? 0).toFixed(2)}`,
          meta.accentColor
        )
      ),
    [upperRowMeds, meta.accentColor]
  );

  const lowerPlaqueTextures = useMemo(
    () =>
      lowerRowMeds.map((med, i) =>
        getShelfItemPlaqueTexture(
          med?.name ?? `OTC 0${i + 4}`,
          `$${(med?.price ?? 0).toFixed(2)}`,
          meta.accentColor
        )
      ),
    [lowerRowMeds, meta.accentColor]
  );

  const { width, height, depth } = transform;
  const frameThick = 0.062;

  return (
    <group
      position={transform.position}
      rotation={[0, transform.rotationY, 0]}
      onClick={(e) => {
        if (!isDragClick()) return;
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Recessed Honed Warm Limestone Alcove Backboard (#CFC7BA — matte honed finish, zero center hotspot) */}
      <mesh position={[0, 0, -depth / 2]} receiveShadow>
        <boxGeometry args={[width, height, 0.04]} />
        <meshStandardMaterial
          map={travertineTex}
          color="#CFC7BA"
          roughness={0.88}
          metalness={0.01}
        />
      </mesh>

      {/* Subtle Brushed Antique Brass Recessed Vertical Standards */}
      {[-width * 0.44, 0, width * 0.44].map((xPos, i) => (
        <mesh key={i} position={[xPos, 0, -depth / 2 + 0.022]}>
          <boxGeometry args={[0.011, height - 0.06, 0.008]} />
          <meshStandardMaterial color="#BFA065" roughness={0.26} metalness={0.85} />
        </mesh>
      ))}

      {/* Beveled Deep Smoked Walnut Vitrine Frame */}
      <RoundedBox
        args={[width + frameThick * 2, frameThick, depth + 0.07]}
        radius={0.01}
        smoothness={4}
        position={[0, height / 2 + frameThick / 2, 0.005]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial map={walnutTex} roughnessMap={walnutRough} roughness={0.54} metalness={0.05} />
      </RoundedBox>
      <RoundedBox
        args={[width + frameThick * 2, frameThick, depth + 0.07]}
        radius={0.01}
        smoothness={4}
        position={[0, -height / 2 - frameThick / 2, 0.005]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial map={walnutTex} roughnessMap={walnutRough} roughness={0.54} metalness={0.05} />
      </RoundedBox>
      <RoundedBox
        args={[frameThick, height + 0.01, depth + 0.07]}
        radius={0.01}
        smoothness={4}
        position={[-width / 2 - frameThick / 2, 0, 0.005]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial map={walnutTex} roughnessMap={walnutRough} roughness={0.54} metalness={0.05} />
      </RoundedBox>
      <RoundedBox
        args={[frameThick, height + 0.01, depth + 0.07]}
        radius={0.01}
        smoothness={4}
        position={[width / 2 + frameThick / 2, 0, 0.005]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial map={walnutTex} roughnessMap={walnutRough} roughness={0.54} metalness={0.05} />
      </RoundedBox>

      {/* Integrated Beveled Smoked-Walnut Lower Millwork Drawer Cabinet beneath Vitrine */}
      <group position={[0, -height / 2 - 0.39, -0.005]}>
        <mesh position={[0, 0.04, -0.01]} receiveShadow>
          <boxGeometry args={[width + frameThick * 2, 0.64, depth + 0.02]} />
          <meshStandardMaterial color="#271D15" roughness={0.82} />
        </mesh>
        <mesh position={[0, -0.32, -0.02]} receiveShadow>
          <boxGeometry args={[width + frameThick * 2 - 0.06, 0.11, depth - 0.04]} />
          <meshStandardMaterial color="#2B2017" roughness={0.75} />
        </mesh>
        <mesh position={[0, -0.365, depth / 2 - 0.03]}>
          <boxGeometry args={[width + frameThick * 2 - 0.06, 0.016, 0.008]} />
          <meshStandardMaterial color="#BFA065" roughness={0.26} metalness={0.85} />
        </mesh>
        {[-0.25, 0.25].map((xFrac, colIdx) => {
          const drawerW = (width + frameThick * 2) * 0.5 - 0.022;
          return [0.19, -0.12].map((dy, rowIdx) => (
            <group key={`${colIdx}-${rowIdx}`} position={[(width + frameThick * 2) * xFrac, dy, depth / 2]}>
              <RoundedBox
                args={[drawerW, 0.285, 0.032]}
                radius={0.008}
                smoothness={3}
                castShadow
                receiveShadow
              >
                <meshStandardMaterial
                  map={walnutTex}
                  roughnessMap={walnutRough}
                  color={(colIdx + rowIdx) % 2 === 0 ? '#C8BCB0' : '#BEAFA2'}
                  roughness={0.55}
                  metalness={0.05}
                />
              </RoundedBox>
              {/* Satin brushed antique brass pull */}
              <RoundedBox
                args={[drawerW * 0.22, 0.011, 0.018]}
                radius={0.003}
                smoothness={2}
                position={[0, 0.06, 0.022]}
                castShadow
              >
                <meshStandardMaterial color="#BFA065" roughness={0.25} metalness={0.85} />
              </RoundedBox>
            </group>
          ));
        })}
      </group>

      {/* Two Brass-Trimmed Honed Limestone Shelf Decks + 3 Equal-Column Retail Price Plaques */}
      {[
        { y: 0.145, plaqueTextures: upperPlaqueTextures },
        { y: -0.355, plaqueTextures: lowerPlaqueTextures },
      ].map(({ y, plaqueTextures }, idx) => {
        const colSpacing = width * 0.322;
        const plaqueW = width > 2.5 ? 0.74 : 0.68;
        const plaqueH = 0.052; // Crisp ~14:1 ratio matching 1400x100 high-DPI CanvasTexture
        const frontZ = (depth - 0.01) / 2;

        return (
          <group key={idx} position={[0, y, 0.01]}>
            <RoundedBox
              args={[width - 0.02, 0.028, depth - 0.01]}
              radius={0.005}
              smoothness={3}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial
                map={travertineTex}
                color="#DDD5C8"
                roughness={0.42}
                metalness={0.05}
              />
            </RoundedBox>

            {/* Architectural 0.060m Recessed Retail Front Price-Tag Rail Lip (flush with deck top) */}
            <RoundedBox
              args={[width - 0.024, 0.06, 0.012]}
              radius={0.003}
              smoothness={2}
              position={[0, -0.016, frontZ - 0.002]}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial color="#CFC6B7" roughness={0.46} metalness={0.06} />
            </RoundedBox>
            {/* Subtle Satin Antique Brass Bottom Accent Edge on Price Rail */}
            <mesh position={[0, -0.046, frontZ + 0.004]}>
              <boxGeometry args={[width - 0.03, 0.0035, 0.004]} />
              <meshStandardMaterial color="#BFA065" roughness={0.26} metalness={0.85} />
            </mesh>

            {/* 3 Equal-Column Crisp Warm-Ivory Retail Label Plaques (Left, Center, Right) */}
            {plaqueTextures.map((tex, slotIdx) => (
              <mesh
                key={slotIdx}
                position={[(slotIdx - 1) * colSpacing, -0.016, frontZ + 0.0055]}
              >
                <planeGeometry args={[plaqueW, plaqueH]} />
                <meshStandardMaterial map={tex} roughness={0.55} metalness={0.02} />
              </mesh>
            ))}

            {/* Architectural 3000K Warm Recessed Under-Shelf Cove Light Strip */}
            <mesh position={[0, -0.018, depth / 2 - 0.055]}>
              <boxGeometry args={[width - 0.12, 0.009, 0.014]} />
              <meshStandardMaterial
                color="#fff4e0"
                emissive="#FFE0B2"
                emissiveIntensity={active ? 2.2 : 1.85}
                toneMapped={false}
              />
            </mesh>
          </group>
        );
      })}

      {/* Top Soffit 3000K Warm Recessed Cove Light Strip */}
      <mesh position={[0, height / 2 - 0.012, 0.035]}>
        <boxGeometry args={[width - 0.1, 0.01, 0.018]} />
        <meshStandardMaterial
          color="#fff4e0"
          emissive="#FFE0B2"
          emissiveIntensity={active ? 2.2 : 1.95}
          toneMapped={false}
        />
      </mesh>

      {/* Balanced Dual Warm Local Light Pools illuminating left & right display items evenly (zero center hotspot) */}
      <pointLight
        position={[-width * 0.28, 0.44, 0.68]}
        color="#FFE2B8"
        intensity={active ? 0.55 : 0.36}
        distance={3.6}
        decay={2}
      />
      <pointLight
        position={[width * 0.28, 0.44, 0.68]}
        color="#FFE2B8"
        intensity={active ? 0.55 : 0.36}
        distance={3.6}
        decay={2}
      />

      {/* ===== SWISS / AESOP ARCHITECTURAL BAY FASCIA SIGNAGE (VECTOR INTER <Text>) ===== */}
      {(() => {
        const signW = width * 0.76;
        const signH = 0.168;
        const bezelInset = 0.012;
        const bezelThick = 0.0032;
        const signY = height / 2 + 0.19;

        return (
          <group position={[0, signY, 0]}>
            {/* Recessed wall standoff shadow mount (subtle architectural depth off plaster) */}
            <mesh position={[0, 0, 0.006]} receiveShadow>
              <boxGeometry args={[signW - 0.04, signH - 0.03, 0.014]} />
              <meshStandardMaterial color="#120F0D" roughness={0.9} metalness={0.05} />
            </mesh>

            {/* Matte dark espresso-bronze / anodized charcoal architectural plaque */}
            <RoundedBox
              args={[signW, signH, 0.02]}
              radius={0.004}
              smoothness={3}
              position={[0, 0, 0.022]}
              castShadow
              receiveShadow
            >
              <meshStandardMaterial color="#1D1916" roughness={0.58} metalness={0.25} />
            </RoundedBox>

            {/* Ultra-thin recessed brushed brass hairline perimeter bezel */}
            <mesh position={[0, signH / 2 - bezelInset, 0.0326]}>
              <boxGeometry args={[signW - bezelInset * 2, bezelThick, 0.0014]} />
              <meshStandardMaterial color="#BFA065" roughness={0.28} metalness={0.84} />
            </mesh>
            <mesh position={[0, -signH / 2 + bezelInset, 0.0326]}>
              <boxGeometry args={[signW - bezelInset * 2, bezelThick, 0.0014]} />
              <meshStandardMaterial color="#BFA065" roughness={0.28} metalness={0.84} />
            </mesh>
            <mesh position={[-signW / 2 + bezelInset, 0, 0.0326]}>
              <boxGeometry args={[bezelThick, signH - bezelInset * 2, 0.0014]} />
              <meshStandardMaterial color="#BFA065" roughness={0.28} metalness={0.84} />
            </mesh>
            <mesh position={[signW / 2 - bezelInset, 0, 0.0326]}>
              <boxGeometry args={[bezelThick, signH - bezelInset * 2, 0.0014]} />
              <meshStandardMaterial color="#BFA065" roughness={0.28} metalness={0.84} />
            </mesh>

            {/* Far-Left: Delicate physical vertical category hairline tick */}
            <mesh position={[-signW / 2 + 0.068, 0, 0.0338]}>
              <boxGeometry args={[0.006, 0.056, 0.002]} />
              <meshStandardMaterial
                color={signConfig.tickColor}
                roughness={0.48}
                metalness={0.12}
              />
            </mesh>

            {/* Plain Tabular Brass Index (01 / 02 / 03 — NO app-icon box) */}
            <Text
              font="/fonts/inter-500.woff"
              position={[-signW / 2 + 0.112, 0, 0.035]}
              fontSize={0.044}
              letterSpacing={0.06}
              color="#C9AE7A"
              anchorX="left"
              anchorY="middle"
            >
              {meta.code}
            </Text>

            {/* Razor-thin vertical brass divider line */}
            <mesh position={[-signW / 2 + 0.214, 0, 0.0338]}>
              <boxGeometry args={[0.0024, 0.048, 0.0014]} />
              <meshStandardMaterial
                color="#BFA065"
                roughness={0.32}
                metalness={0.82}
                transparent
                opacity={0.62}
              />
            </mesh>

            {/* Tracked Uppercase Bay Title in crisp warm ivory Inter */}
            <Text
              font="/fonts/inter-600.woff"
              position={[-signW / 2 + 0.256, 0, 0.035]}
              fontSize={0.052}
              letterSpacing={0.12}
              color="#F4F0E8"
              anchorX="left"
              anchorY="middle"
            >
              {meta.title}
            </Text>

            {/* Right-Aligned Quiet Uppercase Subtitle on exact same baseline */}
            <Text
              font="/fonts/inter-500.woff"
              position={[signW / 2 - 0.068, 0, 0.035]}
              fontSize={0.025}
              letterSpacing={0.14}
              color="#9E9589"
              anchorX="right"
              anchorY="middle"
            >
              {signConfig.descriptor}
            </Text>
          </group>
        );
      })()}
    </group>
  );
};

/**
 * Architectural Exterior Apothecary Entrance Portal & Entry Vestibule:
 * Replaces the solid front wall at z = ROOM.halfD (4.20) with a deep milled smoked-walnut
 * and anodized-bronze doorway portal, pivoted open glass-and-bronze entry door leaves with
 * cylindrical brass pulls, minimalist bronze facade sconces, stone-and-brass threshold, and
 * a warm honed-limestone exterior vestibule framing the interior counter sightline cleanly.
 */
const ExteriorEntrancePortal: React.FC<{
  plasterTex: THREE.CanvasTexture;
  walnutTex: THREE.CanvasTexture;
  walnutRough: THREE.CanvasTexture;
  stoneRoughness: THREE.CanvasTexture;
}> = ({ plasterTex, walnutTex, walnutRough, stoneRoughness }) => {
  const doorW = 2.36;
  const doorH = 2.52;
  const jambW = 0.13;
  const lintelH = 0.14;
  const wallDepth = 0.36;
  const wallZ = ROOM.halfD + wallDepth / 2; // 4.38 (inner face 4.20, outer face 4.56)
  const outerZ = ROOM.halfD + wallDepth; // 4.56
  const innerZ = ROOM.halfD; // 4.20
  const halfOuterSpan = ROOM.halfW + 0.2; // 4.50
  const sidePierW = halfOuterSpan - (doorW / 2 + jambW); // 3.19
  const sidePierX = doorW / 2 + jambW + sidePierW / 2; // 2.905
  const upperWallH = ROOM.height - (doorH + lintelH); // 0.94
  const upperWallY = doorH + lintelH + upperWallH / 2; // 3.13

  const vestibuleDepth = 4.6;
  const vestibuleCenterZ = innerZ + vestibuleDepth / 2; // 6.50

  return (
    <group>
      {/* ===== FRONT FACADE TRAVERTINE PLASTER WALL PIERS & LINTEL (36cm ARCHITECTURAL DEPTH) ===== */}
      {/* Left Facade Pier */}
      <mesh position={[-sidePierX, ROOM.height / 2, wallZ]} receiveShadow>
        <boxGeometry args={[sidePierW, ROOM.height, wallDepth]} />
        <meshStandardMaterial map={plasterTex} roughness={0.88} metalness={0.02} />
      </mesh>
      {/* Right Facade Pier */}
      <mesh position={[sidePierX, ROOM.height / 2, wallZ]} receiveShadow>
        <boxGeometry args={[sidePierW, ROOM.height, wallDepth]} />
        <meshStandardMaterial map={plasterTex} roughness={0.88} metalness={0.02} />
      </mesh>
      {/* Upper Transom Wall Above Portal Lintel */}
      <mesh position={[0, upperWallY, wallZ]} receiveShadow>
        <boxGeometry args={[doorW + jambW * 2, upperWallH, wallDepth]} />
        <meshStandardMaterial map={plasterTex} roughness={0.88} metalness={0.02} />
      </mesh>

      {/* Exterior & Interior Smoked-Walnut + Brushed-Brass Baseboards on Flanking Piers */}
      {[-1, 1].map((side) => (
        <React.Fragment key={`base-${side}`}>
          {/* Exterior Baseboard */}
          <mesh position={[side * sidePierX, 0.055, outerZ + 0.009]} receiveShadow>
            <boxGeometry args={[sidePierW, 0.11, 0.018]} />
            <meshStandardMaterial map={walnutTex} roughnessMap={walnutRough} roughness={0.55} metalness={0.05} />
          </mesh>
          <mesh position={[side * sidePierX, 0.112, outerZ + 0.01]}>
            <boxGeometry args={[sidePierW, 0.005, 0.012]} />
            <meshStandardMaterial color="#BFA065" roughness={0.26} metalness={0.85} />
          </mesh>
          {/* Interior Baseboard */}
          <mesh position={[side * sidePierX, 0.055, innerZ - 0.009]} receiveShadow>
            <boxGeometry args={[sidePierW, 0.11, 0.018]} />
            <meshStandardMaterial map={walnutTex} roughnessMap={walnutRough} roughness={0.55} metalness={0.05} />
          </mesh>
          <mesh position={[side * sidePierX, 0.112, innerZ - 0.01]}>
            <boxGeometry args={[sidePierW, 0.005, 0.012]} />
            <meshStandardMaterial color="#BFA065" roughness={0.26} metalness={0.85} />
          </mesh>
        </React.Fragment>
      ))}

      {/* ===== MILLED SMOKED-WALNUT & ANODIZED-BRONZE ENTRANCE PORTAL SURROUND ===== */}
      {/* Left & Right Deep Smoked-Walnut Portal Jambs */}
      {[-1, 1].map((side) => (
        <group key={`jamb-${side}`}>
          <RoundedBox
            args={[jambW, doorH + lintelH, wallDepth + 0.04]}
            radius={0.008}
            smoothness={3}
            position={[side * (doorW / 2 + jambW / 2), (doorH + lintelH) / 2, wallZ]}
            receiveShadow
          >
            <meshStandardMaterial
              map={walnutTex}
              roughnessMap={walnutRough}
              color="#A59588"
              roughness={0.52}
              metalness={0.06}
            />
          </RoundedBox>

          {/* Anodized Dark-Bronze Outer Architectural Casing Collar */}
          <mesh position={[side * (doorW / 2 + jambW + 0.014), (doorH + lintelH + 0.028) / 2, outerZ + 0.014]}>
            <boxGeometry args={[0.028, doorH + lintelH + 0.028, 0.028]} />
            <meshStandardMaterial color="#1F1A16" roughness={0.46} metalness={0.38} />
          </mesh>

          {/* Inner Brushed Antique Brass Hairline Perimeter Inlay along Jamb Reveal */}
          <mesh position={[side * (doorW / 2 + 0.003), doorH / 2, outerZ + 0.012]}>
            <boxGeometry args={[0.006, doorH, 0.008]} />
            <meshStandardMaterial color="#BFA065" roughness={0.25} metalness={0.86} />
          </mesh>
        </group>
      ))}

      {/* Top Smoked-Walnut Header Lintel */}
      <RoundedBox
        args={[doorW + jambW * 2, lintelH, wallDepth + 0.04]}
        radius={0.008}
        smoothness={3}
        position={[0, doorH + lintelH / 2, wallZ]}
        receiveShadow
      >
        <meshStandardMaterial
          map={walnutTex}
          roughnessMap={walnutRough}
          color="#A59588"
          roughness={0.52}
          metalness={0.06}
        />
      </RoundedBox>

      {/* Anodized Dark-Bronze Top Header Collar & Recessed Brass Datum */}
      <mesh position={[0, doorH + lintelH + 0.014, outerZ + 0.014]}>
        <boxGeometry args={[doorW + jambW * 2 + 0.056, 0.028, 0.028]} />
        <meshStandardMaterial color="#1F1A16" roughness={0.46} metalness={0.38} />
      </mesh>
      <mesh position={[0, doorH + 0.003, outerZ + 0.012]}>
        <boxGeometry args={[doorW + 0.012, 0.006, 0.008]} />
        <meshStandardMaterial color="#BFA065" roughness={0.25} metalness={0.86} />
      </mesh>

      {/* Recessed Warm 3000K Threshold Soffit Linear Cove Light inside Doorway Header */}
      <mesh position={[0, doorH - 0.004, wallZ]}>
        <boxGeometry args={[doorW - 0.16, 0.009, 0.018]} />
        <meshStandardMaterial
          color="#fff4e0"
          emissive="#FFE2B8"
          emissiveIntensity={1.55}
          toneMapped={false}
        />
      </mesh>

      {/* ===== PIVOTED OPEN ARCHITECTURAL GLASS & BRONZE DOOR LEAVES (RESTING IN REVEAL) ===== */}
      {[-1, 1].map((side) => {
        const leafX = side * (doorW / 2 - 0.042);
        const leafWidth = 0.58;
        const leafHeight = doorH - 0.04;
        const leafCenterZ = innerZ - leafWidth / 2 + 0.08;
        return (
          <group key={`door-leaf-${side}`} position={[leafX, leafHeight / 2 + 0.02, leafCenterZ]}>
            {/* Anodized Bronze Top, Bottom & Vertical Stiles */}
            <mesh position={[0, leafHeight / 2 - 0.022, 0]}>
              <boxGeometry args={[0.028, 0.044, leafWidth]} />
              <meshStandardMaterial color="#201B17" roughness={0.42} metalness={0.46} />
            </mesh>
            <mesh position={[0, -leafHeight / 2 + 0.032, 0]}>
              <boxGeometry args={[0.028, 0.064, leafWidth]} />
              <meshStandardMaterial color="#201B17" roughness={0.42} metalness={0.46} />
            </mesh>
            <mesh position={[0, 0, leafWidth / 2 - 0.018]}>
              <boxGeometry args={[0.028, leafHeight, 0.036]} />
              <meshStandardMaterial color="#201B17" roughness={0.42} metalness={0.46} />
            </mesh>
            <mesh position={[0, 0, -leafWidth / 2 + 0.018]}>
              <boxGeometry args={[0.028, leafHeight, 0.036]} />
              <meshStandardMaterial color="#201B17" roughness={0.42} metalness={0.46} />
            </mesh>

            {/* Clear Architectural Glass Pane */}
            <mesh>
              <boxGeometry args={[0.008, leafHeight - 0.11, leafWidth - 0.072]} />
              <meshStandardMaterial
                color="#E6ECEF"
                roughness={0.08}
                metalness={0.14}
                transparent
                opacity={0.14}
                depthWrite={false}
              />
            </mesh>

            {/* Cylindrical Brushed Antique Brass Pull Handle */}
            <group position={[-side * 0.038, -0.14, -leafWidth / 2 + 0.085]}>
              <mesh>
                <cylinderGeometry args={[0.01, 0.01, 0.58, 16]} />
                <meshStandardMaterial color="#BFA065" roughness={0.24} metalness={0.88} />
              </mesh>
              {[-0.22, 0.22].map((standY) => (
                <mesh key={standY} position={[side * 0.02, standY, 0]} rotation={[0, 0, Math.PI / 2]}>
                  <cylinderGeometry args={[0.006, 0.006, 0.04, 12]} />
                  <meshStandardMaterial color="#BFA065" roughness={0.28} metalness={0.86} />
                </mesh>
              ))}
            </group>
          </group>
        );
      })}

      {/* ===== EXTERIOR FACADE ARCHITECTURAL SCONCES & SHADOW-LINE PILASTER REVEALS ===== */}
      {[-1, 1].map((side) => (
        <group key={`sconce-${side}`}>
          {/* Minimalist Vertical Anodized-Bronze Architectural Joint Reveal */}
          <mesh position={[side * 1.88, ROOM.height / 2, outerZ + 0.004]}>
            <boxGeometry args={[0.008, ROOM.height, 0.006]} />
            <meshStandardMaterial color="#2A231E" roughness={0.62} metalness={0.22} />
          </mesh>

          {/* Architectural Up/Down Dark-Bronze Wall Sconce Flanking Portal */}
          <group position={[side * 1.60, 1.98, outerZ + 0.026]}>
            <RoundedBox args={[0.056, 0.24, 0.042]} radius={0.005} smoothness={3}>
              <meshStandardMaterial color="#1F1A16" roughness={0.44} metalness={0.42} />
            </RoundedBox>
            {/* Subtle Brushed Brass Vertical Accent Line */}
            <mesh position={[0, 0, 0.022]}>
              <boxGeometry args={[0.004, 0.17, 0.002]} />
              <meshStandardMaterial color="#BFA065" roughness={0.26} metalness={0.86} />
            </mesh>
            {/* Top & Bottom Warm 2900K Diffuser Slits */}
            <mesh position={[0, 0.122, 0]}>
              <boxGeometry args={[0.042, 0.005, 0.028]} />
              <meshStandardMaterial color="#fff3dc" emissive="#FFDCA8" emissiveIntensity={1.65} toneMapped={false} />
            </mesh>
            <mesh position={[0, -0.122, 0]}>
              <boxGeometry args={[0.042, 0.005, 0.028]} />
              <meshStandardMaterial color="#fff3dc" emissive="#FFDCA8" emissiveIntensity={1.65} toneMapped={false} />
            </mesh>
          </group>
        </group>
      ))}

      {/* ===== STONE & INLAID BRASS THRESHOLD SILL PLATE ===== */}
      <mesh position={[0, 0.004, wallZ]} receiveShadow>
        <boxGeometry args={[doorW + 0.06, 0.008, wallDepth + 0.06]} />
        <meshStandardMaterial color="#A9A093" roughness={0.62} metalness={0.06} />
      </mesh>
      <mesh position={[0, 0.0085, innerZ - 0.015]}>
        <boxGeometry args={[doorW + 0.04, 0.002, 0.014]} />
        <meshStandardMaterial color="#BFA065" roughness={0.26} metalness={0.86} />
      </mesh>
      <mesh position={[0, 0.0085, outerZ + 0.015]}>
        <boxGeometry args={[doorW + 0.04, 0.002, 0.014]} />
        <meshStandardMaterial color="#BFA065" roughness={0.26} metalness={0.86} />
      </mesh>

      {/* ===== EXTERIOR HONED-LIMESTONE ENTRY VESTIBULE FLOOR, CANOPY & WING WALLS ===== */}
      {/* Exterior Limestone Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, vestibuleCenterZ]} receiveShadow>
        <planeGeometry args={[ROOM.width + 0.4, vestibuleDepth]} />
        <meshStandardMaterial
          color="#B5ADA1"
          roughnessMap={stoneRoughness}
          roughness={0.72}
          metalness={0.05}
        />
      </mesh>
      {/* Matching Limestone Floor Architectural Joint Lines */}
      {[-2.15, 0, 2.15].map((xPos) => (
        <mesh key={`ext-joint-x-${xPos}`} rotation={[-Math.PI / 2, 0, 0]} position={[xPos, 0.001, vestibuleCenterZ]}>
          <planeGeometry args={[0.007, vestibuleDepth]} />
          <meshStandardMaterial color="#9A9184" roughness={0.85} transparent opacity={0.45} />
        </mesh>
      ))}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 6.35]}>
        <planeGeometry args={[ROOM.width + 0.4, 0.007]} />
        <meshStandardMaterial color="#9A9184" roughness={0.85} transparent opacity={0.45} />
      </mesh>

      {/* Exterior Canopy Ceiling & Soft Linear Cove Diffuser */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ROOM.height, vestibuleCenterZ]}>
        <planeGeometry args={[ROOM.width + 0.4, vestibuleDepth]} />
        <meshStandardMaterial color="#D5CDC0" roughness={0.92} metalness={0.01} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ROOM.height - 0.008, 6.1]}>
        <planeGeometry args={[5.8, 0.48]} />
        <meshStandardMaterial
          color="#fff8ec"
          emissive="#FFEAD0"
          emissiveIntensity={1.15}
          toneMapped={false}
        />
      </mesh>

      {/* Exterior Flanking Travertine Wing Walls (prevents any ultrawide edge void) */}
      <mesh position={[-halfOuterSpan, ROOM.height / 2, vestibuleCenterZ]} rotation={[0, Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[vestibuleDepth, ROOM.height]} />
        <meshStandardMaterial map={plasterTex} roughness={0.88} metalness={0.02} />
      </mesh>
      <mesh position={[halfOuterSpan, ROOM.height / 2, vestibuleCenterZ]} rotation={[0, -Math.PI / 2, 0]} receiveShadow>
        <planeGeometry args={[vestibuleDepth, ROOM.height]} />
        <meshStandardMaterial map={plasterTex} roughness={0.88} metalness={0.02} />
      </mesh>

      {/* Soft Warm Exterior Portal & Vestibule Local Lighting (isolated from interior counter) */}
      <pointLight
        position={[0, 2.42, 5.15]}
        color="#FFE9CC"
        intensity={0.75}
        distance={4.8}
        decay={2}
      />
      <pointLight
        position={[0, 3.05, 7.1]}
        color="#F6EEE2"
        intensity={0.48}
        distance={6.2}
        decay={2}
      />
    </group>
  );
};

export const Architecture: React.FC<ArchitectureProps> = ({
  activeZone,
  onSelectZone,
  isDragClick,
}) => {
  const stoneRoughness = useMemo(() => getStoneRoughnessTexture(), []);
  const plasterTex = useMemo(() => getLimewashPlasterTexture(3, 2), []);
  const walnutTex = useMemo(() => getOakWoodTexture(2, 1), []);
  const walnutRough = useMemo(() => getOakRoughnessTexture(2, 1), []);
  const mainSignTex = useMemo(() => getMainPharmacySignTexture(), []);

  return (
    <group>
      {/* ===== SATIN HONED LIMESTONE REFLECTIVE FLOOR (MeshReflectorMaterial) ===== */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[ROOM.width, ROOM.depth]} />
        <MeshReflectorMaterial
          mirror={0.25}
          blur={[350, 120]}
          resolution={512}
          mixBlur={0.9}
          mixStrength={0.32}
          roughness={0.62}
          roughnessMap={stoneRoughness}
          depthScale={0.5}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color="#B8B0A4"
          metalness={0.08}
        />
      </mesh>

      {/* Subtle Honed Limestone Floor Architectural Joint Grid */}
      {[-2.15, 0, 2.15].map((pos) => (
        <React.Fragment key={pos}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[pos, 0.001, 0]}>
            <planeGeometry args={[0.007, ROOM.depth]} />
            <meshStandardMaterial color="#9C9386" roughness={0.85} transparent opacity={0.45} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, pos]}>
            <planeGeometry args={[ROOM.width, 0.007]} />
            <meshStandardMaterial color="#9C9386" roughness={0.85} transparent opacity={0.45} />
          </mesh>
        </React.Fragment>
      ))}

      {/* Single-sided Warm Travertine Plaster Ceiling (invisible from aerial overview, sculpted cove glow inside) */}
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, ROOM.height, 0]}>
        <planeGeometry args={[ROOM.width, ROOM.depth]} />
        <meshStandardMaterial
          color="#D8D0C4"
          emissive="#cfc6b8"
          emissiveIntensity={0.26}
          roughness={0.92}
          metalness={0.01}
          side={THREE.FrontSide}
        />
      </mesh>

      {/* Recessed Architectural Warm 3200K Ceiling Linear Diffusers */}
      {[-2.35, 0, 2.35].map((zPos, idx) => (
        <mesh
          key={idx}
          rotation={[Math.PI / 2, 0, 0]}
          position={[0, ROOM.height - 0.008, zPos]}
        >
          <planeGeometry args={[6.4, 0.65]} />
          <meshStandardMaterial
            color="#fff8ec"
            emissive="#FFEAD0"
            emissiveIntensity={1.25}
            toneMapped={false}
            side={THREE.FrontSide}
          />
        </mesh>
      ))}

      {/* Moody Warm Architectural Travertine Plaster Outer Walls (#CFC7BA–#DDD6C9) */}
      <mesh position={[0, ROOM.height / 2, -ROOM.halfD - 0.08]} receiveShadow>
        <boxGeometry args={[ROOM.width + 0.4, ROOM.height, 0.16]} />
        <meshStandardMaterial map={plasterTex} roughness={0.88} metalness={0.02} />
      </mesh>
      <mesh position={[-ROOM.halfW - 0.08, ROOM.height / 2, 0]} receiveShadow>
        <boxGeometry args={[0.16, ROOM.height, ROOM.depth + 0.4]} />
        <meshStandardMaterial map={plasterTex} roughness={0.88} metalness={0.02} />
      </mesh>
      <mesh position={[ROOM.halfW + 0.08, ROOM.height / 2, 0]} receiveShadow>
        <boxGeometry args={[0.16, ROOM.height, ROOM.depth + 0.4]} />
        <meshStandardMaterial map={plasterTex} roughness={0.88} metalness={0.02} />
      </mesh>
      {/* Architectural Exterior Apothecary Entrance Portal, Pivoted Doors & Vestibule */}
      <ExteriorEntrancePortal
        plasterTex={plasterTex}
        walnutTex={walnutTex}
        walnutRough={walnutRough}
        stoneRoughness={stoneRoughness}
      />

      {/* ===== SIGNATURE BACK WALL: FLOOR-TO-CEILING SMOKED WALNUT PRESCRIPTION DRAWERS ===== */}
      <PrescriptionDrawerBank
        position={[-2.78, 0, -ROOM.halfD + 0.02]}
        width={2.88}
        columns={[
          { label: 'A–D', code: '01' },
          { label: 'E–L', code: '02' },
        ]}
      />
      <PrescriptionDrawerBank
        position={[2.78, 0, -ROOM.halfD + 0.02]}
        width={2.88}
        columns={[
          { label: 'M–R', code: '03' },
          { label: 'S–Z', code: '04' },
        ]}
      />

      {/* Warm Travertine Side Wall Sections with Smoked Walnut & Brass Baseboard */}
      <TravertineWallSection
        position={[-ROOM.halfW + 0.01, 0, -2.61]}
        rotationY={Math.PI / 2}
        length={3.18}
      />
      <TravertineWallSection
        position={[-ROOM.halfW + 0.01, 0, 2.96]}
        rotationY={Math.PI / 2}
        length={2.48}
      />
      <TravertineWallSection
        position={[ROOM.halfW - 0.01, 0, -2.61]}
        rotationY={-Math.PI / 2}
        length={3.18}
      />
      <TravertineWallSection
        position={[ROOM.halfW - 0.01, 0, 2.96]}
        rotationY={-Math.PI / 2}
        length={2.48}
      />

      {/* ===== CENTER BACK WALL SIGNAGE: WALNUT-FRAMED + DISPENSARY 01 WITH WARM BACKLIT HALO ===== */}
      <group position={[0, 3.13, -ROOM.halfD + 0.07]}>
        <mesh position={[0, 0, -0.014]}>
          <boxGeometry args={[2.58, 0.45, 0.012]} />
          <meshStandardMaterial
            color="#fff4e0"
            emissive="#FFE0B2"
            emissiveIntensity={1.6}
            toneMapped={false}
          />
        </mesh>
        <RoundedBox args={[2.54, 0.42, 0.032]} radius={0.008} smoothness={3} castShadow>
          <meshStandardMaterial map={walnutTex} roughness={0.52} metalness={0.05} />
        </RoundedBox>
        <mesh position={[0, 0, 0.018]}>
          <planeGeometry args={[2.46, 0.37]} />
          <meshStandardMaterial map={mainSignTex} roughness={0.44} metalness={0.04} />
        </mesh>
      </group>

      {/* ===== THREE RECESSED WALNUT & LIMESTONE DISPLAY VITRINES ===== */}
      <PharmacyShelfBay
        bayId="relief"
        active={activeZone === 'relief'}
        onSelect={() => onSelectZone('relief')}
        isDragClick={isDragClick}
      />
      <PharmacyShelfBay
        bayId="daily"
        active={activeZone === 'daily'}
        onSelect={() => onSelectZone('daily')}
        isDragClick={isDragClick}
      />
      <PharmacyShelfBay
        bayId="firstaid"
        active={activeZone === 'firstaid'}
        onSelect={() => onSelectZone('firstaid')}
        isDragClick={isDragClick}
      />
    </group>
  );
};
