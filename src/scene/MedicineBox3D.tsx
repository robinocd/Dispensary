import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { FlyingItem, Medicine } from '../types';
import { getMedicineFrontTexture, getMedicineSideTexture } from '../textures/canvasTextures';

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

/**
 * Interactive Beveled 3D Medicine Box:
 * Uses RoundedBox for realistic chamfered cardstock edges catching specular highlights,
 * paired with razor-sharp high-DPI CanvasTexture Swiss packaging panels flush on front, back & sides.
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
  const [hovered, setHovered] = useState(false);
  const mountedAtRef = useRef<number | null>(null);

  const frontTex = useMemo(() => getMedicineFrontTexture(medicine), [medicine]);
  const sideTex = useMemo(() => getMedicineSideTexture(medicine), [medicine]);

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
    } else {
      const liftY = hovered ? 0.026 : 0;
      const forwardPull = hovered ? 0.045 : 0;
      const pullX = Math.sin(rotationY) * forwardPull;
      const pullZ = Math.cos(rotationY) * forwardPull;

      groupRef.current.position.x = THREE.MathUtils.damp(
        groupRef.current.position.x,
        position[0] + pullX,
        12,
        dt
      );
      groupRef.current.position.y = THREE.MathUtils.damp(
        groupRef.current.position.y,
        position[1] + liftY,
        12,
        dt
      );
      groupRef.current.position.z = THREE.MathUtils.damp(
        groupRef.current.position.z,
        position[2] + pullZ,
        12,
        dt
      );
      groupRef.current.rotation.y = THREE.MathUtils.damp(
        groupRef.current.rotation.y,
        rotationY + (hovered ? 0.12 : 0),
        10,
        dt
      );
    }
  });

  const [w, h, d] = medicine.dimensions;
  const inset = 0.007;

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
      {/* Beveled cardstock carton body (catches subtle specular rim highlights) */}
      <RoundedBox args={[w, h, d]} radius={0.006} smoothness={3} castShadow receiveShadow>
        <meshStandardMaterial color={medicine.palette.base} roughness={0.58} metalness={0.04} />
      </RoundedBox>

      {/* Flush High-DPI Swiss Typography Front & Back Panels */}
      <mesh position={[0, 0, d / 2 + 0.0006]}>
        <planeGeometry args={[w - inset, h - inset]} />
        <meshStandardMaterial map={frontTex} roughness={0.52} metalness={0.04} />
      </mesh>
      <mesh position={[0, 0, -d / 2 - 0.0006]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[w - inset, h - inset]} />
        <meshStandardMaterial map={frontTex} roughness={0.52} metalness={0.04} />
      </mesh>

      {/* Flush Side Spine Panels */}
      <mesh position={[w / 2 + 0.0006, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[d - inset, h - inset]} />
        <meshStandardMaterial map={sideTex} roughness={0.54} metalness={0.04} />
      </mesh>
      <mesh position={[-w / 2 - 0.0006, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[d - inset, h - inset]} />
        <meshStandardMaterial map={sideTex} roughness={0.54} metalness={0.04} />
      </mesh>

      {/* Subtle brushed brass underline on hover */}
      {hovered && (
        <mesh position={[0, -h / 2 + 0.004, 0]}>
          <boxGeometry args={[w + 0.014, 0.006, d + 0.014]} />
          <meshStandardMaterial color="#BFA065" roughness={0.25} metalness={0.85} />
        </mesh>
      )}

      {showLabels && hovered && (
        <Html
          position={[0, h / 2 + 0.09, 0]}
          center
          distanceFactor={variant === 'tray' ? 3.2 : 3.6}
          style={{ pointerEvents: 'none' }}
        >
          <div className="whitespace-nowrap rounded-full border border-white/15 bg-[#0F1110]/90 px-3.5 py-1.5 text-[11px] font-medium text-white backdrop-blur-xl shadow-2xl flex items-center gap-2">
            <span>{medicine.name}</span>
            <span className="text-white/30">·</span>
            <span className="font-mono text-[#E2C58E] tabular-nums">
              ${medicine.price.toFixed(2)}
            </span>
            <span className="text-white/30">·</span>
            <span className="text-white/70">
              {variant === 'tray' ? 'Click to Pack' : 'Click to Inspect'}
            </span>
          </div>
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
