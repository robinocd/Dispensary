import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import * as THREE from 'three';
import { FlyingItem, Medicine, PackagingSilhouette } from '../types';
import {
  getMedicineFrontTexture,
  getMedicineSideTexture,
  getPillBottleLabelTexture,
} from '../textures/canvasTextures';

interface MedicineBox3DProps {
  medicine: Medicine;
  position: [number, number, number];
  rotationY?: number;
  variant: 'shelf' | 'tray';
  appearDelay?: number;
  showLabels: boolean;
  onClick: (medicine: Medicine, worldPos: [number, number, number]) => void;
  isDragClick: () => boolean;
}

// ===== SHARED LIGHTWEIGHT GEOMETRIES FOR BOUTIQUE SILHOUETTES (ZERO PER-ITEM ALLOCATION) =====
const BOTTLE_BODY_GEO = new THREE.CylinderGeometry(0.029, 0.03, 0.112, 20);
const BOTTLE_SHOULDER_GEO = new THREE.CylinderGeometry(0.016, 0.029, 0.02, 20);
const BOTTLE_CAP_GEO = new THREE.CylinderGeometry(0.019, 0.019, 0.022, 20);
const BOTTLE_LABEL_GEO = new THREE.CylinderGeometry(0.0306, 0.0306, 0.068, 20, 1, true);

const SYRUP_BODY_GEO = new THREE.CylinderGeometry(0.028, 0.03, 0.156, 20);
const SYRUP_NECK_GEO = new THREE.CylinderGeometry(0.014, 0.025, 0.026, 18);
const SYRUP_CAP_GEO = new THREE.CylinderGeometry(0.0165, 0.0165, 0.022, 18);
const SYRUP_LABEL_GEO = new THREE.CylinderGeometry(0.0306, 0.0306, 0.092, 20, 1, true);

const DROPPER_BODY_GEO = new THREE.CylinderGeometry(0.024, 0.025, 0.096, 20);
const DROPPER_SHOULDER_GEO = new THREE.CylinderGeometry(0.012, 0.024, 0.018, 18);
const DROPPER_COLLAR_GEO = new THREE.CylinderGeometry(0.014, 0.014, 0.018, 18);
const DROPPER_BULB_GEO = new THREE.CapsuleGeometry(0.0085, 0.022, 6, 12);
const DROPPER_LABEL_GEO = new THREE.CylinderGeometry(0.0256, 0.0256, 0.056, 20, 1, true);

const SPRAY_BODY_GEO = new THREE.CylinderGeometry(0.022, 0.023, 0.128, 20);
const SPRAY_COLLAR_GEO = new THREE.CylinderGeometry(0.016, 0.02, 0.016, 18);
const SPRAY_NOZZLE_GEO = new THREE.CylinderGeometry(0.007, 0.013, 0.028, 16);
const SPRAY_LABEL_GEO = new THREE.CylinderGeometry(0.0236, 0.0236, 0.076, 20, 1, true);

const BALM_TIN_GEO = new THREE.CylinderGeometry(0.036, 0.036, 0.026, 24);
const BALM_LID_RIM_GEO = new THREE.CylinderGeometry(0.0368, 0.0368, 0.006, 24);

const TUBE_BODY_GEO = new THREE.CylinderGeometry(0.019, 0.013, 0.118, 18);
const TUBE_CRIMP_GEO = new THREE.BoxGeometry(0.036, 0.018, 0.005);
const TUBE_CAP_GEO = new THREE.CylinderGeometry(0.011, 0.013, 0.018, 16);

const GAUZE_ROLL_GEO = new THREE.CylinderGeometry(0.024, 0.024, 0.092, 20);
const GAUZE_BAND_GEO = new THREE.CylinderGeometry(0.0246, 0.0246, 0.026, 20, 1, true);

/**
 * Renders the authentic physical companion object (bottle, dropper, spray, balm tin,
 * lozenge tin, aluminum squeeze tube, or sterile gauze roll) resting cleanly on the shelf beside the carton.
 */
const CompanionSilhouette: React.FC<{
  silhouette: PackagingSilhouette;
  medicine: Medicine;
  shelfBottomY: number;
  offsetX: number;
  labelVariant: number;
}> = ({ silhouette, medicine, shelfBottomY, offsetX, labelVariant }) => {
  const labelTex = useMemo(() => getPillBottleLabelTexture(labelVariant), [labelVariant]);

  if (
    silhouette === 'carton-bottle-amber' ||
    silhouette === 'carton-bottle-emerald' ||
    silhouette === 'carton-bottle-cream'
  ) {
    const bodyColor =
      silhouette === 'carton-bottle-amber'
        ? '#733814'
        : silhouette === 'carton-bottle-emerald'
          ? '#174230'
          : '#EAE3D6';
    const isGlass = silhouette !== 'carton-bottle-cream';

    return (
      <group position={[offsetX, shelfBottomY, 0.012]} rotation={[0, -0.18, 0]}>
        <mesh geometry={BOTTLE_BODY_GEO} position={[0, 0.056, 0]} castShadow receiveShadow>
          <meshStandardMaterial
            color={bodyColor}
            roughness={isGlass ? 0.16 : 0.48}
            metalness={isGlass ? 0.14 : 0.04}
          />
        </mesh>
        <mesh geometry={BOTTLE_SHOULDER_GEO} position={[0, 0.122, 0]} castShadow>
          <meshStandardMaterial
            color={bodyColor}
            roughness={isGlass ? 0.16 : 0.48}
            metalness={isGlass ? 0.14 : 0.04}
          />
        </mesh>
        <mesh geometry={BOTTLE_CAP_GEO} position={[0, 0.142, 0]} castShadow>
          <meshStandardMaterial color="#BFA065" roughness={0.26} metalness={0.85} />
        </mesh>
        <mesh geometry={BOTTLE_LABEL_GEO} position={[0, 0.058, 0]}>
          <meshStandardMaterial map={labelTex} roughness={0.78} side={THREE.DoubleSide} />
        </mesh>
      </group>
    );
  }

  if (silhouette === 'bottle-syrup') {
    return (
      <group position={[offsetX, shelfBottomY, 0.01]} rotation={[0, -0.14, 0]}>
        <mesh geometry={SYRUP_BODY_GEO} position={[0, 0.078, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#6D3311" roughness={0.14} metalness={0.15} />
        </mesh>
        <mesh geometry={SYRUP_NECK_GEO} position={[0, 0.168, 0]} castShadow>
          <meshStandardMaterial color="#6D3311" roughness={0.14} metalness={0.15} />
        </mesh>
        <mesh geometry={SYRUP_CAP_GEO} position={[0, 0.19, 0]} castShadow>
          <meshStandardMaterial color="#BFA065" roughness={0.25} metalness={0.86} />
        </mesh>
        <mesh geometry={SYRUP_LABEL_GEO} position={[0, 0.08, 0]}>
          <meshStandardMaterial map={labelTex} roughness={0.78} side={THREE.DoubleSide} />
        </mesh>
      </group>
    );
  }

  if (silhouette === 'bottle-dropper') {
    return (
      <group position={[offsetX, shelfBottomY, 0.014]} rotation={[0, -0.12, 0]}>
        <mesh geometry={DROPPER_BODY_GEO} position={[0, 0.048, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#4A220A" roughness={0.14} metalness={0.16} />
        </mesh>
        <mesh geometry={DROPPER_SHOULDER_GEO} position={[0, 0.104, 0]} castShadow>
          <meshStandardMaterial color="#4A220A" roughness={0.14} metalness={0.16} />
        </mesh>
        <mesh geometry={DROPPER_COLLAR_GEO} position={[0, 0.121, 0]} castShadow>
          <meshStandardMaterial color="#181716" roughness={0.45} metalness={0.25} />
        </mesh>
        <mesh geometry={DROPPER_BULB_GEO} position={[0, 0.144, 0]} castShadow>
          <meshStandardMaterial color="#1E1D1C" roughness={0.78} metalness={0.05} />
        </mesh>
        <mesh geometry={DROPPER_LABEL_GEO} position={[0, 0.048, 0]}>
          <meshStandardMaterial map={labelTex} roughness={0.78} side={THREE.DoubleSide} />
        </mesh>
      </group>
    );
  }

  if (silhouette === 'bottle-spray') {
    const tint = medicine.id === 'antiseptic-mist' ? '#366E68' : '#2C5682';
    return (
      <group position={[offsetX, shelfBottomY, 0.012]} rotation={[0, -0.15, 0]}>
        <mesh geometry={SPRAY_BODY_GEO} position={[0, 0.064, 0]} castShadow receiveShadow>
          <meshStandardMaterial color={tint} roughness={0.26} metalness={0.18} />
        </mesh>
        <mesh geometry={SPRAY_COLLAR_GEO} position={[0, 0.136, 0]} castShadow>
          <meshStandardMaterial color="#D4D2CC" roughness={0.28} metalness={0.82} />
        </mesh>
        <mesh geometry={SPRAY_NOZZLE_GEO} position={[0, 0.156, 0]} castShadow>
          <meshStandardMaterial color="#F2EFE8" roughness={0.42} metalness={0.05} />
        </mesh>
        <mesh geometry={SPRAY_LABEL_GEO} position={[0, 0.066, 0]}>
          <meshStandardMaterial map={labelTex} roughness={0.78} side={THREE.DoubleSide} />
        </mesh>
      </group>
    );
  }

  if (silhouette === 'tin-balm') {
    return (
      <group position={[offsetX + 0.008, shelfBottomY, 0.016]}>
        {/* Stacked pair of matte charcoal-obsidian apothecary metal balm tins */}
        <mesh geometry={BALM_TIN_GEO} position={[0, 0.013, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#1C1B19" roughness={0.38} metalness={0.62} />
        </mesh>
        <mesh geometry={BALM_LID_RIM_GEO} position={[0, 0.025, 0]} castShadow>
          <meshStandardMaterial color="#BFA065" roughness={0.26} metalness={0.86} />
        </mesh>
        <mesh geometry={BALM_TIN_GEO} position={[0.004, 0.04, -0.003]} castShadow receiveShadow>
          <meshStandardMaterial color="#21201E" roughness={0.36} metalness={0.64} />
        </mesh>
        <mesh geometry={BALM_LID_RIM_GEO} position={[0.004, 0.052, -0.003]} castShadow>
          <meshStandardMaterial color="#BFA065" roughness={0.26} metalness={0.86} />
        </mesh>
      </group>
    );
  }

  if (silhouette === 'tin-lozenge') {
    return (
      <group position={[offsetX, shelfBottomY, 0.016]} rotation={[0, -0.18, 0]}>
        {/* Slim upright matte terracotta-crimson pastille tin */}
        <RoundedBox
          args={[0.066, 0.098, 0.022]}
          radius={0.005}
          smoothness={3}
          position={[0, 0.049, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#9E3B2E" roughness={0.34} metalness={0.48} />
        </RoundedBox>
        <mesh position={[0, 0.062, 0.0116]}>
          <planeGeometry args={[0.054, 0.026]} />
          <meshStandardMaterial color="#F5EFE4" roughness={0.72} />
        </mesh>
      </group>
    );
  }

  if (silhouette === 'tube-ointment') {
    return (
      <group position={[offsetX + 0.006, shelfBottomY, 0.014]} rotation={[0, -0.16, -0.06]}>
        {/* Standing sculpted brushed-aluminum apothecary squeeze tube */}
        <mesh geometry={TUBE_CAP_GEO} position={[0, 0.009, 0]} castShadow>
          <meshStandardMaterial color="#1A1B1C" roughness={0.48} metalness={0.22} />
        </mesh>
        <mesh geometry={TUBE_BODY_GEO} position={[0, 0.076, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#CFD2D6" roughness={0.28} metalness={0.82} />
        </mesh>
        {/* Clinical slate label wrap on tube */}
        <mesh position={[0, 0.078, 0]}>
          <cylinderGeometry args={[0.0172, 0.0154, 0.058, 18, 1, true]} />
          <meshStandardMaterial color="#284C72" roughness={0.45} metalness={0.18} side={THREE.DoubleSide} />
        </mesh>
        <mesh geometry={TUBE_CRIMP_GEO} position={[0, 0.14, 0]} castShadow>
          <meshStandardMaterial color="#C5C8CC" roughness={0.3} metalness={0.84} />
        </mesh>
      </group>
    );
  }

  if (silhouette === 'carton-wide') {
    return (
      <group position={[offsetX + 0.012, shelfBottomY, 0.012]} rotation={[0, -0.1, 0]}>
        {/* Standing rolled sterile woven-cotton gauze cylinder */}
        <mesh geometry={GAUZE_ROLL_GEO} position={[0, 0.046, 0]} castShadow receiveShadow>
          <meshStandardMaterial color="#F3EFE7" roughness={0.92} metalness={0.0} />
        </mesh>
        <mesh geometry={GAUZE_BAND_GEO} position={[0, 0.046, 0]}>
          <meshStandardMaterial color="#3B4954" roughness={0.68} side={THREE.DoubleSide} />
        </mesh>
      </group>
    );
  }

  return null;
};

/**
 * Interactive Boutique Retail Grouping (3D Medicine Carton + Depth Stock Facing + Companion Silhouette):
 * - On Shelf (`variant === 'shelf'`): displays cohesive boutique retail facing (front carton + depth
 *   stock carton + matched physical bottle/dropper/spray/tin/tube) where hovering or clicking ANY part
 *   triggers the Liquid-Glass Micro-Callout Tag and opens its dynamic Collector Specimen Card.
 * - On Tray (`variant === 'tray'`): displays a single crisp hero carton resting cleanly on the brass tray.
 */
export const MedicineBox3D: React.FC<MedicineBox3DProps> = ({
  medicine,
  position,
  rotationY = 0,
  variant,
  appearDelay = 0,
  showLabels,
  onClick,
  isDragClick,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const heroBoxRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);
  const mountedAtRef = useRef<number | null>(null);

  const frontTex = useMemo(() => getMedicineFrontTexture(medicine), [medicine]);
  const sideTex = useMemo(() => getMedicineSideTexture(medicine), [medicine]);

  // Deterministic subtle human hand-placed angle (±2–3.5°) per SKU
  const handAngle = useMemo(() => {
    const hash = medicine.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    return ((hash % 7) - 3) * 0.016;
  }, [medicine.id]);

  const labelVariant = useMemo(
    () => medicine.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % 4,
    [medicine.id]
  );

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.05);

    if (mountedAtRef.current === null) {
      mountedAtRef.current = state.clock.elapsedTime;
    }

    const elapsed = state.clock.elapsedTime - mountedAtRef.current - appearDelay;

    if (variant === 'tray') {
      if (elapsed < 0) {
        groupRef.current.scale.setScalar(0.001);
        groupRef.current.position.set(position[0], position[1] + 0.16, position[2] - 0.18);
        return;
      }
      const enterP = Math.min(1, elapsed / 0.42);
      const eased = 1 - Math.pow(1 - enterP, 3);
      const liftY = hovered ? 0.032 : 0;
      groupRef.current.scale.setScalar(0.75 + 0.25 * eased);
      groupRef.current.position.x = THREE.MathUtils.damp(groupRef.current.position.x, position[0], 11, dt);
      groupRef.current.position.y = THREE.MathUtils.damp(
        groupRef.current.position.y,
        position[1] + (1 - eased) * 0.14 + liftY,
        12,
        dt
      );
      groupRef.current.position.z = THREE.MathUtils.damp(
        groupRef.current.position.z,
        position[2] - (1 - eased) * 0.16,
        11,
        dt
      );
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        rotationY + (hovered ? 0.18 : 0),
        10,
        dt
      );
    } else if (heroBoxRef.current) {
      // Smoothly lift & pull forward the hero carton on hover while keeping backing stock & companion grounded
      const targetY = hovered ? 0.022 : 0;
      const targetZ = hovered ? 0.042 : 0;
      const targetRotY = handAngle + (hovered ? 0.1 : 0);

      heroBoxRef.current.position.y = THREE.MathUtils.damp(heroBoxRef.current.position.y, targetY, 12, dt);
      heroBoxRef.current.position.z = THREE.MathUtils.damp(heroBoxRef.current.position.z, targetZ, 12, dt);
      heroBoxRef.current.rotation.y = THREE.MathUtils.damp(heroBoxRef.current.rotation.y, targetRotY, 10, dt);
    }
  });

  const [w, h, d] = medicine.dimensions;
  const inset = 0.007;
  const isDoubleCarton = medicine.silhouette === 'carton-double';
  const heroOffsetX = variant === 'shelf' ? (isDoubleCarton ? -w * 0.34 : -0.044) : 0;
  const companionOffsetX = w * 0.5 + 0.012;

  const renderCartonMeshes = (dimW: number, dimH: number, dimD: number) => (
    <>
      <RoundedBox args={[dimW, dimH, dimD]} radius={0.006} smoothness={3} castShadow receiveShadow>
        <meshStandardMaterial color={medicine.palette.base} roughness={0.58} metalness={0.04} />
      </RoundedBox>
      <mesh position={[0, 0, dimD / 2 + 0.0006]}>
        <planeGeometry args={[dimW - inset, dimH - inset]} />
        <meshStandardMaterial map={frontTex} roughness={0.52} metalness={0.04} />
      </mesh>
      <mesh position={[0, 0, -dimD / 2 - 0.0006]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[dimW - inset, dimH - inset]} />
        <meshStandardMaterial map={frontTex} roughness={0.52} metalness={0.04} />
      </mesh>
      <mesh position={[dimW / 2 + 0.0006, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[dimD - inset, dimH - inset]} />
        <meshStandardMaterial map={sideTex} roughness={0.54} metalness={0.04} />
      </mesh>
      <mesh position={[-dimW / 2 - 0.0006, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[dimD - inset, dimH - inset]} />
        <meshStandardMaterial map={sideTex} roughness={0.54} metalness={0.04} />
      </mesh>
    </>
  );

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={[0, rotationY, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        if (!isDragClick()) return;
        e.stopPropagation();
        onClick(medicine, [position[0], position[1], position[2]]);
      }}
    >
      {/* Front Hero Carton */}
      <group ref={heroBoxRef} position={[heroOffsetX, 0, 0]} rotation={[0, variant === 'shelf' ? handAngle : 0, 0]}>
        {renderCartonMeshes(w, h, d)}
        {hovered && (
          <mesh position={[0, -h / 2 + 0.004, 0]}>
            <boxGeometry args={[w + 0.014, 0.005, d + 0.014]} />
            <meshStandardMaterial color="#BFA065" roughness={0.25} metalness={0.85} />
          </mesh>
        )}
      </group>

      {/* Boutique Retail Facing (Shelf Only): Depth Reserve Carton + Authentic Companion Silhouette */}
      {variant === 'shelf' && (
        <>
          {/* Depth stock carton directly behind hero box */}
          <group position={[heroOffsetX - 0.005, 0, -(d + 0.016)]} rotation={[0, -handAngle * 0.6, 0]}>
            {renderCartonMeshes(w, h, d)}
          </group>

          {isDoubleCarton ? (
            /* Side-by-side second & third faced cartons for tablets/strips/sachets */
            <>
              <group position={[heroOffsetX + w + 0.012, 0, -0.008]} rotation={[0, -0.055, 0]}>
                {renderCartonMeshes(w, h, d)}
              </group>
              <group position={[heroOffsetX + w + 0.008, 0, -(d + 0.024)]} rotation={[0, 0.03, 0]}>
                {renderCartonMeshes(w, h, d)}
              </group>
            </>
          ) : (
            /* Physical matched apothecary bottle / dropper / spray / balm tin / tube / gauze roll */
            <CompanionSilhouette
              silhouette={medicine.silhouette}
              medicine={medicine}
              shelfBottomY={-h / 2}
              offsetX={heroOffsetX + companionOffsetX}
              labelVariant={labelVariant}
            />
          )}
        </>
      )}

      {showLabels && hovered && (
        <Html
          position={[0, h / 2 + 0.088, 0]}
          center
          distanceFactor={variant === 'tray' ? 3.2 : 3.5}
          style={{ pointerEvents: 'none' }}
        >
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center"
          >
            {/* Architectural Liquid-Glass Micro-Callout Tag */}
            <div className="flex items-center gap-2.5 whitespace-nowrap rounded-[10px] border border-white/[0.16] bg-[#141210]/80 px-2.5 py-1.5 backdrop-blur-xl shadow-[0_12px_30px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.22)]">
              <span
                className="h-[14px] w-[2.5px] shrink-0 rounded-full"
                style={{ backgroundColor: medicine.cardTheme.bezel }}
                aria-hidden="true"
              />
              <span className="text-[11.5px] font-medium leading-none tracking-[-0.015em] text-[#F7F4EC]">
                {medicine.name}
              </span>
              <span aria-hidden="true" className="h-3 w-[1px] shrink-0 bg-white/15" />
              <span className="text-[11px] font-normal leading-none tabular-nums text-[#D5CFC4]">
                ${medicine.price.toFixed(2)}
              </span>
              <ArrowUpRight className="h-[11px] w-[11px] shrink-0 stroke-[1.7] text-white/45" />
            </div>

            {/* Delicate 12px Vertical Hairline Connector Stem + 3px Dot */}
            <span aria-hidden="true" className="h-[12px] w-[1px] bg-white/35" />
            <span aria-hidden="true" className="h-[3px] w-[3px] rounded-full bg-white/70" />
          </motion.div>
        </Html>
      )}
    </group>
  );
};

/**
 * Parabolic 3D flight arc animation when a beveled medicine box leaps into the pharmacy bag.
 */
export const FlyingMedicineBox3D: React.FC<{
  item: FlyingItem;
  onComplete: (uid: string) => void;
}> = ({ item, onComplete }) => {
  const groupRef = useRef<THREE.Group>(null);
  const completedRef = useRef(false);

  const frontTex = useMemo(() => getMedicineFrontTexture(item.medicine), [item.medicine]);
  const [w, h, d] = item.medicine.dimensions;

  useFrame(() => {
    if (!groupRef.current || completedRef.current) return;

    const elapsed = (performance.now() - item.startedAt) / 1000;
    const t = Math.min(1, elapsed / item.duration);
    const ease = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

    const sx = item.startPos[0];
    const sy = item.startPos[1];
    const sz = item.startPos[2];
    const ex = item.endPos[0];
    const ey = item.endPos[1];
    const ez = item.endPos[2];

    const arcPeak = 0.42;
    const x = THREE.MathUtils.lerp(sx, ex, ease);
    const z = THREE.MathUtils.lerp(sz, ez, ease);
    const y = THREE.MathUtils.lerp(sy, ey, ease) + Math.sin(ease * Math.PI) * arcPeak;

    groupRef.current.position.set(x, y, z);
    groupRef.current.rotation.set(ease * 0.45, ease * Math.PI * 1.2, ease * 0.25);

    const tuck = t > 0.78 ? 1 - ((t - 0.78) / 0.22) * 0.48 : 1;
    groupRef.current.scale.setScalar(tuck);

    if (t >= 1) {
      completedRef.current = true;
      onComplete(item.uid);
    }
  });

  return (
    <group ref={groupRef} position={item.startPos}>
      <RoundedBox args={[w, h, d]} radius={0.006} smoothness={3} castShadow>
        <meshStandardMaterial color={item.medicine.palette.base} roughness={0.58} />
      </RoundedBox>
      <mesh position={[0, 0, d / 2 + 0.0006]}>
        <planeGeometry args={[w - 0.007, h - 0.007]} />
        <meshStandardMaterial map={frontTex} roughness={0.52} />
      </mesh>
    </group>
  );
};
