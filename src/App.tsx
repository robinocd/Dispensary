import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PharmacyScene } from './scene/PharmacyScene';
import { Floorplan2D } from './components/Floorplan2D';
import { HUD } from './components/HUD';
import { NoteSlipModal } from './components/NoteSlipModal';
import { ProductCardModal } from './components/ProductCardModal';
import { ReceiptModal } from './components/ReceiptModal';
import { matchMedicinesFromNote } from './data/medicines';
import { getShelfMedicineWorldTransform, PROPS } from './scene/layout';
import { soundEngine } from './audio/soundEngine';
import { CartItem, FlyingItem, Medicine, OperatorPhase, ViewMode, ZoneId } from './types';

export default function App() {
  // Core spatial view state: starts on Mode A — 2D Top-Down Architectural Floorplan
  const [viewMode, setViewMode] = useState<ViewMode>('overview');
  const [activeZone, setActiveZone] = useState<ZoneId>('counter');
  const [showFloorplanOverlay, setShowFloorplanOverlay] = useState<boolean>(true);

  // Audio state
  const [muted, setMuted] = useState(false);

  // Counter service flow state
  const [noteText, setNoteText] = useState('');
  const [notePlaced, setNotePlaced] = useState(false);
  const [trayMedicines, setTrayMedicines] = useState<Medicine[]>([]);
  const [operatorPhase, setOperatorPhase] = useState<OperatorPhase>('idle');
  const [operatorCaption, setOperatorCaption] = useState<string | null>(null);

  // Interactive prop animation triggers
  const [bellRingSignal, setBellRingSignal] = useState(0);
  const [bagBounceSignal, setBagBounceSignal] = useState(0);

  // Bag / Cart & Parabolic 3D flights
  const [cart, setCart] = useState<CartItem[]>([]);
  const [flyingItems, setFlyingItems] = useState<FlyingItem[]>([]);

  // Modals
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [inspectedMedicine, setInspectedMedicine] = useState<Medicine | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);

  const timersRef = useRef<number[]>([]);
  const flightCounterRef = useRef(0);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearScheduledTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearScheduledTimers();
  }, [clearScheduledTimers]);

  // Derived bag metrics
  const bagCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );
  const bagTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.medicine.price * item.quantity, 0),
    [cart]
  );

  // Seamless 2D <-> 3D camera swoop transitions
  const enter3DAtZone = useCallback(
    (zone: ZoneId) => {
      soundEngine.playSoftTick(620);
      setActiveZone(zone);
      setShowFloorplanOverlay(false);
      setViewMode('firstperson');
    },
    []
  );

  const returnToFloorplan = useCallback(() => {
    soundEngine.playSoftTick(460);
    setInspectedMedicine(null);
    setViewMode('overview');
    // Allow 1.1s 3D camera swoop to rise toward aerial alignment before cross-fading crisp 2D schematic
    scheduleTimer(() => {
      setShowFloorplanOverlay(true);
    }, 620);
  }, [scheduleTimer]);

  const handleToggleViewMode = useCallback(() => {
    if (viewMode === 'overview') {
      enter3DAtZone(activeZone);
    } else {
      returnToFloorplan();
    }
  }, [viewMode, activeZone, enter3DAtZone, returnToFloorplan]);

  const handleSelectZone = useCallback(
    (zone: ZoneId) => {
      soundEngine.playSoftTick(560);
      setInspectedMedicine(null);
      setActiveZone(zone);
      if (viewMode === 'overview') {
        setShowFloorplanOverlay(false);
        setViewMode('firstperson');
      }
    },
    [viewMode]
  );

  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  // Step 1: Place symptom note on counter
  const handlePlaceNoteOnCounter = useCallback(
    (note: string) => {
      setNoteText(note);
      setNotePlaced(true);
      setNoteModalOpen(false);
      soundEngine.playNotePlace();
      setOperatorPhase('listening');
      setOperatorCaption('Note received on counter — tap the brass bell when ready.');
      scheduleTimer(() => {
        setOperatorCaption((curr) =>
          curr === 'Note received on counter — tap the brass bell when ready.' ? null : curr
        );
      }, 5500);
    },
    [scheduleTimer]
  );

  // Step 2: Ring Desk Bell -> Operator turns, fetches matching medicines, places onto tray
  const handleRingBell = useCallback(() => {
    setBellRingSignal((s) => s + 1);
    soundEngine.playBellChime();

    if (!notePlaced || !noteText.trim()) {
      setOperatorPhase('listening');
      setOperatorCaption('Write your symptoms on the note pad, or browse Bays 01–03.');
      scheduleTimer(() => {
        setOperatorPhase('idle');
        setOperatorCaption(null);
      }, 3600);
      return;
    }

    const matched = matchMedicinesFromNote(noteText);
    setNotePlaced(false);
    setOperatorPhase('fetching');
      setOperatorCaption(
        `Retrieving ${matched.length} curated ${
          matched.length === 1 ? 'formulation' : 'formulations'
        } from the dispensary.`
      );

      // Operator fetches & places boxes smoothly onto the serving tray one-by-one
      scheduleTimer(() => {
        setTrayMedicines(matched);
        setOperatorPhase('presenting');
        setOperatorCaption(
          'Selections ready on the tray — click any box to pack into your bag.'
        );

      matched.forEach((_, idx) => {
        scheduleTimer(() => {
          soundEngine.playTrayPlace(idx);
        }, 160 + idx * 170);
      });
    }, 1150);

    scheduleTimer(() => {
      setOperatorPhase('idle');
    }, 4200);

    scheduleTimer(() => {
      setOperatorCaption((curr) =>
        curr === 'Selections ready on the tray — click any box to pack into your bag.' ? null : curr
      );
    }, 6200);
  }, [notePlaced, noteText, scheduleTimer]);

  // Launch parabolic 3D flight arc into Paper Bag + increment cart
  const launchBoxToBag = useCallback((medicine: Medicine, startPos: [number, number, number]) => {
    flightCounterRef.current += 1;
    const uid = `flight-${flightCounterRef.current}-${medicine.id}`;
    const flight: FlyingItem = {
      uid,
      medicine,
      startPos,
      endPos: PROPS.bagDropTarget,
      startedAt: performance.now(),
      duration: 0.62,
    };
    setFlyingItems((prev) => [...prev, flight]);
    soundEngine.playSoftTick(680);
  }, []);

  const handleFlightComplete = useCallback((uid: string) => {
    setFlyingItems((prev) => {
      const done = prev.find((f) => f.uid === uid);
      if (done) {
        setCart((curr) => {
          const existing = curr.find((c) => c.medicine.id === done.medicine.id);
          if (existing) {
            return curr.map((c) =>
              c.medicine.id === done.medicine.id ? { ...c, quantity: c.quantity + 1 } : c
            );
          }
          return [...curr, { medicine: done.medicine, quantity: 1 }];
        });
        setBagBounceSignal((b) => b + 1);
        soundEngine.playBagDrop();
      }
      return prev.filter((f) => f.uid !== uid);
    });
  }, []);

  // Step 3: Click box on Serving Tray -> smoothly arcs into Paper Bag
  const handlePickFromTray = useCallback(
    (medicine: Medicine, worldPos: [number, number, number]) => {
      setTrayMedicines((prev) => {
        const remaining = prev.filter((m) => m.id !== medicine.id);
        if (prev.length > 0 && remaining.length === 0) {
          const allPackedMsg = "All packed in your bag. Tap Checkout whenever you're ready.";
          setOperatorCaption(allPackedMsg);
          scheduleTimer(() => {
            setOperatorCaption((curr) => (curr === allPackedMsg ? null : curr));
          }, 4000);
        }
        return remaining;
      });
      launchBoxToBag(medicine, worldPos);
    },
    [launchBoxToBag, scheduleTimer]
  );

  // Self-Browse Shelf Flow: Click shelf box -> open sleek floating Product Card
  const handleInspectShelfMedicine = useCallback((medicine: Medicine) => {
    soundEngine.playSoftTick(600);
    setInspectedMedicine(medicine);
  }, []);

  // Add from Product Monograph Card -> closes card & arcs chosen quantity from shelf into Paper Bag
  const handleAddFromProductCard = useCallback(
    (medicine: Medicine, quantity = 1) => {
      const transform = getShelfMedicineWorldTransform(medicine);
      setInspectedMedicine(null);
      for (let i = 0; i < quantity; i++) {
        if (i === 0) {
          launchBoxToBag(medicine, transform.position);
        } else {
          scheduleTimer(() => {
            launchBoxToBag(medicine, transform.position);
          }, i * 140);
        }
      }
    },
    [launchBoxToBag, scheduleTimer]
  );

  // Checkout receipt quantity adjustment
  const handleUpdateCartQty = useCallback((medicineId: string, delta: number) => {
    soundEngine.playSoftTick(delta > 0 ? 640 : 480);
    setCart((prev) =>
      prev
        .map((item) =>
          item.medicine.id === medicineId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  // New Visit -> cleanly resets visit state after stamped receipt completion
  const handleConfirmAndReset = useCallback(() => {
    clearScheduledTimers();
    setCheckoutOpen(false);
    setCart([]);
    setTrayMedicines([]);
    setNoteText('');
    setNotePlaced(false);
    setOperatorPhase('idle');
    setOperatorCaption('Thank you for visiting Dispensary 01. Stay well.');
    scheduleTimer(() => setOperatorCaption(null), 3500);
  }, [clearScheduledTimers, scheduleTimer]);

  const modalOpen = noteModalOpen || Boolean(inspectedMedicine) || checkoutOpen;

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#F4F1EA]">
      {/* Continuous Photorealistic 3D Spatial Pharmacy */}
      <PharmacyScene
        viewMode={viewMode}
        activeZone={activeZone}
        hasNote={notePlaced}
        readyToRing={notePlaced}
        bellRingSignal={bellRingSignal}
        bagBounceSignal={bagBounceSignal}
        bagItemCount={bagCount}
        operatorPhase={operatorPhase}
        trayMedicines={trayMedicines}
        flyingItems={flyingItems}
        modalOpen={modalOpen}
        onSelectZone={handleSelectZone}
        onOpenNoteModal={() => {
          soundEngine.playSoftTick(580);
          setNoteModalOpen(true);
        }}
        onRingBell={handleRingBell}
        onOpenCheckout={() => {
          soundEngine.playSoftTick(580);
          setCheckoutOpen(true);
        }}
        onPickFromTray={handlePickFromTray}
        onInspectShelfMedicine={handleInspectShelfMedicine}
        onFlightComplete={handleFlightComplete}
      />

      {/* Mode A: Crisp Pure-Black 2D Architectural Floorplan Schematic */}
      <Floorplan2D
        visible={showFloorplanOverlay}
        activeZone={activeZone}
        trayCount={trayMedicines.length}
        bagCount={bagCount}
        hasNote={notePlaced}
        onEnterZone={enter3DAtZone}
      />

      {/* Reference-Style Ultra-Clean Floating HUD */}
      <HUD
        viewMode={viewMode}
        activeZone={activeZone}
        muted={muted}
        bagCount={bagCount}
        bagTotal={bagTotal}
        hasNote={notePlaced}
        readyToRing={notePlaced}
        operatorPhase={operatorPhase}
        operatorCaption={operatorCaption}
        onToggleViewMode={handleToggleViewMode}
        onSelectZone={handleSelectZone}
        onToggleMute={handleToggleMute}
        onOpenNoteModal={() => {
          soundEngine.playSoftTick(580);
          setNoteModalOpen(true);
        }}
        onRingBell={handleRingBell}
        onOpenCheckout={() => {
          soundEngine.playSoftTick(580);
          setCheckoutOpen(true);
        }}
      />

      {/* Sleek Frosted Dark-Glass Consultation Note Slip Modal */}
      <NoteSlipModal
        open={noteModalOpen}
        initialNote={noteText}
        onClose={() => setNoteModalOpen(false)}
        onPlaceOnCounter={handlePlaceNoteOnCounter}
      />

      {/* Floating Shelf Product Card Modal */}
      <ProductCardModal
        medicine={inspectedMedicine}
        onClose={() => setInspectedMedicine(null)}
        onAddToBag={handleAddFromProductCard}
      />

      {/* High-Contrast Thermal POS Receipt Checkout Modal */}
      <ReceiptModal
        open={checkoutOpen}
        items={cart}
        onClose={() => setCheckoutOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onConfirmAndReset={handleConfirmAndReset}
      />
    </main>
  );
}
