import React, { useMemo } from 'react';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { BAY_TRANSFORMS } from './layout';
import { getPillBottleLabelTexture } from '../textures/canvasTextures';

// Shared lightweight geometries for curated lower-ledge apothecary storage props
const TALL_JAR_GEO = new THREE.CylinderGeometry(0.052, 0.054, 0.165, 24);
const TALL_JAR_SHOULDER_GEO = new THREE.CylinderGeometry(0.036, 0.052, 0.022, 22);
const TALL_JAR_LID_GEO = new THREE.CylinderGeometry(0.04, 0.04, 0.026, 22);
const TALL_JAR_LABEL_GEO = new THREE.CylinderGeometry(0.0548, 0.0548, 0.082, 24, 1, true);

const MID_JAR_GEO = new THREE.CylinderGeometry(0.045, 0.047, 0.125, 22);
const MID_JAR_SHOULDER_GEO = new THREE.CylinderGeometry(0.032, 0.045, 0.018, 20);
const MID_JAR_LID_GEO = new THREE.CylinderGeometry(0.036, 0.036, 0.022, 20);
const MID_JAR_LABEL_GEO = new THREE.CylinderGeometry(0.0478, 0.0478, 0.064, 22, 1, true);

const ApothecaryStorageJar: React.FC<{
  position: [number, number, number];
  size: 'tall' | 'mid';
  tone: 'amber' | 'emerald' | 'frosted';
  labelVariant: number;
  rotationY?: number;
}> = ({ position, size, tone, labelVariant, rotationY = 0 }) => {
  const labelTex = useMemo(() => getPillBottleLabelTexture(labelVariant), [labelVariant]);
  const color =
    tone === 'amber' ? '#6D3411' : tone === 'emerald' ? '#173E2D' : '#EAE4D8';
  const isGlass = tone !== 'frosted';
  const isTall = size === 'tall';

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh
        geometry={isTall ? TALL_JAR_GEO : MID_JAR_GEO}
        position={[0, isTall ? 0.0825 : 0.0625, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color={color}
          roughness={isGlass ? 0.16 : 0.54}
          metalness={isGlass ? 0.14 : 0.03}
        />
      </mesh>
      <mesh
        geometry={isTall ? TALL_JAR_SHOULDER_GEO : MID_JAR_SHOULDER_GEO}
        position={[0, isTall ? 0.175 : 0.133, 0]}
        castShadow
      >
        <meshStandardMaterial
          color={color}
          roughness={isGlass ? 0.16 : 0.54}
          metalness={isGlass ? 0.14 : 0.03}
        />
      </mesh>
      <mesh
        geometry={isTall ? TALL_JAR_LID_GEO : MID_JAR_LID_GEO}
        position={[0, isTall ? 0.197 : 0.151, 0]}
        castShadow
      >
        <meshStandardMaterial color="#191817" roughness={0.44} metalness={0.28} />
      </mesh>
      <mesh
        geometry={isTall ? TALL_JAR_LABEL_GEO : MID_JAR_LABEL_GEO}
        position={[0, isTall ? 0.084 : 0.064, 0]}
      >
        <meshStandardMaterial map={labelTex} roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
};

/**
 * Curated Lower Dark-Walnut Bay Ledge Architectural Stock (Non-Interactive):
 * Dresses the left and right edges of each bay's lower dark-walnut sill while keeping the
 * center completely airy and leaving clean visual breathing room above the bottom HUD dock.
 */
export const ShelfStock: React.FC = () => {
  const reliefBay = BAY_TRANSFORMS.relief;
  const dailyBay = BAY_TRANSFORMS.daily;
  const firstAidBay = BAY_TRANSFORMS.firstaid;

  const ledgeY = -reliefBay.height / 2 + 0.002; // Flush on top of bottom dark-walnut sill (-0.74)

  return (
    <group>
      {/* ===== BAY 01 (RELIEF) LOWER WALNUT LEDGE ===== */}
      <group position={reliefBay.position} rotation={[0, reliefBay.rotationY, 0]}>
        {/* Left: Pair of tall & medium amber apothecary storage jars with matte-black lids */}
        <ApothecaryStorageJar
          position={[-reliefBay.width / 2 + 0.28, ledgeY, 0.01]}
          size="tall"
          tone="amber"
          labelVariant={1}
          rotationY={0.14}
        />
        <ApothecaryStorageJar
          position={[-reliefBay.width / 2 + 0.43, ledgeY, 0.04]}
          size="mid"
          tone="amber"
          labelVariant={0}
          rotationY={-0.18}
        />

        {/* Right: Neatly stacked kraft/ivory reserve stock cartons + antique brass measure cup */}
        <group position={[reliefBay.width / 2 - 0.34, ledgeY, 0.015]} rotation={[0, -0.06, 0]}>
          <RoundedBox
            args={[0.25, 0.062, 0.145]}
            radius={0.006}
            smoothness={3}
            position={[0, 0.031, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color="#DFD6C6" roughness={0.82} metalness={0.02} />
          </RoundedBox>
          <mesh position={[0, 0.031, 0.073]}>
            <planeGeometry args={[0.14, 0.022]} />
            <meshStandardMaterial color="#C85A3F" roughness={0.65} />
          </mesh>
          <RoundedBox
            args={[0.21, 0.052, 0.13]}
            radius={0.006}
            smoothness={3}
            position={[-0.012, 0.088, -0.004]}
            rotation={[0, 0.05, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color="#EFE9DC" roughness={0.84} metalness={0.02} />
          </RoundedBox>
          {/* Small brushed antique-brass apothecary measure cup beside stack */}
          <mesh position={[0.165, 0.032, 0.015]} castShadow>
            <cylinderGeometry args={[0.026, 0.022, 0.064, 20]} />
            <meshStandardMaterial color="#BFA065" roughness={0.28} metalness={0.84} />
          </mesh>
        </group>
      </group>

      {/* ===== BAY 02 (DAILY CARE) LOWER WALNUT LEDGE ===== */}
      <group position={dailyBay.position} rotation={[0, dailyBay.rotationY, 0]}>
        {/* Left: Emerald & amber botanical reserve jars */}
        <ApothecaryStorageJar
          position={[-dailyBay.width / 2 + 0.27, ledgeY, 0.01]}
          size="tall"
          tone="emerald"
          labelVariant={0}
          rotationY={0.12}
        />
        <ApothecaryStorageJar
          position={[-dailyBay.width / 2 + 0.41, ledgeY, 0.04]}
          size="mid"
          tone="amber"
          labelVariant={2}
          rotationY={-0.14}
        />

        {/* Right: Brushed-aluminum botanical supply tin + stacked ivory reserve carton */}
        <group position={[dailyBay.width / 2 - 0.33, ledgeY, 0.015]} rotation={[0, 0.05, 0]}>
          <RoundedBox
            args={[0.22, 0.058, 0.14]}
            radius={0.006}
            smoothness={3}
            position={[0, 0.029, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color="#EBE4D6" roughness={0.82} metalness={0.02} />
          </RoundedBox>
          <mesh position={[0, 0.029, 0.071]}>
            <planeGeometry args={[0.13, 0.02]} />
            <meshStandardMaterial color="#1E4335" roughness={0.65} />
          </mesh>
          <RoundedBox
            args={[0.14, 0.078, 0.105]}
            radius={0.008}
            smoothness={3}
            position={[0.015, 0.097, -0.005]}
            rotation={[0, -0.07, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color="#C8C9C6" roughness={0.3} metalness={0.82} />
          </RoundedBox>
        </group>
      </group>

      {/* ===== BAY 03 (FIRST AID) LOWER WALNUT LEDGE ===== */}
      <group position={firstAidBay.position} rotation={[0, firstAidBay.rotationY, 0]}>
        {/* Left: Brushed-aluminum apothecary first-aid supply case */}
        <group position={[-firstAidBay.width / 2 + 0.34, ledgeY, 0.015]} rotation={[0, 0.08, 0]}>
          <RoundedBox
            args={[0.23, 0.102, 0.142]}
            radius={0.01}
            smoothness={4}
            position={[0, 0.051, 0]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color="#CACBC8" roughness={0.3} metalness={0.82} />
          </RoundedBox>
          {/* Recessed dark slate clinical cross mark on supply box */}
          <mesh position={[0, 0.054, 0.072]}>
            <boxGeometry args={[0.012, 0.042, 0.003]} />
            <meshStandardMaterial color="#26486B" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.054, 0.072]}>
            <boxGeometry args={[0.042, 0.012, 0.003]} />
            <meshStandardMaterial color="#26486B" roughness={0.5} />
          </mesh>
          {/* Matte-black clasp latches */}
          {[-0.07, 0.07].map((lx, i) => (
            <mesh key={i} position={[lx, 0.084, 0.072]}>
              <boxGeometry args={[0.018, 0.016, 0.005]} />
              <meshStandardMaterial color="#1B1D1E" roughness={0.45} metalness={0.35} />
            </mesh>
          ))}
        </group>

        {/* Right: Pair of frosted-ivory & amber storage jars + reserve cotton box */}
        <ApothecaryStorageJar
          position={[firstAidBay.width / 2 - 0.42, ledgeY, 0.035]}
          size="mid"
          tone="frosted"
          labelVariant={3}
          rotationY={0.12}
        />
        <ApothecaryStorageJar
          position={[firstAidBay.width / 2 - 0.27, ledgeY, 0.01]}
          size="tall"
          tone="amber"
          labelVariant={3}
          rotationY={-0.16}
        />
      </group>
    </group>
  );
};
