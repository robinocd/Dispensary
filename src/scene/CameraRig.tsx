import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useProgress } from '@react-three/drei';
import * as THREE from 'three';
import { ZoneId } from '../types';
import { ENTRANCE_CAMERA, ZONE_CAMERAS } from './layout';

interface CameraRigProps {
  activeZone: ZoneId;
  dragDisabled: boolean;
  onDragStateChange: (isDragging: boolean) => void;
  wasDragRef: React.MutableRefObject<boolean>;
  onEntranceRevealHud?: () => void;
  onEntranceComplete?: () => void;
}

const MAX_YAW = THREE.MathUtils.degToRad(70);
const MAX_PITCH = THREE.MathUtils.degToRad(18);
const UP = new THREE.Vector3(0, 1, 0);
const GLIDE_DURATION = 0.96;

const ENTRANCE_MIN_WAIT_MS = 280;
const ENTRANCE_SAFETY_MS = 4500;
const ENTRANCE_DURATION = 2.05;
const ENTRANCE_HUD_REVEAL_T = 0.72;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

function evalQuadBezier(
  out: THREE.Vector3,
  p0: THREE.Vector3,
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  t: number
) {
  const u = 1 - t;
  const uu = u * u;
  const tt = t * t;
  const twoUT = 2 * u * t;
  out.set(
    uu * p0.x + twoUT * p1.x + tt * p2.x,
    uu * p0.y + twoUT * p1.y + tt * p2.y,
    uu * p0.z + twoUT * p1.z + tt * p2.z
  );
}

/**
 * Computes safe open-walkway Bezier control points (pos & lookAt) between any two 3D zones
 * so the camera glides organically around the room and NEVER clips through the counter
 * (x ∈ [-1.55, 1.55], z ∈ [-0.78, 0.08]) or the pharmacist ([-0.04, y, -1.28]).
 */
function computeSafeZoneControlPoints(
  fromZone: ZoneId,
  toZone: ZoneId,
  p0: THREE.Vector3,
  p2: THREE.Vector3,
  t0: THREE.Vector3,
  t2: THREE.Vector3
): { posCtrl: THREE.Vector3; targetCtrl: THREE.Vector3 } {
  if (
    (fromZone === 'relief' && toZone === 'firstaid') ||
    (fromZone === 'firstaid' && toZone === 'relief')
  ) {
    return {
      posCtrl: new THREE.Vector3(0, 1.56, 2.75),
      targetCtrl: new THREE.Vector3(0, 1.52, -0.6),
    };
  }

  if (fromZone === 'daily' || toZone === 'daily') {
    const otherZone = fromZone === 'daily' ? toZone : fromZone;
    const goLeft = otherZone === 'relief';
    const aisleX = goLeft ? -3.45 : 3.45;
    const midZ = otherZone === 'counter' ? 0.45 : -0.55;
    return {
      posCtrl: new THREE.Vector3(aisleX, 1.6, midZ),
      targetCtrl: new THREE.Vector3(goLeft ? -1.4 : 1.4, 1.56, -2.4),
    };
  }

  const sideSign = fromZone === 'relief' || toZone === 'relief' ? -1 : 1;
  return {
    posCtrl: new THREE.Vector3(sideSign * 0.95, (p0.y + p2.y) * 0.5, 2.15),
    targetCtrl: new THREE.Vector3(
      (t0.x + t2.x) * 0.5,
      (t0.y + t2.y) * 0.5,
      Math.min(t0.z, t2.z)
    ),
  };
}

export const CameraRig: React.FC<CameraRigProps> = ({
  activeZone,
  dragDisabled,
  onDragStateChange,
  wasDragRef,
  onEntranceRevealHud,
  onEntranceComplete,
}) => {
  const { camera, gl } = useThree();
  const { active, progress, total } = useProgress();

  const currentPos = useRef(new THREE.Vector3(...ENTRANCE_CAMERA.position));
  const currentTarget = useRef(new THREE.Vector3(...ENTRANCE_CAMERA.target));
  const currentFov = useRef(ENTRANCE_CAMERA.fov);
  const initialized = useRef(false);

  const entranceStartPos = useRef(new THREE.Vector3(...ENTRANCE_CAMERA.position));
  const entranceStartTarget = useRef(new THREE.Vector3(...ENTRANCE_CAMERA.target));
  const mountTimeRef = useRef(performance.now());
  const readyFramesRef = useRef(0);
  const hudRevealedRef = useRef(false);
  const entranceDoneRef = useRef(false);

  const activeRef = useRef(active);
  const progressRef = useRef(progress);
  const totalRef = useRef(total);
  activeRef.current = active;
  progressRef.current = progress;
  totalRef.current = total;

  const prevZone = useRef<ZoneId>(activeZone);
  const animMode = useRef<'entrance-wait' | 'entrance-zoom' | 'none' | 'glide'>('entrance-wait');
  const animElapsed = useRef(0);

  const fromPos = useRef(new THREE.Vector3(...ENTRANCE_CAMERA.position));
  const ctrlPos = useRef(new THREE.Vector3(...ENTRANCE_CAMERA.position));
  const fromTarget = useRef(new THREE.Vector3(...ENTRANCE_CAMERA.target));
  const ctrlTarget = useRef(new THREE.Vector3(...ENTRANCE_CAMERA.target));
  const fromFov = useRef(ENTRANCE_CAMERA.fov);

  // First-person head look angles (damped inertia)
  const targetYaw = useRef(0);
  const targetPitch = useRef(0);
  const smoothYaw = useRef(0);
  const smoothPitch = useRef(0);

  // Drag tracking
  const isPointerDown = useRef(false);
  const startPointer = useRef({ x: 0, y: 0 });
  const lastPointer = useRef({ x: 0, y: 0 });

  // Reusable scratch vectors (zero per-frame GC)
  const desiredPos = useRef(new THREE.Vector3());
  const desiredTarget = useRef(new THREE.Vector3());
  const lookVec = useRef(new THREE.Vector3());
  const rightAxis = useRef(new THREE.Vector3());
  const finalLookAt = useRef(new THREE.Vector3());

  useEffect(() => {
    targetYaw.current = 0;
    targetPitch.current = 0;

    if (prevZone.current !== activeZone) {
      if (!hudRevealedRef.current) {
        hudRevealedRef.current = true;
        onEntranceRevealHud?.();
      }
      if (!entranceDoneRef.current) {
        entranceDoneRef.current = true;
        onEntranceComplete?.();
      }
      const originZone = prevZone.current;
      prevZone.current = activeZone;

      const destPreset = ZONE_CAMERAS[activeZone];
      const destPos = new THREE.Vector3(...destPreset.position);
      const destTarget = new THREE.Vector3(...destPreset.target);

      const { posCtrl, targetCtrl } = computeSafeZoneControlPoints(
        originZone,
        activeZone,
        currentPos.current,
        destPos,
        currentTarget.current,
        destTarget
      );

      animMode.current = 'glide';
      animElapsed.current = 0;
      fromPos.current.copy(currentPos.current);
      ctrlPos.current.copy(posCtrl);
      fromTarget.current.copy(currentTarget.current);
      ctrlTarget.current.copy(targetCtrl);
      fromFov.current = currentFov.current;
    }
  }, [activeZone, onEntranceRevealHud, onEntranceComplete]);

  // Attach buttery drag-to-look listeners to the WebGL canvas
  useEffect(() => {
    const dom = gl.domElement;

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      wasDragRef.current = false;
      if (
        dragDisabled ||
        animMode.current === 'entrance-wait' ||
        animMode.current === 'entrance-zoom'
      ) {
        return;
      }

      isPointerDown.current = true;
      startPointer.current = { x: e.clientX, y: e.clientY };
      lastPointer.current = { x: e.clientX, y: e.clientY };
      onDragStateChange(true);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isPointerDown.current || dragDisabled) return;

      const dx = e.clientX - lastPointer.current.x;
      const dy = e.clientY - lastPointer.current.y;
      lastPointer.current = { x: e.clientX, y: e.clientY };

      const totalDist = Math.hypot(
        e.clientX - startPointer.current.x,
        e.clientY - startPointer.current.y
      );
      if (totalDist > 6) {
        wasDragRef.current = true;
      }

      const sensitivity = 0.0038;
      targetYaw.current = THREE.MathUtils.clamp(
        targetYaw.current + dx * sensitivity,
        -MAX_YAW,
        MAX_YAW
      );
      targetPitch.current = THREE.MathUtils.clamp(
        targetPitch.current + dy * sensitivity * 0.72,
        -MAX_PITCH,
        MAX_PITCH
      );
    };

    const handlePointerUp = () => {
      if (!isPointerDown.current) return;
      isPointerDown.current = false;
      onDragStateChange(false);
    };

    dom.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);

    return () => {
      dom.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [gl.domElement, dragDisabled, onDragStateChange, wasDragRef]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    if (!initialized.current) {
      camera.position.copy(currentPos.current);
      camera.lookAt(currentTarget.current);
      initialized.current = true;
    }

    const preset = ZONE_CAMERAS[activeZone];
    desiredPos.current.set(...preset.position);
    desiredTarget.current.set(...preset.target);

    if (animMode.current === 'entrance-wait') {
      const elapsedMs = performance.now() - mountTimeRef.current;
      const assetsReady =
        (!activeRef.current && progressRef.current >= 100) ||
        (!activeRef.current && totalRef.current === 0 && elapsedMs >= ENTRANCE_MIN_WAIT_MS) ||
        elapsedMs >= ENTRANCE_SAFETY_MS;

      if (assetsReady && elapsedMs >= ENTRANCE_MIN_WAIT_MS) {
        readyFramesRef.current += 1;
        if (readyFramesRef.current >= 2) {
          animMode.current = 'entrance-zoom';
          animElapsed.current = 0;
        }
      } else {
        readyFramesRef.current = 0;
      }
    } else if (animMode.current === 'entrance-zoom') {
      animElapsed.current = Math.min(ENTRANCE_DURATION, animElapsed.current + dt);
      const rawT = animElapsed.current / ENTRANCE_DURATION;
      const ease = easeInOutQuart(rawT);

      currentPos.current.lerpVectors(entranceStartPos.current, desiredPos.current, ease);
      currentTarget.current.lerpVectors(entranceStartTarget.current, desiredTarget.current, ease);
      currentFov.current = THREE.MathUtils.lerp(ENTRANCE_CAMERA.fov, preset.fov, ease);

      if (rawT >= ENTRANCE_HUD_REVEAL_T && !hudRevealedRef.current) {
        hudRevealedRef.current = true;
        onEntranceRevealHud?.();
      }

      if (rawT >= 1) {
        animMode.current = 'none';
        if (!entranceDoneRef.current) {
          entranceDoneRef.current = true;
          onEntranceComplete?.();
        }
      }
    } else if (animMode.current === 'glide') {
      animElapsed.current = Math.min(GLIDE_DURATION, animElapsed.current + dt);
      const rawT = animElapsed.current / GLIDE_DURATION;
      const ease = easeInOutCubic(rawT);

      evalQuadBezier(currentPos.current, fromPos.current, ctrlPos.current, desiredPos.current, ease);
      evalQuadBezier(
        currentTarget.current,
        fromTarget.current,
        ctrlTarget.current,
        desiredTarget.current,
        ease
      );
      currentFov.current = THREE.MathUtils.lerp(fromFov.current, preset.fov, ease);

      if (rawT >= 1) {
        animMode.current = 'none';
      }
    } else {
      const posLambda = 4.5;
      const targetLambda = 4.8;

      currentPos.current.x = THREE.MathUtils.damp(currentPos.current.x, desiredPos.current.x, posLambda, dt);
      currentPos.current.y = THREE.MathUtils.damp(currentPos.current.y, desiredPos.current.y, posLambda, dt);
      currentPos.current.z = THREE.MathUtils.damp(currentPos.current.z, desiredPos.current.z, posLambda, dt);

      currentTarget.current.x = THREE.MathUtils.damp(
        currentTarget.current.x,
        desiredTarget.current.x,
        targetLambda,
        dt
      );
      currentTarget.current.y = THREE.MathUtils.damp(
        currentTarget.current.y,
        desiredTarget.current.y,
        targetLambda,
        dt
      );
      currentTarget.current.z = THREE.MathUtils.damp(
        currentTarget.current.z,
        desiredTarget.current.z,
        targetLambda,
        dt
      );
      currentFov.current = THREE.MathUtils.damp(currentFov.current, preset.fov, 4.5, dt);
    }

    const lookLambda = 8.5;
    smoothYaw.current = THREE.MathUtils.damp(smoothYaw.current, targetYaw.current, lookLambda, dt);
    smoothPitch.current = THREE.MathUtils.damp(smoothPitch.current, targetPitch.current, lookLambda, dt);

    if (camera instanceof THREE.PerspectiveCamera) {
      if (Math.abs(camera.fov - currentFov.current) > 0.02) {
        camera.fov = currentFov.current;
        camera.updateProjectionMatrix();
      }
    }

    lookVec.current.subVectors(currentTarget.current, currentPos.current);
    if (Math.abs(smoothYaw.current) > 0.0001 || Math.abs(smoothPitch.current) > 0.0001) {
      lookVec.current.applyAxisAngle(UP, smoothYaw.current);
      rightAxis.current.crossVectors(lookVec.current, UP).normalize();
      if (rightAxis.current.lengthSq() > 0.001) {
        lookVec.current.applyAxisAngle(rightAxis.current, smoothPitch.current);
      }
    }

    finalLookAt.current.copy(currentPos.current).add(lookVec.current);
    camera.position.copy(currentPos.current);
    camera.lookAt(finalLookAt.current);
  });

  return null;
};
