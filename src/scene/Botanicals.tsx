import React, { useMemo } from 'react';
import * as THREE from 'three';

/**
 * Minimalist Kinfolk / Aesop Architectural Stoneware Floor Vessel
 * with slender organic curved dried architectural reed branches (zero blocky polygon leaves).
 */
export const ArchitecturalFloorVessel: React.FC<{
  position: [number, number, number];
  scale?: number;
}> = ({ position, scale = 1 }) => {
  const vesselGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.145, 0.0),
      new THREE.Vector2(0.195, 0.14),
      new THREE.Vector2(0.215, 0.32),
      new THREE.Vector2(0.185, 0.48),
      new THREE.Vector2(0.105, 0.62),
      new THREE.Vector2(0.115, 0.66),
      new THREE.Vector2(0.095, 0.66),
      new THREE.Vector2(0.088, 0.56),
    ];
    const geo = new THREE.LatheGeometry(pts, 40);
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Graceful curved organic sculptural dried branches via CatmullRomCurve3 + TubeGeometry
  const branches = useMemo(() => {
    const curves = [
      [
        new THREE.Vector3(0, 0.52, 0),
        new THREE.Vector3(-0.04, 0.88, 0.03),
        new THREE.Vector3(-0.14, 1.24, 0.08),
        new THREE.Vector3(-0.22, 1.52, 0.05),
      ],
      [
        new THREE.Vector3(0, 0.52, 0),
        new THREE.Vector3(0.05, 0.92, -0.04),
        new THREE.Vector3(0.16, 1.32, -0.06),
        new THREE.Vector3(0.24, 1.62, 0.02),
      ],
      [
        new THREE.Vector3(0, 0.52, 0),
        new THREE.Vector3(0.02, 0.86, 0.05),
        new THREE.Vector3(-0.05, 1.18, 0.11),
        new THREE.Vector3(0.04, 1.44, 0.14),
      ],
      [
        new THREE.Vector3(-0.07, 0.98, 0.04),
        new THREE.Vector3(-0.16, 1.12, -0.02),
        new THREE.Vector3(-0.26, 1.25, -0.05),
      ],
      [
        new THREE.Vector3(0.09, 1.06, -0.05),
        new THREE.Vector3(0.2, 1.18, 0.04),
        new THREE.Vector3(0.28, 1.28, 0.08),
      ],
    ];
    return curves.map((pts, idx) => {
      const curve = new THREE.CatmullRomCurve3(pts);
      return new THREE.TubeGeometry(curve, 24, idx < 3 ? 0.0085 : 0.0055, 8, false);
    });
  }, []);

  return (
    <group position={position} scale={scale}>
      {/* Honed architectural dark-travertine stoneware vessel */}
      <mesh geometry={vesselGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#8E8477" roughness={0.78} metalness={0.05} />
      </mesh>
      {/* Subtle brushed antique brass neck collar */}
      <mesh position={[0, 0.625, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.108, 0.004, 12, 36]} />
        <meshStandardMaterial color="#BFA065" roughness={0.26} metalness={0.85} />
      </mesh>
      {/* Sculptural dried architectural branches */}
      {branches.map((geo, idx) => (
        <mesh key={idx} geometry={geo} castShadow>
          <meshStandardMaterial color="#4B3B2E" roughness={0.82} metalness={0.04} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Minimalist Honed Limestone Countertop Bud Vase with sculptural slender dried reed stems.
 */
export const CounterStoneVessel: React.FC<{
  position: [number, number, number];
}> = ({ position }) => {
  const vaseGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.036, 0.0),
      new THREE.Vector2(0.054, 0.052),
      new THREE.Vector2(0.048, 0.112),
      new THREE.Vector2(0.025, 0.162),
      new THREE.Vector2(0.029, 0.18),
      new THREE.Vector2(0.021, 0.18),
    ];
    const geo = new THREE.LatheGeometry(pts, 32);
    geo.computeVertexNormals();
    return geo;
  }, []);

  const reeds = useMemo(() => {
    const paths = [
      [
        new THREE.Vector3(0, 0.14, 0),
        new THREE.Vector3(-0.02, 0.25, 0.01),
        new THREE.Vector3(-0.055, 0.36, 0.02),
      ],
      [
        new THREE.Vector3(0, 0.14, 0),
        new THREE.Vector3(0.018, 0.27, -0.012),
        new THREE.Vector3(0.048, 0.39, -0.018),
      ],
      [
        new THREE.Vector3(0, 0.14, 0),
        new THREE.Vector3(0.005, 0.24, 0.015),
        new THREE.Vector3(-0.012, 0.33, 0.035),
      ],
    ];
    return paths.map((pts) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, 0.0024, 8, false));
  }, []);

  return (
    <group position={position}>
      <mesh geometry={vaseGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#CFC6B8" roughness={0.68} metalness={0.04} />
      </mesh>
      <mesh position={[0, 0.16, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.0265, 0.0022, 10, 28]} />
        <meshStandardMaterial color="#BFA065" roughness={0.26} metalness={0.85} />
      </mesh>
      {reeds.map((geo, i) => (
        <mesh key={i} geometry={geo} castShadow>
          <meshStandardMaterial color="#584637" roughness={0.82} />
        </mesh>
      ))}
    </group>
  );
};
