import React, { Suspense, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { OperatorPhase } from '../types';
import { PROPS } from './layout';

const MODEL_URL = '/models/pharmacist.glb';
const DRACO_PATH = '/draco/';
const TARGET_HUMAN_HEIGHT = 1.72;

interface PharmacistCharacterProps {
  phase: OperatorPhase;
}

const PharmacistModel: React.FC<PharmacistCharacterProps> = ({ phase }) => {
  const { scene } = useGLTF(MODEL_URL, DRACO_PATH);

  const rootRef = useRef<THREE.Group>(null);
  const breathRef = useRef<THREE.Group>(null);

  // Clone scene, tune PBR materials for Aesop lighting (prevent Bloom blowout on white lab coat),
  // enable shadows on all meshes, and compute exact Box3 height/grounding normalization.
  const { clonedScene, normScale, normOffset } = useMemo(() => {
    const clone = scene.clone(true);

    clone.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;

        const tuneMaterial = (mat: THREE.Material): THREE.Material => {
          const clonedMat = mat.clone();
          if (
            clonedMat instanceof THREE.MeshStandardMaterial ||
            clonedMat instanceof THREE.MeshPhysicalMaterial
          ) {
            clonedMat.roughness = Math.max(clonedMat.roughness ?? 0.72, 0.72);
            clonedMat.metalness = Math.min(clonedMat.metalness ?? 0.0, 0.1);
            clonedMat.envMapIntensity = 0.52;
            // Gently temper pure-white albedo so lab coat blends into warm limestone & never triggers Bloom
            clonedMat.color.multiplyScalar(0.9);
            if (clonedMat.emissiveIntensity) {
              clonedMat.emissiveIntensity = 0;
            }
            clonedMat.needsUpdate = true;
          }
          return clonedMat;
        };

        if (Array.isArray(obj.material)) {
          obj.material = obj.material.map(tuneMaterial);
        } else if (obj.material) {
          obj.material = tuneMaterial(obj.material);
        }
      }
    });

    // Compute world-space bounding box after updating matrices
    clone.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const safeHeight = size.y > 0.001 ? size.y : 1.0;
    const scale = TARGET_HUMAN_HEIGHT / safeHeight;

    // Ground feet cleanly on y = 0 and center horizontally on X & Z
    const offset: [number, number, number] = [
      -center.x * scale,
      -box.min.y * scale,
      -center.z * scale,
    ];

    return { clonedScene: clone, normScale: scale, normOffset: offset };
  }, [scene]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    // Subtle, natural idle breathing & gentle organic posture sway
    if (breathRef.current) {
      const breath = Math.sin(t * 1.45) * 0.0045;
      const swayZ = Math.sin(t * 0.65) * 0.008;
      breathRef.current.scale.set(1 + breath * 0.25, 1 + breath, 1 + breath * 0.25);
      breathRef.current.rotation.z = THREE.MathUtils.damp(
        breathRef.current.rotation.z,
        swayZ,
        4.0,
        dt
      );
    }

    if (rootRef.current) {
      let targetRotY = 0;
      let targetRotX = 0;
      let targetZ = PROPS.operator[2];

      if (phase === 'fetching') {
        // Smooth gentle turn toward the back prescription drawers
        targetRotY = Math.PI * 0.82;
        targetRotX = -0.02;
        targetZ = PROPS.operator[2] - 0.34;
      } else if (phase === 'listening') {
        targetRotY = 0.08;
        targetRotX = 0.03;
        targetZ = PROPS.operator[2] + 0.05;
      } else if (phase === 'presenting') {
        targetRotY = -0.05;
        targetRotX = 0.04;
        targetZ = PROPS.operator[2] + 0.07;
      } else {
        targetRotY = Math.sin(t * 0.38) * 0.035;
      }

      rootRef.current.rotation.y = THREE.MathUtils.damp(rootRef.current.rotation.y, targetRotY, 3.0, dt);
      rootRef.current.rotation.x = THREE.MathUtils.damp(rootRef.current.rotation.x, targetRotX, 3.5, dt);
      rootRef.current.position.z = THREE.MathUtils.damp(rootRef.current.position.z, targetZ, 2.8, dt);
    }
  });

  return (
    <group ref={rootRef} position={[PROPS.operator[0], PROPS.operator[1], PROPS.operator[2]]}>
      <group ref={breathRef}>
        <primitive
          object={clonedScene}
          scale={normScale}
          position={normOffset}
        />
      </group>
    </group>
  );
};

/**
 * Modular 3D Pharmacist Character loading /models/pharmacist.glb with Suspense fallback.
 */
export const PharmacistCharacter: React.FC<PharmacistCharacterProps> = ({ phase }) => {
  return (
    <Suspense fallback={null}>
      <PharmacistModel phase={phase} />
    </Suspense>
  );
};

useGLTF.preload(MODEL_URL, DRACO_PATH);
