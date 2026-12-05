import React, { useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { MEDICINES } from '../data/medicines';
import { BAY_TRANSFORMS } from './layout';
import {
  getMedicineFrontTexture,
  getMedicineSideTexture,
  getPillBottleLabelTexture,
} from '../textures/canvasTextures';
import { ShelfBayId } from '../types';

/**
 * Photorealistic Physical Glass Apothecary Bottles:
 * True meshPhysicalMaterial (transmission: 0.72, roughness: 0.08, ior: 1.5, thickness: 0.4)
 * in rich amber glass (#8C4A1C) and deep apothecary emerald glass (#1A4A36)
 * with matte cream paper wrap labels and satin brushed antique brass caps (#BFA065).
 */
const ApothecaryBottle: React.FC<{
  position: [number, number, number];
  kind: 'emerald-glass' | 'amber-jar' | 'amber-syrup' | 'cream-hdpe';
  labelVariant: number;
}> = ({ position, kind, labelVariant }) => {
  const labelTex = useMemo(() => getPillBottleLabelTexture(labelVariant), [labelVariant]);

  if (kind === 'amber-syrup') {
    return (
      <group position={position}>
        <mesh position={[0, 0.078, 0]} castShadow>
          <cylinderGeometry args={[0.028, 0.03, 0.156, 26]} />
          <meshPhysicalMaterial
            color="#8C4A1C"
            roughness={0.08}
            metalness={0.02}
            transmission={0.72}
            ior={1.5}
            thickness={0.4}
          />
        </mesh>
        <mesh position={[0, 0.168, 0]} castShadow>
          <cylinderGeometry args={[0.014, 0.022, 0.026, 22]} />
          <meshPhysicalMaterial
            color="#8C4A1C"
            roughness={0.08}
            transmission={0.72}
            ior={1.5}
            thickness={0.35}
          />
        </mesh>
        <mesh position={[0, 0.19, 0]} castShadow>
          <cylinderGeometry args={[0.017, 0.017, 0.022, 22]} />
          <meshStandardMaterial color="#BFA065" roughness={0.25} metalness={0.85} />
        </mesh>
        <mesh position={[0, 0.078, 0]}>
          <cylinderGeometry args={[0.0306, 0.0306, 0.09, 26, 1, true]} />
          <meshStandardMaterial map={labelTex} roughness={0.78} side={THREE.DoubleSide} />
        </mesh>
      </group>
    );
  }

  if (kind === 'emerald-glass') {
    return (
      <group position={position}>
        <mesh position={[0, 0.068, 0]} castShadow>
          <cylinderGeometry args={[0.031, 0.031, 0.136, 26]} />
          <meshPhysicalMaterial
            color="#1A4A36"
            roughness={0.08}
            metalness={0.02}
            transmission={0.72}
            ior={1.5}
            thickness={0.4}
          />
        </mesh>
        <mesh position={[0, 0.144, 0]} castShadow>
          <cylinderGeometry args={[0.018, 0.028, 0.02, 22]} />
          <meshPhysicalMaterial
            color="#1A4A36"
            roughness={0.08}
            transmission={0.72}
            ior={1.5}
            thickness={0.35}
          />
        </mesh>
        <mesh position={[0, 0.164, 0]} castShadow>
          <cylinderGeometry args={[0.021, 0.021, 0.022, 22]} />
          <meshStandardMaterial color="#BFA065" roughness={0.25} metalness={0.85} />
        </mesh>
        <mesh position={[0, 0.068, 0]}>
          <cylinderGeometry args={[0.0318, 0.0318, 0.078, 26, 1, true]} />
          <meshStandardMaterial map={labelTex} roughness={0.78} side={THREE.DoubleSide} />
        </mesh>
      </group>
    );
  }

  if (kind === 'amber-jar') {
    return (
      <group position={position}>
        <mesh position={[0, 0.058, 0]} castShadow>
          <cylinderGeometry args={[0.033, 0.033, 0.116, 26]} />
          <meshPhysicalMaterial
            color="#8C4A1C"
            roughness={0.08}
            metalness={0.02}
            transmission={0.72}
            ior={1.5}
            thickness={0.4}
          />
        </mesh>
        <mesh position={[0, 0.125, 0]} castShadow>
          <cylinderGeometry args={[0.029, 0.029, 0.022, 24]} />
          <meshStandardMaterial color="#231B16" roughness={0.48} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.058, 0]}>
          <cylinderGeometry args={[0.0338, 0.0338, 0.07, 26, 1, true]} />
          <meshStandardMaterial map={labelTex} roughness={0.78} side={THREE.DoubleSide} />
        </mesh>
      </group>
    );
  }

  // Matte bone-ceramic apothecary jar with antique brass or dark espresso lid
  return (
    <group position={position}>
      <mesh position={[0, 0.06, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.03, 0.03, 0.12, 26]} />
        <meshStandardMaterial color="#EAE3D6" roughness={0.5} metalness={0.03} />
      </mesh>
      <mesh position={[0, 0.126, 0]} castShadow>
        <cylinderGeometry args={[0.022, 0.03, 0.016, 24]} />
        <meshStandardMaterial color="#EAE3D6" roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.144, 0]} castShadow>
        <cylinderGeometry args={[0.024, 0.024, 0.022, 24]} />
        <meshStandardMaterial
          color={labelVariant % 2 === 0 ? '#1A4A36' : '#BFA065'}
          roughness={labelVariant % 2 === 0 ? 0.55 : 0.25}
          metalness={labelVariant % 2 === 0 ? 0.08 : 0.85}
        />
      </mesh>
      <mesh position={[0, 0.06, 0]}>
        <cylinderGeometry args={[0.0308, 0.0308, 0.072, 26, 1, true]} />
        <meshStandardMaterial map={labelTex} roughness={0.78} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

export const ShelfStock: React.FC = () => {
  const duplicateRows = useMemo(() => {
    return MEDICINES.map((med) => {
      const bay = BAY_TRANSFORMS[med.bay];
      const frontTex = getMedicineFrontTexture(med);
      const sideTex = getMedicineSideTexture(med);

      const localY = (med.shelfRow === 0 ? 0.16 : -0.34) + med.dimensions[1] / 2 + 0.014;
      const spread = bay.width * 0.24;
      const localX = med.shelfSlot === 0 ? -spread : spread;

      return { med, bay, frontTex, sideTex, localX, localY };
    });
  }, []);

  const bays: ShelfBayId[] = ['relief', 'daily', 'firstaid'];

  return (
    <group>
      {/* 1. Beveled duplicate stock boxes neatly aligned behind each hero box */}
      {duplicateRows.map(({ med, bay, frontTex, localX, localY }) => {
        const cos = Math.cos(bay.rotationY);
        const sin = Math.sin(bay.rotationY);
        const backZ = -0.055;

        const wx = bay.position[0] + localX * cos + backZ * sin;
        const wy = bay.position[1] + localY;
        const wz = bay.position[2] - localX * sin + backZ * cos;
        const [w, h, d] = med.dimensions;

        return (
          <group key={`dup-${med.id}`} position={[wx, wy, wz]} rotation={[0, bay.rotationY, 0]}>
            <RoundedBox args={[w, h, d]} radius={0.006} smoothness={3} castShadow receiveShadow>
              <meshStandardMaterial color={med.palette.base} roughness={0.62} metalness={0.04} />
            </RoundedBox>
            <mesh position={[0, 0, d / 2 + 0.0006]}>
              <planeGeometry args={[w - 0.008, h - 0.008]} />
              <meshStandardMaterial map={frontTex} roughness={0.56} />
            </mesh>
          </group>
        );
      })}

      {/* 2. True Physical Amber & Emerald Glass Apothecary Bottles flanking hero boxes */}
      {bays.map((bayId, bIdx) => {
        const bay = BAY_TRANSFORMS[bayId];
        const halfW = bay.width / 2;
        const isWide = bay.width > 2.5;

        const clusters: {
          x: number;
          z: number;
          row: 0 | 1;
          kind: 'emerald-glass' | 'amber-jar' | 'amber-syrup' | 'cream-hdpe';
          v: number;
        }[] = [
          { x: -halfW + 0.14, z: 0.04, row: 0, kind: 'emerald-glass', v: bIdx * 3 + 0 },
          { x: -halfW + 0.24, z: -0.04, row: 0, kind: 'cream-hdpe', v: bIdx * 3 + 1 },
          ...(isWide ? [{ x: -halfW + 0.34, z: 0.03, row: 0 as const, kind: 'amber-jar' as const, v: bIdx * 3 + 2 }] : []),
          { x: -0.10, z: 0.04, row: 0, kind: 'amber-jar', v: bIdx * 3 + 2 },
          { x: 0.0, z: -0.04, row: 0, kind: 'emerald-glass', v: bIdx * 3 + 0 },
          { x: 0.10, z: 0.03, row: 0, kind: 'amber-syrup', v: bIdx * 3 + 3 },
          ...(isWide ? [{ x: halfW - 0.34, z: 0.03, row: 0 as const, kind: 'amber-syrup' as const, v: bIdx * 3 + 3 }] : []),
          { x: halfW - 0.14, z: 0.04, row: 0, kind: 'emerald-glass', v: bIdx * 3 + 1 },
          { x: halfW - 0.24, z: -0.04, row: 0, kind: 'amber-jar', v: bIdx * 3 + 0 },
          { x: -halfW + 0.15, z: 0.03, row: 1, kind: 'amber-syrup', v: bIdx * 3 + 1 },
          { x: -halfW + 0.25, z: -0.04, row: 1, kind: 'emerald-glass', v: bIdx * 3 + 2 },
          ...(isWide ? [{ x: -halfW + 0.35, z: 0.04, row: 1 as const, kind: 'cream-hdpe' as const, v: bIdx * 3 + 0 }] : []),
          { x: -0.10, z: 0.04, row: 1, kind: 'cream-hdpe', v: bIdx * 3 + 0 },
          { x: 0.0, z: -0.03, row: 1, kind: 'amber-syrup', v: bIdx * 3 + 2 },
          { x: 0.10, z: 0.04, row: 1, kind: 'emerald-glass', v: bIdx * 3 + 1 },
          ...(isWide ? [{ x: halfW - 0.35, z: 0.04, row: 1 as const, kind: 'amber-jar' as const, v: bIdx * 3 + 1 }] : []),
          { x: halfW - 0.15, z: 0.04, row: 1, kind: 'amber-jar', v: bIdx * 3 + 2 },
          { x: halfW - 0.25, z: -0.04, row: 1, kind: 'emerald-glass', v: bIdx * 3 + 3 },
        ];

        return (
          <group
            key={`stock-${bayId}`}
            position={bay.position}
            rotation={[0, bay.rotationY, 0]}
          >
            {clusters.map((item, idx) => {
              const shelfY = item.row === 0 ? 0.16 : -0.34;
              return (
                <ApothecaryBottle
                  key={idx}
                  position={[item.x, shelfY, item.z]}
                  kind={item.kind}
                  labelVariant={item.v}
                />
              );
            })}
          </group>
        );
      })}
    </group>
  );
};
