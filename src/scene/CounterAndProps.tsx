import React, { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import {
  getNotePadTexture,
  getOakRoughnessTexture,
  getOakWoodTexture,
  getPaperBagTexture,
  getPosScreenTexture,
  getStoneRoughnessTexture,
  getTerrazzoTexture,
  getThermalPaperStripTexture,
} from '../textures/canvasTextures';
import { PrinterStatus } from '../types';
import { CounterStoneVessel } from './Botanicals';
import { COUNTER, PROPS } from './layout';

interface CounterAndPropsProps {
  hasNote: boolean;
  readyToRing: boolean;
  bellRingSignal: number;
  bagBounceSignal: number;
  bagItemCount: number;
  printerStatus: PrinterStatus;
  showLabels: boolean;
  onOpenNoteModal: () => void;
  onRingBell: () => void;
  onOpenCheckout: () => void;
  isDragClick: () => boolean;
}

/**
 * Generates a thin, gracefully forward-curled thermal receipt paper mesh
 * anchored at y=0 (inside the printer slot) and extending upward to y=1.
 */
function createCurledReceiptStripGeometry(): THREE.BufferGeometry {
  const segX = 4;
  const segY = 20;
  const width = 0.082;
  const height = 0.22;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY; // 0 (bottom inside slot) -> 1 (top curled tip)
    // Gentle forward curl toward the customer as the thermal strip rises
    const curlAngle = Math.pow(v, 1.85) * 0.72;
    const y = v * height * Math.cos(curlAngle * 0.45);
    const z = Math.pow(v, 2.2) * 0.052;

    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const x = (u - 0.5) * width;
      positions.push(x, y, z);
      // Map UV so header prints at top (v=1) and barcode follows downward
      uvs.push(u, v);
    }
  }

  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * (segX + 1) + ix;
      const b = a + 1;
      const c = a + (segX + 1);
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export const CounterAndProps: React.FC<CounterAndPropsProps> = ({
  hasNote,
  readyToRing,
  bellRingSignal,
  bagBounceSignal,
  bagItemCount,
  printerStatus,
  showLabels,
  onOpenNoteModal,
  onRingBell,
  onOpenCheckout,
  isDragClick,
}) => {
  const travertineTex = useMemo(() => getTerrazzoTexture(false, 2, 1), []);
  const stoneRoughness = useMemo(() => getStoneRoughnessTexture(), []);
  const walnutTex = useMemo(() => getOakWoodTexture(3, 1), []);
  const walnutRough = useMemo(() => getOakRoughnessTexture(3, 1), []);
  const posTex = useMemo(() => getPosScreenTexture(), []);
  const bagTex = useMemo(() => getPaperBagTexture(), []);
  const noteBlankTex = useMemo(() => getNotePadTexture(false), []);
  const noteWrittenTex = useMemo(() => getNotePadTexture(true), []);
  const thermalStripTex = useMemo(() => getThermalPaperStripTexture(), []);
  const thermalStripGeo = useMemo(() => createCurledReceiptStripGeometry(), []);

  const [hoveredProp, setHoveredProp] = useState<'notepad' | 'bell' | 'bag' | null>(null);

  const noteGroupRef = useRef<THREE.Group>(null);
  const bellPlungerRef = useRef<THREE.Mesh>(null);
  const bellDomeRef = useRef<THREE.Mesh>(null);
  const bagGroupRef = useRef<THREE.Group>(null);
  const receiptPaperRef = useRef<THREE.Mesh>(null);
  const printerLedMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const printProgressRef = useRef(0);
  const tearAnimRef = useRef(0);
  const prevPrinterStatusRef = useRef<PrinterStatus>(printerStatus);

  const lastBellSignalRef = useRef(bellRingSignal);
  const bellAnimRef = useRef(0);

  const lastBagSignalRef = useRef(bagBounceSignal);
  const bagAnimRef = useRef(0);

  // 24-inch iMac tapered brushed-aluminum L-stand neck with true extruded cable pass-through hole
  const imacStandNeckGeo = useMemo(() => {
    const shape = new THREE.Shape();
    const wBottom = 0.048; // ~9.6cm wide at foot
    const wTop = 0.038; // tapered cleanly toward hinge
    const h = 0.252; // taller desktop stand for authentic 24-inch iMac proportions

    shape.moveTo(-wBottom, 0);
    shape.lineTo(wBottom, 0);
    shape.lineTo(wTop, h);
    shape.lineTo(-wTop, h);
    shape.closePath();

    // Precision circular cable pass-through hole
    const hole = new THREE.Path();
    hole.absarc(0, 0.088, 0.0135, 0, Math.PI * 2, false);
    shape.holes.push(hole);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.0065,
      bevelEnabled: true,
      bevelThickness: 0.0016,
      bevelSize: 0.0016,
      bevelSegments: 3,
      curveSegments: 24,
    });
    geo.translate(0, 0, -0.00325);
    geo.computeVertexNormals();
    return geo;
  }, []);

  // Neat matte power cable routing from rear power port through the stand hole to countertop
  const imacPowerCableGeo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.194, -0.012),
      new THREE.Vector3(0, 0.142, -0.028),
      new THREE.Vector3(0, 0.086, -0.056),
      new THREE.Vector3(0, 0.028, -0.084),
      new THREE.Vector3(0, 0.005, -0.118),
    ]);
    return new THREE.TubeGeometry(curve, 24, 0.0026, 10, false);
  }, []);

  // Repeating beveled smoked-walnut vertical fluting ribs
  const frontBattens = useMemo(() => {
    const count = 40;
    const span = COUNTER.width - 0.14;
    const step = span / count;
    return Array.from({ length: count }, (_, i) => -span / 2 + step * (i + 0.5));
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (bellRingSignal !== lastBellSignalRef.current) {
      lastBellSignalRef.current = bellRingSignal;
      bellAnimRef.current = 1.0;
    }

    if (bellAnimRef.current > 0) {
      bellAnimRef.current = Math.max(0, bellAnimRef.current - dt * 3.2);
    }

    if (bellPlungerRef.current) {
      const press = Math.sin(bellAnimRef.current * Math.PI) * 0.016;
      bellPlungerRef.current.position.y = 0.088 - press;
    }
    if (bellDomeRef.current) {
      const wobble = bellAnimRef.current > 0 ? Math.sin(t * 65) * 0.014 * bellAnimRef.current : 0;
      bellDomeRef.current.rotation.z = wobble;
    }

    if (bagBounceSignal !== lastBagSignalRef.current) {
      lastBagSignalRef.current = bagBounceSignal;
      bagAnimRef.current = 1.0;
    }

    if (bagAnimRef.current > 0) {
      bagAnimRef.current = Math.max(0, bagAnimRef.current - dt * 2.4);
    }

    if (bagGroupRef.current) {
      const p = bagAnimRef.current;
      const bounce = Math.sin(p * Math.PI * 2.5) * p * 0.085;
      const hoverScale = hoveredProp === 'bag' ? 1.03 : 1.0;
      bagGroupRef.current.scale.set(
        hoverScale * (1 + bounce * 0.6),
        hoverScale * (1 - bounce * 0.8),
        hoverScale * (1 + bounce * 0.6)
      );
      bagGroupRef.current.position.y = PROPS.paperBag[1] + Math.max(0, -bounce * 0.16);
    }

    if (noteGroupRef.current) {
      const targetY = PROPS.notePad[1] + (hoveredProp === 'notepad' ? 0.012 : 0);
      noteGroupRef.current.position.y = THREE.MathUtils.damp(
        noteGroupRef.current.position.y,
        targetY,
        10,
        dt
      );
    }

    // Live 3D thermal receipt printing & tear-off animation
    if (printerStatus !== prevPrinterStatusRef.current) {
      if (printerStatus === 'printing') {
        printProgressRef.current = 0;
        tearAnimRef.current = 0;
      } else if (printerStatus === 'idle' && prevPrinterStatusRef.current !== 'idle') {
        tearAnimRef.current = 1.0;
      }
      prevPrinterStatusRef.current = printerStatus;
    }

    if (receiptPaperRef.current) {
      if (printerStatus === 'printing') {
        printProgressRef.current = Math.min(1, printProgressRef.current + dt / 1.52);
        const p = printProgressRef.current;
        // Subtle mechanical stepped thermal-feed ripple
        const stepped = Math.min(1, p + Math.sin(p * Math.PI * 16) * 0.012 * (1 - p * 0.5));
        receiptPaperRef.current.visible = true;
        receiptPaperRef.current.scale.set(1, Math.max(0.05, stepped), 1);
        receiptPaperRef.current.position.set(0, 0.114, -0.016);
        receiptPaperRef.current.rotation.set(0.04, 0, 0);
      } else if (printerStatus === 'printed') {
        printProgressRef.current = THREE.MathUtils.damp(printProgressRef.current, 1, 10, dt);
        receiptPaperRef.current.visible = true;
        receiptPaperRef.current.scale.set(1, printProgressRef.current, 1);
        receiptPaperRef.current.position.set(0, 0.114, -0.016);
        // Very subtle air flutter on the freshly printed receipt tip
        receiptPaperRef.current.rotation.set(0.04 + Math.sin(t * 2.1) * 0.012, 0, 0);
      } else if (tearAnimRef.current > 0) {
        tearAnimRef.current = Math.max(0, tearAnimRef.current - dt * 3.8);
        const k = 1 - tearAnimRef.current;
        receiptPaperRef.current.visible = tearAnimRef.current > 0.04;
        receiptPaperRef.current.position.set(k * 0.03, 0.114 + k * 0.085, -0.016 + k * 0.04);
        receiptPaperRef.current.rotation.set(0.04 + k * 0.55, 0, -k * 0.25);
        receiptPaperRef.current.scale.set(1, Math.max(0.02, 1 - k * 0.75), 1);
      } else {
        // Tiny resting white paper stub peeking cleanly inside the slot
        receiptPaperRef.current.visible = true;
        receiptPaperRef.current.scale.set(1, 0.09, 1);
        receiptPaperRef.current.position.set(0, 0.114, -0.016);
        receiptPaperRef.current.rotation.set(0.02, 0, 0);
      }
    }

    if (printerLedMatRef.current) {
      if (printerStatus === 'printing') {
        const pulse = 1.1 + Math.sin(t * 22) * 0.85;
        printerLedMatRef.current.color.set('#F5B041');
        printerLedMatRef.current.emissive.set('#F59E0B');
        printerLedMatRef.current.emissiveIntensity = pulse;
      } else {
        printerLedMatRef.current.color.set('#58D68D');
        printerLedMatRef.current.emissive.set('#4ADE80');
        printerLedMatRef.current.emissiveIntensity = 1.25;
      }
    }
  });

  return (
    <group>
      {/* ===== AESOP FLAGSHIP SMOKED WALNUT & HONED LIMESTONE RECEPTION COUNTER ===== */}
      <group position={[COUNTER.x, 0, COUNTER.z]}>
        {/* Recessed dark espresso toe-kick plinth */}
        <mesh position={[0, 0.07, 0]} castShadow receiveShadow>
          <boxGeometry args={[COUNTER.width - 0.2, 0.14, COUNTER.depth - 0.18]} />
          <meshStandardMaterial color="#221912" roughness={0.75} metalness={0.08} />
        </mesh>
        {/* Antique brass floor reveal strip */}
        <mesh position={[0, 0.014, COUNTER.depth / 2 - 0.086]}>
          <boxGeometry args={[COUNTER.width - 0.2, 0.018, 0.006]} />
          <meshStandardMaterial color="#BFA065" roughness={0.26} metalness={0.85} />
        </mesh>

        {/* Solid Deep Smoked Walnut Core Body */}
        <mesh position={[0, 0.545, 0]} castShadow receiveShadow>
          <boxGeometry args={[COUNTER.width - 0.08, 0.81, COUNTER.depth - 0.08]} />
          <meshStandardMaterial
            map={walnutTex}
            roughnessMap={walnutRough}
            color="#B8A99A"
            roughness={0.58}
            metalness={0.05}
          />
        </mesh>

        {/* Beveled Vertical Fluted Smoked Walnut Front Ribs (catches soft architectural specular) */}
        {frontBattens.map((bx, i) => (
          <RoundedBox
            key={i}
            args={[0.046, 0.805, 0.028]}
            radius={0.008}
            smoothness={3}
            position={[bx, 0.545, COUNTER.depth / 2 - 0.028]}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              map={walnutTex}
              roughnessMap={walnutRough}
              color={i % 2 === 0 ? '#CEBFB0' : '#BDAEA0'}
              roughness={0.54}
              metalness={0.05}
            />
          </RoundedBox>
        ))}

        {/* Deep Shadow Reveal Groove under Floating Limestone Slab */}
        <mesh position={[0, 0.968, 0]}>
          <boxGeometry args={[COUNTER.width - 0.12, 0.032, COUNTER.depth - 0.12]} />
          <meshStandardMaterial color="#1D1510" roughness={0.88} />
        </mesh>

        {/* Warm 3000K Recessed Architectural Cove Light tucked under the Floating Stone Overhang */}
        <mesh position={[0, 0.968, COUNTER.depth / 2 - 0.048]}>
          <boxGeometry args={[COUNTER.width - 0.16, 0.012, 0.014]} />
          <meshStandardMaterial
            color="#fff4e0"
            emissive="#FFE0B2"
            emissiveIntensity={2.0}
            toneMapped={false}
          />
        </mesh>
        {/* Subtle warm grazing light from under-counter cove onto the fluted walnut ribs */}
        <pointLight
          position={[0, 0.82, COUNTER.depth / 2 + 0.52]}
          color="#FFE0B2"
          intensity={0.28}
          distance={2.8}
          decay={2}
        />

        {/* Beveled Honed Warm Limestone / Travertine Countertop Slab (RoundedBox radius=0.015) */}
        <RoundedBox
          args={[COUNTER.width, 0.062, COUNTER.depth]}
          radius={0.015}
          smoothness={4}
          position={[0, COUNTER.height - 0.031, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            map={travertineTex}
            color="#E2DACD"
            roughness={0.42}
            roughnessMap={stoneRoughness}
            metalness={0.05}
          />
        </RoundedBox>

        {/* Subtle Satin Antique Brass Counter Edge Accent */}
        <mesh position={[0, COUNTER.height - 0.056, COUNTER.depth / 2 - 0.008]}>
          <boxGeometry args={[COUNTER.width - 0.04, 0.006, 0.004]} />
          <meshStandardMaterial color="#BFA065" roughness={0.25} metalness={0.85} />
        </mesh>
      </group>

      {/* ===== COMPACT TABLETOP STONE VASE WITH FRESH LIVING EUCALYPTUS & WHITE BLOOMS (~68% of iMac height) ===== */}
      <CounterStoneVessel position={[-1.44, COUNTER.height, 0.04]} scale={0.73} />

      {/* ===== FRAMELESS CLEAR-GLASS COUNTER DIVIDER ON POS SIDE ===== */}
      <group position={PROPS.sneezeGuard}>
        {[-0.28, 0.28].map((xOff, i) => (
          <RoundedBox
            key={i}
            args={[0.046, 0.034, 0.036]}
            radius={0.005}
            smoothness={3}
            position={[xOff, 0.017, 0]}
            castShadow
          >
            <meshStandardMaterial color="#BFA065" roughness={0.25} metalness={0.85} />
          </RoundedBox>
        ))}
        <mesh position={[0, 0.295, 0]}>
          <boxGeometry args={[0.7, 0.55, 0.009]} />
          <meshPhysicalMaterial
            color="#f5f8f6"
            roughness={0.05}
            metalness={0.02}
            transmission={0.9}
            transparent
            opacity={0.24}
            ior={1.5}
            thickness={0.012}
          />
        </mesh>
      </group>

      {/* ===== 1. 24-INCH IMAC BRUSHED ALUMINUM POS DISPLAY (FACING PHARMACIST; SLEEK REAR FACING CUSTOMER) ===== */}
      <group position={PROPS.posTerminal} rotation={[0, Math.PI - 0.26, 0]}>
        {/* Tapered satin brushed aluminum foot plate */}
        <RoundedBox
          args={[0.198, 0.0075, 0.152]}
          radius={0.0028}
          smoothness={3}
          position={[0, 0.0038, -0.022]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#CECDC8" roughness={0.26} metalness={0.88} />
        </RoundedBox>
        {/* Subtle dark rubber anti-slip base pad */}
        <mesh position={[0, 0.0008, -0.022]}>
          <boxGeometry args={[0.184, 0.0014, 0.138]} />
          <meshStandardMaterial color="#1B1D1C" roughness={0.9} metalness={0.05} />
        </mesh>

        {/* Clean tapered L-shaped brushed aluminum stand neck with real cable pass-through hole */}
        <mesh
          geometry={imacStandNeckGeo}
          position={[0, 0.0055, -0.082]}
          rotation={[0.25, 0, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#CFCFC9" roughness={0.27} metalness={0.88} />
        </mesh>

        {/* Precision anodized hinge arm bridging stand neck to rear chassis */}
        <RoundedBox
          args={[0.064, 0.018, 0.036]}
          radius={0.0035}
          smoothness={3}
          position={[0, 0.252, -0.018]}
          castShadow
        >
          <meshStandardMaterial color="#B8B8B2" roughness={0.28} metalness={0.86} />
        </RoundedBox>

        {/* Neat matte dark braided power cable routed cleanly through stand cutout */}
        <mesh geometry={imacPowerCableGeo} castShadow>
          <meshStandardMaterial color="#252726" roughness={0.78} metalness={0.08} />
        </mesh>

        {/* 24-inch ultra-thin all-in-one aluminum display chassis (55cm x 34.5cm real desktop scale) */}
        <group position={[0, 0.304, 0.006]} rotation={[-0.1, 0, 0]}>
          {/* Satin brushed anodized aluminum rear shell with chamfered edges */}
          <RoundedBox
            args={[0.55, 0.345, 0.0145]}
            radius={0.0046}
            smoothness={4}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial color="#D5D4CE" roughness={0.27} metalness={0.86} />
          </RoundedBox>

          {/* Subtle recessed brushed rear hinge seam detail */}
          <mesh position={[0, -0.052, -0.0075]}>
            <boxGeometry args={[0.072, 0.02, 0.0012]} />
            <meshStandardMaterial color="#9E9E98" roughness={0.34} metalness={0.82} />
          </mesh>

          {/* Tiny matte charcoal power port recess on lower rear center */}
          <mesh position={[0, -0.112, -0.0076]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.0076, 0.0076, 0.0018, 20]} />
            <meshStandardMaterial color="#1E2021" roughness={0.55} metalness={0.35} />
          </mesh>
          <mesh position={[0, -0.112, -0.0086]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.0042, 0.0042, 0.0032, 16]} />
            <meshStandardMaterial color="#2B2D2E" roughness={0.62} metalness={0.2} />
          </mesh>

          {/* Pharmacist-facing (+Z) glass bezel & glowing POS screen (invisible from customer side) */}
          <mesh position={[0, 0, 0.0076]}>
            <planeGeometry args={[0.54, 0.335]} />
            <meshStandardMaterial color="#111312" roughness={0.14} metalness={0.28} />
          </mesh>
          <mesh position={[0, 0.006, 0.0081]}>
            <planeGeometry args={[0.51, 0.296]} />
            <meshStandardMaterial
              map={posTex}
              emissive="#ffffff"
              emissiveMap={posTex}
              emissiveIntensity={0.52}
              roughness={0.18}
            />
          </mesh>
          {/* Very subtle screen-glow bounce cast toward the pharmacist */}
          <pointLight
            position={[0, 0.0, 0.18]}
            color="#D8EFE4"
            intensity={0.12}
            distance={1.05}
            decay={2}
          />
        </group>
      </group>

      {/* Compact Matte-Black Handheld Barcode Scanner on Dock */}
      <group position={PROPS.scannerDock} rotation={[0, 0.18, 0]}>
        <RoundedBox
          args={[0.076, 0.024, 0.088]}
          radius={0.005}
          smoothness={3}
          position={[0, 0.012, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#1B1D1C" roughness={0.42} metalness={0.35} />
        </RoundedBox>
        <group position={[0, 0.074, 0.005]} rotation={[-0.32, 0, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.015, 0.018, 0.12, 18]} />
            <meshStandardMaterial color="#181A19" roughness={0.44} metalness={0.25} />
          </mesh>
          <RoundedBox
            args={[0.042, 0.034, 0.064]}
            radius={0.006}
            smoothness={3}
            position={[0, 0.066, 0.024]}
            rotation={[0.45, 0, 0]}
            castShadow
          >
            <meshStandardMaterial color="#181A19" roughness={0.4} metalness={0.28} />
          </RoundedBox>
          <mesh position={[0, 0.074, 0.054]} rotation={[0.45, 0, 0]}>
            <boxGeometry args={[0.032, 0.016, 0.004]} />
            <meshStandardMaterial color="#BFA065" roughness={0.25} metalness={0.85} />
          </mesh>
        </group>
      </group>

      {/* ===== 2. MATTE LEATHER CONSULTATION FOLIO + CREAM NOTE PAD + ANTIQUE BRASS PEN ===== */}
      <group
        ref={noteGroupRef}
        position={PROPS.notePad}
        rotation={[0, 0.14, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredProp('notepad');
        }}
        onPointerOut={() => setHoveredProp((p) => (p === 'notepad' ? null : p))}
        onClick={(e) => {
          if (!isDragClick()) return;
          e.stopPropagation();
          onOpenNoteModal();
        }}
      >
        {/* Beveled dark espresso / saddle leather folio backing */}
        <RoundedBox
          args={[0.264, 0.014, 0.312]}
          radius={0.005}
          smoothness={3}
          position={[0.012, 0.007, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#2D231C" roughness={0.72} metalness={0.06} />
        </RoundedBox>
        {/* Cream cotton Consultation Note Pad stack */}
        <RoundedBox
          args={[0.184, 0.01, 0.228]}
          radius={0.002}
          smoothness={2}
          position={[-0.008, 0.019, 0.004]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#EFE8DB" roughness={0.94} metalness={0.0} />
        </RoundedBox>
        <mesh position={[-0.008, 0.0246, 0.004]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.182, 0.224]} />
          <meshStandardMaterial
            map={hasNote ? noteWrittenTex : noteBlankTex}
            roughness={0.95}
            metalness={0.0}
          />
        </mesh>
        {/* Antique brushed brass clip */}
        <RoundedBox
          args={[0.074, 0.009, 0.022]}
          radius={0.003}
          smoothness={2}
          position={[-0.008, 0.028, -0.104]}
          castShadow
        >
          <meshStandardMaterial color="#BFA065" roughness={0.25} metalness={0.85} />
        </RoundedBox>
        {/* Slim brushed antique brass pen */}
        <group position={[0.108, 0.02, 0.012]} rotation={[Math.PI / 2, 0, -0.05]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.0048, 0.0048, 0.168, 18]} />
            <meshStandardMaterial color="#BFA065" roughness={0.25} metalness={0.85} />
          </mesh>
          <mesh position={[0, 0.092, 0]} castShadow>
            <coneGeometry args={[0.0046, 0.018, 16]} />
            <meshStandardMaterial color="#1A1C1B" roughness={0.35} metalness={0.45} />
          </mesh>
        </group>

        {hoveredProp === 'notepad' && (
          <mesh position={[0.012, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.17, 0.18, 36]} />
            <meshBasicMaterial color="#BFA065" transparent opacity={0.65} />
          </mesh>
        )}

        {showLabels && hoveredProp === 'notepad' && (
          <Html position={[0, 0.15, 0]} center distanceFactor={3.5} style={{ pointerEvents: 'none' }}>
            <div className="whitespace-nowrap rounded-full border border-white/15 bg-[#0F1110]/90 px-3 py-1 text-[11px] font-medium tracking-wide text-white backdrop-blur-xl shadow-xl">
              {hasNote ? 'Edit Consultation Slip' : 'Write Symptom Note'}
            </div>
          </Html>
        )}
      </group>

      {/* ===== 3. BEVELED BRUSHED STEEL / ANTIQUE BRASS & HONED STONE SERVING TRAY ===== */}
      <group position={PROPS.tray}>
        {/* Shadow foot reveal */}
        <mesh position={[0, 0.0025, 0]} receiveShadow>
          <boxGeometry args={[0.96, 0.005, 0.36]} />
          <meshStandardMaterial color="#7C6944" roughness={0.45} metalness={0.6} />
        </mesh>
        {/* Main beveled antique brass / brushed steel tray base */}
        <RoundedBox
          args={[1.01, 0.012, 0.40]}
          radius={0.005}
          smoothness={3}
          position={[0, 0.01, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#BFA065" roughness={0.26} metalness={0.85} />
        </RoundedBox>
        {/* Honed limestone stone inlay deck */}
        <RoundedBox
          args={[0.978, 0.004, 0.368]}
          radius={0.002}
          smoothness={2}
          position={[0, 0.0155, 0]}
          receiveShadow
        >
          <meshStandardMaterial map={travertineTex} color="#E6DFD2" roughness={0.62} metalness={0.03} />
        </RoundedBox>
        {/* Thin beveled antique brass perimeter rims */}
        <RoundedBox
          args={[1.01, 0.016, 0.01]}
          radius={0.004}
          smoothness={3}
          position={[0, 0.02, -0.195]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#C6A86E" roughness={0.25} metalness={0.85} />
        </RoundedBox>
        <RoundedBox
          args={[1.01, 0.016, 0.01]}
          radius={0.004}
          smoothness={3}
          position={[0, 0.02, 0.195]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#C6A86E" roughness={0.25} metalness={0.85} />
        </RoundedBox>
        <RoundedBox
          args={[0.01, 0.016, 0.40]}
          radius={0.004}
          smoothness={3}
          position={[-0.5, 0.02, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#C6A86E" roughness={0.25} metalness={0.85} />
        </RoundedBox>
        <RoundedBox
          args={[0.01, 0.016, 0.40]}
          radius={0.004}
          smoothness={3}
          position={[0.5, 0.02, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#C6A86E" roughness={0.25} metalness={0.85} />
        </RoundedBox>
      </group>

      {/* ===== 4. TACTILE SATIN BRUSHED ANTIQUE BRASS DESK BELL ===== */}
      <group
        position={PROPS.deskBell}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredProp('bell');
        }}
        onPointerOut={() => setHoveredProp((p) => (p === 'bell' ? null : p))}
        onClick={(e) => {
          if (!isDragClick()) return;
          e.stopPropagation();
          onRingBell();
        }}
      >
        <mesh position={[0, 0.009, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.066, 0.072, 0.018, 36]} />
          <meshStandardMaterial color="#1F1915" roughness={0.44} metalness={0.35} />
        </mesh>
        <mesh ref={bellDomeRef} position={[0, 0.018, 0]} castShadow receiveShadow>
          <sphereGeometry args={[0.06, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
          <meshStandardMaterial
            color={hoveredProp === 'bell' ? '#D6B87B' : '#BFA065'}
            roughness={0.24}
            metalness={0.86}
          />
        </mesh>
        <mesh ref={bellPlungerRef} position={[0, 0.088, 0]} castShadow>
          <cylinderGeometry args={[0.016, 0.014, 0.018, 24]} />
          <meshStandardMaterial color="#D9BE85" roughness={0.22} metalness={0.88} />
        </mesh>

        {(readyToRing || hoveredProp === 'bell') && (
          <mesh position={[0, 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.08, 0.092, 36]} />
            <meshBasicMaterial color="#BFA065" transparent opacity={readyToRing ? 0.85 : 0.45} />
          </mesh>
        )}

        {showLabels && (hoveredProp === 'bell' || readyToRing) && (
          <Html position={[0, 0.17, 0]} center distanceFactor={3.5} style={{ pointerEvents: 'none' }}>
            <div className="whitespace-nowrap rounded-full border border-white/15 bg-[#0F1110]/90 px-3 py-1 text-[11px] font-medium tracking-wide text-white backdrop-blur-xl shadow-xl">
              {readyToRing ? 'Ring Brass Bell • Call Pharmacist' : 'Ring Brass Desk Bell'}
            </div>
          </Html>
        )}
      </group>

      {/* ===== 5. SLEEK ARCHITECTURAL THERMAL RECEIPT PRINTER WITH LIVE EXTRUDING PAPER ===== */}
      <group position={PROPS.receiptPrinter} rotation={[0, -0.2, 0]}>
        {/* Recessed matte base shadow foot */}
        <RoundedBox
          args={[0.132, 0.01, 0.146]}
          radius={0.004}
          smoothness={3}
          position={[0, 0.005, 0]}
          receiveShadow
        >
          <meshStandardMaterial color="#121314" roughness={0.82} metalness={0.15} />
        </RoundedBox>

        {/* Rounded matte charcoal-graphite printer housing */}
        <RoundedBox
          args={[0.15, 0.106, 0.162]}
          radius={0.018}
          smoothness={5}
          position={[0, 0.06, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#1E1F21" roughness={0.42} metalness={0.28} />
        </RoundedBox>

        {/* Flush satin brushed-aluminum architectural top bezel */}
        <RoundedBox
          args={[0.132, 0.008, 0.142]}
          radius={0.004}
          smoothness={3}
          position={[0, 0.112, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#C8C7C2" roughness={0.27} metalness={0.86} />
        </RoundedBox>

        {/* Recessed horizontal top paper exit slot */}
        <mesh position={[0, 0.1162, -0.016]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.096, 0.014]} />
          <meshStandardMaterial color="#0A0B0C" roughness={0.92} />
        </mesh>
        {/* Fine metallic tear-bar trim along front lip of slot */}
        <mesh position={[0, 0.117, -0.0085]}>
          <boxGeometry args={[0.098, 0.0022, 0.0025]} />
          <meshStandardMaterial color="#8A8B8E" roughness={0.32} metalness={0.88} />
        </mesh>

        {/* Live extruding curved white thermal receipt paper strip */}
        <mesh
          ref={receiptPaperRef}
          geometry={thermalStripGeo}
          position={[0, 0.114, -0.016]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            map={thermalStripTex}
            color="#FAF8F2"
            roughness={0.86}
            metalness={0.0}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Subtle front chamfered feed button & soft status LED */}
        <RoundedBox
          args={[0.026, 0.007, 0.004]}
          radius={0.002}
          smoothness={2}
          position={[-0.044, 0.088, 0.081]}
        >
          <meshStandardMaterial color="#A8A9AB" roughness={0.3} metalness={0.82} />
        </RoundedBox>
        <mesh position={[0.048, 0.088, 0.081]}>
          <sphereGeometry args={[0.0036, 12, 12]} />
          <meshStandardMaterial
            ref={printerLedMatRef}
            color="#58D68D"
            emissive="#4ADE80"
            emissiveIntensity={1.25}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* ===== 6. COMPACT ARCHITECTURAL KRAFT/IVORY PRESCRIPTION PAPER BAG (~57% of iMac height) ===== */}
      <group
        ref={bagGroupRef}
        position={PROPS.paperBag}
        rotation={[0, -0.22, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredProp('bag');
        }}
        onPointerOut={() => setHoveredProp((p) => (p === 'bag' ? null : p))}
        onClick={(e) => {
          if (!isDragClick()) return;
          e.stopPropagation();
          onOpenCheckout();
        }}
      >
        <RoundedBox
          args={[0.192, 0.235, 0.118]}
          radius={0.007}
          smoothness={3}
          position={[0, 0.1175, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#E6DDD0" roughness={0.88} metalness={0.02} />
        </RoundedBox>

        <mesh position={[0, 0.1175, 0.06]}>
          <planeGeometry args={[0.182, 0.224]} />
          <meshStandardMaterial map={bagTex} roughness={0.88} metalness={0.02} />
        </mesh>

        <mesh position={[0, 0.236, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.172, 0.1]} />
          <meshStandardMaterial color="#BFB39E" roughness={0.95} />
        </mesh>

        {bagItemCount > 0 && (
          <RoundedBox
            args={[0.072, 0.036, 0.044]}
            radius={0.004}
            smoothness={2}
            position={[-0.034, 0.242, 0.008]}
            rotation={[0, 0.12, 0.06]}
            castShadow
          >
            <meshStandardMaterial color="#C85A3F" roughness={0.68} />
          </RoundedBox>
        )}
        {bagItemCount > 1 && (
          <RoundedBox
            args={[0.068, 0.042, 0.04]}
            radius={0.004}
            smoothness={2}
            position={[0.036, 0.246, -0.01]}
            rotation={[0, -0.18, -0.05]}
            castShadow
          >
            <meshStandardMaterial color="#1E4335" roughness={0.68} />
          </RoundedBox>
        )}

        {[0.042, -0.042].map((zOff, i) => (
          <mesh key={i} position={[0, 0.235, zOff]} castShadow>
            <torusGeometry args={[0.038, 0.0042, 10, 24, Math.PI]} />
            <meshStandardMaterial color="#1E4335" roughness={0.78} metalness={0.06} />
          </mesh>
        ))}

        {showLabels && hoveredProp === 'bag' && (
          <Html position={[0, 0.34, 0]} center distanceFactor={3.5} style={{ pointerEvents: 'none' }}>
            <div className="whitespace-nowrap rounded-[10px] border border-white/[0.16] bg-[#141210]/85 px-2.5 py-1.5 text-[11px] font-medium text-[#F7F4EC] backdrop-blur-xl shadow-xl">
              Apothecary Bag · {bagItemCount}
            </div>
          </Html>
        )}
      </group>
    </group>
  );
};
