import React, { Suspense, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

const IMAC_MODEL_URL = '/models/imac_2021.glb';
// Authentic 24-inch iMac desktop height (~47.5cm total height, ~56.8cm wide)
const TARGET_IMAC_HEIGHT = 0.475;

interface IMacModelProps {
  position: [number, number, number];
  /** Y rotation in radians; -Math.PI/2 points native +X rear shell straight toward customer (+Z) */
  rotationY?: number;
}

const IMacMesh: React.FC<IMacModelProps> = ({
  position,
  rotationY = Math.PI / 2 - 0.24,
}) => {
  const { scene } = useGLTF(IMAC_MODEL_URL);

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
            // Keep metallic aluminum & anodized rear shell crisp while blending naturally under Bloom
            clonedMat.envMapIntensity = 0.68;
            if (clonedMat.roughness < 0.14 && clonedMat.name !== 'Glass' && clonedMat.name !== 'Screen') {
              clonedMat.roughness = 0.18;
            }
            if (clonedMat.emissiveIntensity) {
              clonedMat.emissiveIntensity = Math.min(clonedMat.emissiveIntensity, 0.35);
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

    clone.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const safeHeight = size.y > 0.001 ? size.y : 1.0;
    const scale = TARGET_IMAC_HEIGHT / safeHeight;

    // Ground the bottom of the aluminum stand flush on the limestone countertop (y = 0)
    const offset: [number, number, number] = [
      -center.x * scale,
      -box.min.y * scale,
      -center.z * scale,
    ];

    return { clonedScene: clone, normScale: scale, normOffset: offset };
  }, [scene]);

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <primitive object={clonedScene} scale={normScale} position={normOffset} />
      {/* Subtle soft bounce light emitted from the pharmacist-facing (+X local) display */}
      <pointLight
        position={[0.22, 0.3, 0]}
        color="#DDEEF4"
        intensity={0.1}
        distance={0.95}
        decay={2}
      />
    </group>
  );
};

export const IMacModel: React.FC<IMacModelProps> = (props) => {
  return (
    <Suspense fallback={null}>
      <IMacMesh {...props} />
    </Suspense>
  );
};

useGLTF.preload(IMAC_MODEL_URL);
