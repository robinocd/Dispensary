import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { EffectComposer, Bloom, N8AO, Vignette } from '@react-three/postprocessing';
import * as THREE from 'three';
import { FlyingItem, Medicine, OperatorPhase, PrinterStatus, ZoneId } from '../types';
import { MEDICINES } from '../data/medicines';
import {
  COUNTER,
  ENTRANCE_CAMERA,
  getCenteredTraySlotPosition,
  getShelfMedicineWorldTransform,
} from './layout';
import { Architecture } from './Architecture';
import { CounterAndProps } from './CounterAndProps';
import { PharmacistCharacter } from './PharmacistCharacter';
import { FlyingMedicineBox3D, MedicineBox3D } from './MedicineBox3D';
import { ShelfStock } from './ShelfStock';
import { CameraRig } from './CameraRig';

interface PharmacySceneProps {
  activeZone: ZoneId;
  hasNote: boolean;
  readyToRing: boolean;
  bellRingSignal: number;
  bagBounceSignal: number;
  bagItemCount: number;
  printerStatus: PrinterStatus;
  operatorPhase: OperatorPhase;
  trayMedicines: Medicine[];
  flyingItems: FlyingItem[];
  modalOpen: boolean;
  entranceSettled: boolean;
  onEntranceRevealHud: () => void;
  onEntranceComplete: () => void;
  onSelectZone: (zone: ZoneId) => void;
  onOpenNoteModal: () => void;
  onOpenPharmacistChat: () => void;
  onRingBell: () => void;
  onOpenCheckout: () => void;
  onPickFromTray: (medicine: Medicine, worldPos: [number, number, number]) => void;
  onInspectShelfMedicine: (medicine: Medicine, worldPos: [number, number, number]) => void;
  onFlightComplete: (uid: string) => void;
}

export const PharmacyScene: React.FC<PharmacySceneProps> = ({
  activeZone,
  hasNote,
  readyToRing,
  bellRingSignal,
  bagBounceSignal,
  bagItemCount,
  printerStatus,
  operatorPhase,
  trayMedicines,
  flyingItems,
  modalOpen,
  entranceSettled,
  onEntranceRevealHud,
  onEntranceComplete,
  onSelectZone,
  onOpenNoteModal,
  onOpenPharmacistChat,
  onRingBell,
  onOpenCheckout,
  onPickFromTray,
  onInspectShelfMedicine,
  onFlightComplete,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const wasDragRef = useRef(false);

  const isDragClick = useCallback(() => !wasDragRef.current, []);

  const shelfTransforms = useMemo(
    () =>
      MEDICINES.map((med) => ({
        medicine: med,
        ...getShelfMedicineWorldTransform(med),
      })),
    []
  );

  const showLabels = entranceSettled && !modalOpen && !isDragging;

  const cursorClass = !entranceSettled
    ? 'cursor-default'
    : isDragging
      ? 'cursor-grabbing'
      : 'cursor-grab';

  return (
    <div className={`fixed inset-0 z-0 select-none ${cursorClass}`}>
      <Canvas
        shadows="percentage"
        dpr={[1, 2]}
        camera={{
          position: ENTRANCE_CAMERA.position,
          fov: ENTRANCE_CAMERA.fov,
          near: 0.1,
          far: 45,
        }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.05,
        }}
      >
        {/* Warm deep-travertine architectural atmosphere */}
        <color attach="background" args={['#CFC7BA']} />
        <fog attach="fog" args={['#CFC7BA', 14, 30]} />

        {/* Procedural Aesop / Kinfolk Studio Reflection Environment (ZERO external HDRs) */}
        <Environment resolution={256} frames={1}>
          {/* Sculpted warm skylight diffusers */}
          <Lightformer
            form="rect"
            intensity={1.9}
            color="#FFF3DF"
            position={[0, 4.8, -1.5]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[6.5, 2.2, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.7}
            color="#FFF3DF"
            position={[0, 4.8, 1.8]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[6.5, 2.0, 1]}
          />
          {/* Angled warm afternoon sun window reflection for brass & glass speculars */}
          <Lightformer
            form="rect"
            intensity={3.2}
            color="#FFE8C8"
            position={[5.5, 2.5, 1.8]}
            rotation={[0, -Math.PI / 2, 0]}
            scale={[5.2, 3.0, 1]}
          />
          {/* Subtle cool-slate opposite bounce for dimensional contrast */}
          <Lightformer
            form="rect"
            intensity={0.95}
            color="#DCE3EB"
            position={[-5.5, 2.0, 0]}
            rotation={[0, Math.PI / 2, 0]}
            scale={[7.0, 3.2, 1]}
          />
          <Lightformer
            form="rect"
            intensity={0.85}
            color="#E8E1D6"
            position={[0, 2.2, 5.5]}
            rotation={[0, Math.PI, 0]}
            scale={[6.5, 3.0, 1]}
          />
        </Environment>

        {/* Moody Editorial Architectural Lighting — Cool-Neutral Sky Bounce over Warm Umber Ground */}
        <hemisphereLight args={['#E8EDF2', '#5A5248', 0.55]} />

        {/* Key Directional Afternoon Sunlight casting long, soft editorial shadows */}
        <directionalLight
          position={[4.8, 5.2, 3.4]}
          intensity={2.4}
          color="#FFF1DC"
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-camera-left={-5.8}
          shadow-camera-right={5.8}
          shadow-camera-top={5.8}
          shadow-camera-bottom={-5.8}
          shadow-camera-near={0.5}
          shadow-camera-far={18}
          shadow-bias={-0.0004}
          shadow-normalBias={0.018}
        />

        {/* Subtle cool architectural rim fill from opposite side so shadow planes stay nuanced */}
        <directionalLight position={[-4.0, 3.0, -1.8]} intensity={0.35} color="#DFE7F0" />

        {/* Soft Grounded ContactShadows across the Honed Limestone Countertop */}
        <ContactShadows
          position={[0, COUNTER.height + 0.002, COUNTER.z]}
          opacity={0.42}
          scale={3.6}
          blur={1.75}
          far={0.75}
          resolution={256}
          color="#1a1510"
        />

        {/* Aesop / Kinfolk Flagship Smoked Walnut & Honed Limestone Architecture */}
        <Architecture
          activeZone={activeZone}
          onSelectZone={onSelectZone}
          isDragClick={isDragClick}
        />

        <CounterAndProps
          hasNote={hasNote}
          readyToRing={readyToRing}
          bellRingSignal={bellRingSignal}
          bagBounceSignal={bagBounceSignal}
          bagItemCount={bagItemCount}
          printerStatus={printerStatus}
          showLabels={showLabels}
          onOpenNoteModal={onOpenNoteModal}
          onRingBell={onRingBell}
          onOpenCheckout={onOpenCheckout}
          isDragClick={isDragClick}
        />

        {/* Modular Isolated Pharmacist Character */}
        <PharmacistCharacter
          phase={operatorPhase}
          showLabels={showLabels}
          onTalkToPharmacist={onOpenPharmacistChat}
          isDragClick={isDragClick}
        />

        {/* True Physical Amber & Emerald Glass Apothecary Bottles + Beveled Stock Rows */}
        <ShelfStock />

        {/* 12 Clickable Beveled Swiss-Packaging Hero Medicine Boxes */}
        {shelfTransforms.map(({ medicine, position, rotationY }) => (
          <MedicineBox3D
            key={`shelf-${medicine.id}`}
            medicine={medicine}
            position={position}
            rotationY={rotationY}
            variant="shelf"
            showLabels={showLabels}
            onClick={onInspectShelfMedicine}
            isDragClick={isDragClick}
          />
        ))}

        {/* Dispensed Medicine Boxes Centered Symmetrically on the Antique Brass Serving Tray */}
        {trayMedicines.map((med, idx) => {
          const boxPos = getCenteredTraySlotPosition(
            idx,
            trayMedicines.length,
            med.dimensions[1]
          );
          return (
            <MedicineBox3D
              key={`tray-${med.id}`}
              medicine={med}
              position={boxPos}
              rotationY={(idx - (trayMedicines.length - 1) / 2) * -0.05}
              variant="tray"
              appearDelay={idx * 0.16}
              showLabels={showLabels}
              onClick={onPickFromTray}
              isDragClick={isDragClick}
            />
          );
        })}

        {/* Parabolic 3D Arc Flights into Kraft/Ivory Pharmacy Bag */}
        {flyingItems.map((item) => (
          <FlyingMedicineBox3D
            key={item.uid}
            item={item}
            onComplete={onFlightComplete}
          />
        ))}

        {/* 40mm Architectural Lens Exterior-to-Counter Zoom + Bezier Glide + Drag-to-Look Rig */}
        <CameraRig
          activeZone={activeZone}
          dragDisabled={modalOpen || !entranceSettled}
          onDragStateChange={setIsDragging}
          wasDragRef={wasDragRef}
          onEntranceRevealHud={onEntranceRevealHud}
          onEntranceComplete={onEntranceComplete}
        />

        {/* Cinema-Grade Architectural Post-Processing: N8AO + Selective Cove Bloom + Subtle Vignette */}
        <EffectComposer multisampling={4}>
          <N8AO
            halfRes
            aoRadius={0.45}
            intensity={1.8}
            distanceFalloff={0.8}
            color="#1a1612"
          />
          <Bloom
            mipmapBlur
            luminanceThreshold={1.1}
            intensity={0.28}
            radius={0.5}
          />
          <Vignette eskil={false} offset={0.22} darkness={0.35} />
        </EffectComposer>
      </Canvas>
    </div>
  );
};
