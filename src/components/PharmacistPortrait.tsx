import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

const MODEL_URL = '/models/pharmacist.glb';
const DRACO_PATH = '/draco/';
const TARGET_HUMAN_HEIGHT = 1.72;

// Module-level cache so the studio portrait renders once and reuses a crisp retina PNG with 0 FPS cost
let cachedPortraitDataUrl: string | null = null;

interface CaptureSceneProps {
  onCaptured: (dataUrl: string) => void;
}

const PortraitSubject: React.FC<CaptureSceneProps> = ({ onCaptured }) => {
  const { scene } = useGLTF(MODEL_URL, DRACO_PATH);
  const { gl, scene: threeScene, camera } = useThree();

  const { clonedScene, normScale, normOffset } = useMemo(() => {
    const clone = scene.clone(true);

    clone.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        const tuneMaterial = (mat: THREE.Material): THREE.Material => {
          const clonedMat = mat.clone();
          if (
            clonedMat instanceof THREE.MeshStandardMaterial ||
            clonedMat instanceof THREE.MeshPhysicalMaterial
          ) {
            clonedMat.roughness = Math.max(clonedMat.roughness ?? 0.72, 0.72);
            clonedMat.metalness = Math.min(clonedMat.metalness ?? 0.0, 0.08);
            clonedMat.color.multiplyScalar(0.92);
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

    clone.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(clone);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const safeHeight = size.y > 0.001 ? size.y : 1.0;
    const scale = TARGET_HUMAN_HEIGHT / safeHeight;

    const offset: [number, number, number] = [
      -center.x * scale,
      -box.min.y * scale,
      -center.z * scale,
    ];

    return { clonedScene: clone, normScale: scale, normOffset: offset };
  }, [scene]);

  useEffect(() => {
    // Aim portrait lens directly at head & shoulders, render two crisp frames, then snapshot once
    camera.position.set(0.04, 1.5, 1.24);
    camera.lookAt(0, 1.46, 0);
    camera.updateProjectionMatrix();

    let raf1 = 0;
    let raf2 = 0;
    raf1 = window.requestAnimationFrame(() => {
      gl.render(threeScene, camera);
      raf2 = window.requestAnimationFrame(() => {
        gl.render(threeScene, camera);
        try {
          const url = gl.domElement.toDataURL('image/png');
          if (url && url.length > 200) {
            cachedPortraitDataUrl = url;
            onCaptured(url);
          }
        } catch {
          // Keep live on-demand canvas fallback if toDataURL is restricted
        }
      });
    });

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [camera, gl, threeScene, onCaptured]);

  return (
    <group rotation={[0, -0.08, 0]}>
      <primitive object={clonedScene} scale={normScale} position={normOffset} />
    </group>
  );
};

interface PharmacistPortraitProps {
  compact: boolean;
}

/**
 * Studio-lit chest-up portrait of our actual /models/pharmacist.glb character.
 * Captures a single retina frame on-demand and caches it as an image so there is ZERO ongoing FPS cost.
 */
export const PharmacistPortrait: React.FC<PharmacistPortraitProps> = ({ compact }) => {
  const [dataUrl, setDataUrl] = useState<string | null>(cachedPortraitDataUrl);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#10100F]">
      {dataUrl ? (
        <img
          src={dataUrl}
          alt="Dispensary 01 Pharmacist"
          draggable={false}
          className={`h-full w-full select-none object-cover transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            compact ? 'object-[50%_20%] scale-[1.04] opacity-75' : 'object-[50%_18%] scale-100 opacity-100'
          }`}
        />
      ) : (
        <div className="h-full w-full">
          <Canvas
            frameloop="demand"
            dpr={[1, 2]}
            camera={{ position: [0.04, 1.5, 1.24], fov: 28, near: 0.1, far: 10 }}
            gl={{
              antialias: true,
              preserveDrawingBuffer: true,
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.04,
            }}
          >
            <color attach="background" args={['#10100F']} />
            {/* Warm gallery key light + sculpted dark-studio rim separation */}
            <hemisphereLight args={['#ECE8DF', '#1A1613', 0.65]} />
            <directionalLight position={[1.5, 2.3, 2.2]} intensity={2.55} color="#FFF0DA" />
            <directionalLight position={[-1.8, 1.9, -1.5]} intensity={1.35} color="#FFE4BE" />
            <pointLight position={[-0.9, 1.55, 1.1]} intensity={0.45} color="#DCE4EC" distance={4} />

            <Suspense fallback={null}>
              <PortraitSubject onCaptured={setDataUrl} />
            </Suspense>
          </Canvas>
        </div>
      )}

      {/* Subtle top shade so borderless Chat / Info tabs always stay effortless to read */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#10100F]/70 via-[#10100F]/25 to-transparent"
      />

      {/* Seamless lower vertical fade dissolving shoulders directly into #10100F matte obsidian */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#10100F] via-[#10100F]/85 to-transparent transition-all duration-500 ${
          compact ? 'h-20' : 'h-28'
        }`}
      />
    </div>
  );
};
