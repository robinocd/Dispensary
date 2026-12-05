import React, { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { ViewMode, ZoneId } from '../types';
import { OVERVIEW_CAMERA, ZONE_CAMERAS } from './layout';

interface CameraRigProps {
  viewMode: ViewMode;
  activeZone: ZoneId;
  dragDisabled: boolean;
  onDragStateChange: (isDragging: boolean) => void;
  wasDragRef: React.MutableRefObject<boolean>;
}

const MAX_YAW = THREE.MathUtils.degToRad(70);
const MAX_PITCH = THREE.MathUtils.degToRad(18);
const UP = new THREE.Vector3(0, 1, 0);
const SWOOP_DURATION = 1.12;
const GLIDE_DURATION = 0.96;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Evaluates a quadratic Bezier curve B(t) = (1-t)^2 * p0 + 2(1-t)t * p1 + t^2 * p2 into `out`.
 */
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
  // 1. Direct shelf-to-shelf across the room (Relief <-> First Aid):
  // Arc gracefully through the open customer walkway well in front of the counter (z = +2.65)
  if (
    (fromZone === 'relief' && toZone === 'firstaid') ||
    (fromZone === 'firstaid' && toZone === 'relief')
  ) {
    return {
      posCtrl: new THREE.Vector3(0, 1.56, 2.75),
      targetCtrl: new THREE.Vector3(0, 1.52, -0.6),
    };
  }

  // 2. Any transition involving Daily Care (behind the counter at z = -1.52):
  // Route smoothly around the wide left or right side aisle clear of counter & pharmacist
  if (fromZone === 'daily' || toZone === 'daily') {
    const otherZone = fromZone === 'daily' ? toZone : fromZone;
    const goLeft = otherZone === 'relief';
    const aisleX = goLeft ? -3.45 : 3.45;
    const midZ = otherZone === 'counter' ? 0.45 : -0.55;
    return {
      posCtrl: new THREE.Vector3(aisleX, 1.60, midZ),
      targetCtrl: new THREE.Vector3(goLeft ? -1.4 : 1.4, 1.56, -2.4),
    };
  }

  // 3. Adjacent customer-floor transitions (Counter <-> Relief or Counter <-> First Aid):
  // Stay cleanly in the open customer floor in front of the counter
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
  viewMode,
  activeZone,
  dragDisabled,
  onDragStateChange,
  wasDragRef,
}) => {
  const { camera, gl } = useThree();

  const currentPos = useRef(new THREE.Vector3(...OVERVIEW_CAMERA.position));
  const currentTarget = useRef(new THREE.Vector3(...OVERVIEW_CAMERA.target));
  const currentFov = useRef(OVERVIEW_CAMERA.fov);
  const initialized = useRef(false);

  // Transition state: either 'swoop' (2D <-> 3D) or 'glide' (curved Bezier between 3D zones)
  const prevViewMode = useRef<ViewMode>(viewMode);
  const prevZone = useRef<ZoneId>(activeZone);

  const animMode = useRef<'none' | 'swoop' | 'glide'>('none');
  const animElapsed = useRef(0);
  const animDuration = useRef(SWOOP_DURATION);

  const fromPos = useRef(new THREE.Vector3(...OVERVIEW_CAMERA.position));
  const ctrlPos = useRef(new THREE.Vector3(...OVERVIEW_CAMERA.position));
  const fromTarget = useRef(new THREE.Vector3(...OVERVIEW_CAMERA.target));
  const ctrlTarget = useRef(new THREE.Vector3(...OVERVIEW_CAMERA.target));
  const fromFov = useRef(OVERVIEW_CAMERA.fov);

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

    if (prevViewMode.current !== viewMode) {
      prevViewMode.current = viewMode;
      prevZone.current = activeZone;
      animMode.current = 'swoop';
      animElapsed.current = 0;
      animDuration.current = SWOOP_DURATION;
      fromPos.current.copy(currentPos.current);
      fromTarget.current.copy(currentTarget.current);
      fromFov.current = currentFov.current;
    } else if (viewMode === 'firstperson' && prevZone.current !== activeZone) {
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
      animDuration.current = GLIDE_DURATION;
      fromPos.current.copy(currentPos.current);
      ctrlPos.current.copy(posCtrl);
      fromTarget.current.copy(currentTarget.current);
      ctrlTarget.current.copy(targetCtrl);
      fromFov.current = currentFov.current;
    }
  }, [viewMode, activeZone]);

  // Attach buttery drag-to-look listeners to the WebGL canvas
  useEffect(() => {
    const dom = gl.domElement;

    const handlePointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      wasDragRef.current = false;
      if (viewMode !== 'firstperson' || dragDisabled) return;

      isPointerDown.current = true;
      startPointer.current = { x: e.clientX, y: e.clientY };
      lastPointer.current = { x: e.clientX, y: e.clientY };
      onDragStateChange(true);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isPointerDown.current || viewMode !== 'firstperson' || dragDisabled) return;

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
  }, [gl.domElement, viewMode, dragDisabled, onDragStateChange, wasDragRef]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);

    if (!initialized.current) {
      camera.position.copy(currentPos.current);
      camera.lookAt(currentTarget.current);
      initialized.current = true;
    }

    const preset = viewMode === 'overview' ? OVERVIEW_CAMERA : ZONE_CAMERAS[activeZone];
    desiredPos.current.set(...preset.position);
    desiredTarget.current.set(...preset.target);

    if (animMode.current === 'swoop') {
      animElapsed.current = Math.min(animDuration.current, animElapsed.current + dt);
      const rawT = animElapsed.current / animDuration.current;
      const ease = easeInOutCubic(rawT);

      currentPos.current.lerpVectors(fromPos.current, desiredPos.current, ease);
      const swoopArc = Math.sin(rawT * Math.PI);
      currentPos.current.y += swoopArc * 0.42;

      currentTarget.current.lerpVectors(fromTarget.current, desiredTarget.current, ease);
      currentFov.current = THREE.MathUtils.lerp(fromFov.current, preset.fov, ease);

      if (rawT >= 1) {
        animMode.current = 'none';
      }
    } else if (animMode.current === 'glide') {
      animElapsed.current = Math.min(animDuration.current, animElapsed.current + dt);
      const rawT = animElapsed.current / animDuration.current;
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

    // Smooth inertia damping on first-person head rotation
    const lookLambda = 8.5;
    smoothYaw.current = THREE.MathUtils.damp(smoothYaw.current, targetYaw.current, lookLambda, dt);
    smoothPitch.current = THREE.MathUtils.damp(smoothPitch.current, targetPitch.current, lookLambda, dt);

    if (camera instanceof THREE.PerspectiveCamera) {
      if (Math.abs(camera.fov - currentFov.current) > 0.02) {
        camera.fov = currentFov.current;
        camera.updateProjectionMatrix();
      }
    }

    // Apply look vector + yaw/pitch head turn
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
