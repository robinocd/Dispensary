import React, { useMemo } from 'react';
import * as THREE from 'three';

/**
 * Minimalist Kinfolk / Aesop Architectural Stoneware Floor Vessel
 * with slender organic curved architectural reed branches.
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
      <mesh geometry={vesselGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#8E8477" roughness={0.78} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.625, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.108, 0.004, 12, 36]} />
        <meshStandardMaterial color="#BFA065" roughness={0.26} metalness={0.85} />
      </mesh>
      {branches.map((geo, idx) => (
        <mesh key={idx} geometry={geo} castShadow>
          <meshStandardMaterial color="#4B3B2E" roughness={0.82} metalness={0.04} />
        </mesh>
      ))}
    </group>
  );
};

/**
 * Builds a smooth doubly-curved organic eucalyptus leaf BufferGeometry
 * (tapered base, rounded tip, gentle natural arch & subtle central crease).
 */
function createEucalyptusLeafGeometry(): THREE.BufferGeometry {
  const segU = 6;
  const segV = 8;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const length = 0.046;
  const maxHalfWidth = 0.0175;

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 (base) -> 1 (tip)
    // Organic elliptical eucalyptus silhouette
    const widthProfile = Math.sin(Math.pow(v, 0.72) * Math.PI);
    const halfW = maxHalfWidth * widthProfile;
    const z = v * length;
    // Graceful downward droop toward leaf tip
    const archY = Math.sin(v * Math.PI * 0.85) * 0.0055 - v * v * 0.0065;

    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU; // 0 -> 1 across width
      const s = (u - 0.5) * 2; // -1 -> 1
      const x = s * halfW;
      // Subtle upward V-cup across leaf midrib
      const cupY = Math.abs(s) * 0.0024 * widthProfile;
      positions.push(x, archY + cupY, z);
      uvs.push(u, v);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a delicate sculpted curved anemone/botanical flower petal BufferGeometry
 * (narrow tapered claw, wide rounded silky tip, gentle bowl cup + subtle outward curl).
 */
function createFlowerPetalGeometry(): THREE.BufferGeometry {
  const segU = 8;
  const segV = 10;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const length = 0.036;
  const maxHalfWidth = 0.017;

  for (let iv = 0; iv <= segV; iv++) {
    const v = iv / segV; // 0 (center base) -> 1 (outer petal rim)
    // Broad rounded anemone petal profile
    const widthProfile = Math.pow(Math.sin(v * Math.PI), 0.78) * (0.38 + 0.68 * Math.sin(v * Math.PI * 0.65));
    const halfW = maxHalfWidth * widthProfile;
    const z = v * length;
    // Cupped bowl rising upward, then gently relaxing outward at the tip
    const bowlY = Math.sin(v * Math.PI * 0.72) * 0.0135 - Math.pow(v, 3) * 0.0038;

    for (let iu = 0; iu <= segU; iu++) {
      const u = iu / segU;
      const s = (u - 0.5) * 2;
      const x = s * halfW;
      // Soft transverse spoon-cup curvature
      const spoonY = (s * s) * 0.0048 * widthProfile;
      positions.push(x, bowlY + spoonY, z);
      uvs.push(u, v);
    }
  }

  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = a + (segU + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

interface LeafPlacement {
  pos: [number, number, number];
  rot: [number, number, number];
  scale: number;
  shade: string;
}

interface BloomSpec {
  stemPts: [number, number, number][];
  headRot: [number, number, number];
  scale: number;
  petalCount: number;
}

const LEAF_SHADES = ['#355E42', '#436F50', '#2E523A', '#527E5D'];

/**
 * Minimalist Honed Stoneware Countertop Vase with Fresh Living Eucalyptus
 * Foliage & Sculpted White/Cream Botanical Blooms.
 */
export const CounterStoneVessel: React.FC<{
  position: [number, number, number];
  scale?: number;
}> = ({ position, scale = 1 }) => {
  const vaseGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.038, 0.0),
      new THREE.Vector2(0.058, 0.056),
      new THREE.Vector2(0.052, 0.118),
      new THREE.Vector2(0.029, 0.164),
      new THREE.Vector2(0.034, 0.184),
      new THREE.Vector2(0.026, 0.184),
      new THREE.Vector2(0.023, 0.152),
    ];
    const geo = new THREE.LatheGeometry(pts, 36);
    geo.computeVertexNormals();
    return geo;
  }, []);

  const leafGeo = useMemo(() => createEucalyptusLeafGeometry(), []);
  const petalGeo = useMemo(() => createFlowerPetalGeometry(), []);

  // Layered living eucalyptus greenery stems & paired sculpted leaves
  const { foliageStemGeos, leaves } = useMemo(() => {
    const stemPaths: [number, number, number][][] = [
      [
        [0, 0.145, 0],
        [-0.026, 0.24, 0.018],
        [-0.072, 0.335, 0.036],
        [-0.108, 0.395, 0.044],
      ],
      [
        [0, 0.145, 0],
        [0.024, 0.25, -0.015],
        [0.068, 0.35, -0.028],
        [0.104, 0.415, -0.024],
      ],
      [
        [0, 0.145, 0],
        [-0.014, 0.23, -0.028],
        [-0.048, 0.315, -0.064],
        [-0.074, 0.37, -0.088],
      ],
      [
        [0, 0.145, 0],
        [0.026, 0.22, 0.028],
        [0.064, 0.29, 0.062],
        [0.095, 0.34, 0.082],
      ],
      [
        [0, 0.145, 0],
        [-0.008, 0.26, 0.006],
        [-0.018, 0.355, -0.012],
        [-0.024, 0.43, -0.025],
      ],
      [
        [0, 0.145, 0],
        [-0.032, 0.205, 0.032],
        [-0.078, 0.252, 0.066],
      ],
    ];

    const stemGeos: THREE.TubeGeometry[] = [];
    const placements: LeafPlacement[] = [];

    stemPaths.forEach((rawPts, sIdx) => {
      const curve = new THREE.CatmullRomCurve3(rawPts.map((p) => new THREE.Vector3(...p)));
      stemGeos.push(new THREE.TubeGeometry(curve, 18, 0.0024, 8, false));

      const fractions = sIdx === 5 ? [0.42, 0.68, 0.92] : [0.32, 0.5, 0.68, 0.84, 0.96];
      fractions.forEach((t, fIdx) => {
        const pt = curve.getPoint(t);
        const tangent = curve.getTangent(t);
        const baseYaw = Math.atan2(tangent.x, tangent.z);

        // Opposite paired eucalyptus leaves along each stem
        [-1, 1].forEach((side) => {
          const twist = ((sIdx * 3 + fIdx) % 3) * 0.42;
          const yaw = baseYaw + side * 1.12 + twist;
          const pitch = -0.32 - (1 - t) * 0.28;
          const roll = side * 0.26;
          const scale = (1.12 - t * 0.36) * (fIdx === fractions.length - 1 ? 0.78 : 1.0);

          placements.push({
            pos: [pt.x, pt.y, pt.z],
            rot: [pitch, yaw, roll],
            scale,
            shade: LEAF_SHADES[(sIdx + fIdx + (side > 0 ? 1 : 0)) % LEAF_SHADES.length],
          });
        });
      });
    });

    return { foliageStemGeos: stemGeos, leaves: placements };
  }, []);

  // 5 Crisp Fresh Living White/Cream Blooms oriented gracefully toward the room & counter
  const blooms = useMemo(() => {
    const specs: BloomSpec[] = [
      // Center-tall hero white bloom facing forward-right gently
      {
        stemPts: [
          [0, 0.145, 0],
          [0.004, 0.25, 0.014],
          [0.012, 0.355, 0.032],
        ],
        headRot: [0.58, 0.24, 0.05],
        scale: 1.08,
        petalCount: 6,
      },
      // Left-mid living bloom arching gently outward
      {
        stemPts: [
          [0, 0.145, 0],
          [-0.024, 0.23, 0.022],
          [-0.062, 0.302, 0.052],
        ],
        headRot: [0.76, -0.45, -0.12],
        scale: 0.98,
        petalCount: 6,
      },
      // Right-mid living bloom balancing toward counter
      {
        stemPts: [
          [0, 0.145, 0],
          [0.026, 0.225, 0.026],
          [0.064, 0.292, 0.058],
        ],
        headRot: [0.82, 0.56, 0.08],
        scale: 0.96,
        petalCount: 6,
      },
      // Upper-left airy bloom peeking through eucalyptus
      {
        stemPts: [
          [0, 0.145, 0],
          [-0.018, 0.265, -0.008],
          [-0.044, 0.376, -0.016],
        ],
        headRot: [0.52, -0.18, -0.08],
        scale: 0.92,
        petalCount: 6,
      },
      // Lower-front intimate bloom resting just above the vase rim
      {
        stemPts: [
          [0, 0.145, 0],
          [-0.005, 0.205, 0.034],
          [-0.012, 0.248, 0.072],
        ],
        headRot: [0.95, 0.08, 0.02],
        scale: 0.88,
        petalCount: 6,
      },
    ];

    return specs.map((spec) => {
      const curve = new THREE.CatmullRomCurve3(spec.stemPts.map((p) => new THREE.Vector3(...p)));
      const tip = curve.getPoint(1);
      return {
        ...spec,
        stemGeo: new THREE.TubeGeometry(curve, 16, 0.0026, 8, false),
        tip: [tip.x, tip.y, tip.z] as [number, number, number],
      };
    });
  }, []);

  return (
    <group position={position} scale={scale}>
      {/* Warm cream honed stoneware vase */}
      <mesh geometry={vaseGeo} castShadow receiveShadow>
        <meshStandardMaterial color="#DFD8CC" roughness={0.66} metalness={0.04} />
      </mesh>
      {/* Brushed antique brass neck ring */}
      <mesh position={[0, 0.164, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.0305, 0.0022, 10, 32]} />
        <meshStandardMaterial color="#BFA065" roughness={0.26} metalness={0.85} />
      </mesh>

      {/* Layered living eucalyptus stems */}
      {foliageStemGeos.map((geo, idx) => (
        <mesh key={`euc-stem-${idx}`} geometry={geo} castShadow>
          <meshStandardMaterial color="#2E5038" roughness={0.68} metalness={0.02} />
        </mesh>
      ))}

      {/* Sculpted curved eucalyptus leaves */}
      {leaves.map((leaf, idx) => (
        <mesh
          key={`euc-leaf-${idx}`}
          geometry={leafGeo}
          position={leaf.pos}
          rotation={leaf.rot}
          scale={leaf.scale}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={leaf.shade}
            roughness={0.54}
            metalness={0.02}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}

      {/* 5 Fresh Living White/Cream Anemone Blooms with Warm Yellow-Ochre Centers */}
      {blooms.map((bloom, bIdx) => (
        <group key={`bloom-${bIdx}`}>
          <mesh geometry={bloom.stemGeo} castShadow>
            <meshStandardMaterial color="#365D41" roughness={0.64} metalness={0.02} />
          </mesh>

          <group position={bloom.tip} rotation={bloom.headRot} scale={bloom.scale}>
            {/* Subtle green calyx base beneath petals */}
            <mesh position={[0, -0.004, 0]}>
              <coneGeometry args={[0.009, 0.011, 10]} />
              <meshStandardMaterial color="#3A6345" roughness={0.65} />
            </mesh>

            {/* 6 overlapping sculpted curved ivory-white petals */}
            {Array.from({ length: bloom.petalCount }).map((_, pIdx) => {
              const angle = (pIdx / bloom.petalCount) * Math.PI * 2 + (bIdx * 0.35);
              const isInner = pIdx % 2 === 1;
              return (
                <mesh
                  key={pIdx}
                  geometry={petalGeo}
                  position={[0, isInner ? 0.0018 : 0.0, 0]}
                  rotation={[isInner ? -0.06 : 0.05, angle, 0]}
                  castShadow
                  receiveShadow
                >
                  <meshStandardMaterial
                    color={isInner ? '#FDFBF6' : '#F6F2E9'}
                    emissive="#FFFDF7"
                    emissiveIntensity={0.05}
                    roughness={0.42}
                    metalness={0.01}
                    side={THREE.DoubleSide}
                  />
                </mesh>
              );
            })}

            {/* Tactile warm yellow-ochre pollen center */}
            <mesh position={[0, 0.0055, 0]} castShadow>
              <sphereGeometry args={[0.0076, 16, 12]} />
              <meshStandardMaterial color="#DDA53C" roughness={0.72} metalness={0.02} />
            </mesh>
            {/* Delicate dark olive-charcoal stamen ring framing the golden center */}
            <mesh position={[0, 0.0042, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.0086, 0.0014, 8, 18]} />
              <meshStandardMaterial color="#393524" roughness={0.82} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
};
