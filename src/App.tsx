import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PharmacyScene } from './scene/PharmacyScene';
import { HUD } from './components/HUD';
import { NoteSlipModal } from './components/NoteSlipModal';
import { PharmacistChatPanel } from './components/PharmacistChatPanel';
import { ProductCardModal } from './components/ProductCardModal';
import { ReceiptModal } from './components/ReceiptModal';
import { matchMedicinesFromNote } from './data/medicines';
import { getCenteredTraySlotPosition, getShelfMedicineWorldTransform, PROPS } from './scene/layout';
import { soundEngine } from './audio/soundEngine';
import { CartItem, FlyingItem, Medicine, OperatorPhase, PrinterStatus, ZoneId } from './types';

export default function App() {
  // Launches via cinematic exterior-doorway zoom into 3D Counter View
  const [activeZone, setActiveZone] = useState<ZoneId>('counter');
  const [hudVisible, setHudVisible] = useState(false);
  const [entranceSettled, setEntranceSettled] = useState(false);

  // Audio state
  const [muted, setMuted] = useState(false);

  // Counter service flow state
  const [noteText, setNoteText] = useState('');
  const [notePlaced, setNotePlaced] = useState(false);
  const [trayMedicines, setTrayMedicines] = useState<Medicine[]>([]);
  const [operatorPhase, setOperatorPhase] = useState<OperatorPhase>('idle');

  // Interactive prop animation triggers
  const [bellRingSignal, setBellRingSignal] = useState(0);
  const [bagBounceSignal, setBagBounceSignal] = useState(0);
  const [printerStatus, setPrinterStatus] = useState<PrinterStatus>('idle');

  // Bag / Cart & Parabolic 3D flights
  const [cart, setCart] = useState<CartItem[]>([]);
  const [flyingItems, setFlyingItems] = useState<FlyingItem[]>([]);

  // Modals & Consultation Chat
  const [noteModalOpen, setNoteModalOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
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

  const handleSelectZone = useCallback((zone: ZoneId) => {
    soundEngine.playSoftTick(560);
    setInspectedMedicine(null);
    if (zone !== 'counter') {
      setChatOpen(false);
    }
    setActiveZone(zone);
  }, []);

  const handleOpenPharmacistChat = useCallback(() => {
    soundEngine.playSoftTick(600);
    setInspectedMedicine(null);
    setNoteModalOpen(false);
    setCheckoutOpen(false);
    setActiveZone('counter');
    setChatOpen(true);
    setOperatorPhase('listening');
  }, []);

  const handleToggleChat = useCallback(() => {
    if (chatOpen) {
      soundEngine.playSoftTick(480);
      setChatOpen(false);
      setOperatorPhase('idle');
    } else {
      handleOpenPharmacistChat();
    }
  }, [chatOpen, handleOpenPharmacistChat]);

  const handleChatUserSend = useCallback(() => {
    soundEngine.playSoftTick(620);
    setOperatorPhase('listening');
    scheduleTimer(() => {
      setOperatorPhase((p) => (p === 'listening' ? 'idle' : p));
    }, 2200);
  }, [scheduleTimer]);

  /** Dispenses a recommended formulation straight from Pharmacist Chat onto the 3D Serving Tray */
  const handleDispenseFromChat = useCallback(
    (medicine: Medicine) => {
      soundEngine.playSoftTick(660);
      setActiveZone('counter');
      setOperatorPhase('fetching');

      scheduleTimer(() => {
        setTrayMedicines((prev) =>
          prev.some((m) => m.id === medicine.id) ? prev : [...prev, medicine]
        );
        soundEngine.playTrayPlace(0);
        setOperatorPhase('presenting');
      }, 950);

      scheduleTimer(() => {
        setOperatorPhase('idle');
      }, 3400);
    },
    [scheduleTimer]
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
    },
    []
  );

  // Step 2: Ring Desk Bell -> Operator turns, fetches matching medicines, places onto tray
  const handleRingBell = useCallback(() => {
    setBellRingSignal((s) => s + 1);
    soundEngine.playBellChime();

    if (!notePlaced || !noteText.trim()) {
      setOperatorPhase('listening');
      scheduleTimer(() => {
        setOperatorPhase('idle');
      }, 2400);
      return;
    }

    const matched = matchMedicinesFromNote(noteText);
    setNotePlaced(false);
    setOperatorPhase('fetching');

    // Operator fetches & places boxes smoothly onto the serving tray one-by-one
    scheduleTimer(() => {
      setTrayMedicines(matched);
      setOperatorPhase('presenting');

      matched.forEach((_, idx) => {
        scheduleTimer(() => {
          soundEngine.playTrayPlace(idx);
        }, 160 + idx * 170);
      });
    }, 1150);

    scheduleTimer(() => {
      setOperatorPhase('idle');
    }, 4200);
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
      setTrayMedicines((prev) => prev.filter((m) => m.id !== medicine.id));
      launchBoxToBag(medicine, worldPos);
    },
    [launchBoxToBag]
  );

  // One-click "Pack Bag" from contextual micro-pill above the liquid-glass dock
  const handlePackAllTray = useCallback(() => {
    setTrayMedicines((prev) => {
      if (prev.length === 0) return prev;
      prev.forEach((med, idx) => {
        const startPos = getCenteredTraySlotPosition(idx, prev.length, med.dimensions[1]);
        if (idx === 0) {
          launchBoxToBag(med, startPos);
        } else {
          scheduleTimer(() => {
            launchBoxToBag(med, startPos);
          }, idx * 120);
        }
      });
      return [];
    });
  }, [launchBoxToBag, scheduleTimer]);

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

  // New Visit -> cleanly resets visit state & tears/clears printed strip from 3D printer
  const handleConfirmAndReset = useCallback(() => {
    clearScheduledTimers();
    setCheckoutOpen(false);
    setPrinterStatus('idle');
    setCart([]);
    setTrayMedicines([]);
    setNoteText('');
    setNotePlaced(false);
    setOperatorPhase('idle');
  }, [clearScheduledTimers]);

  const handleEntranceRevealHud = useCallback(() => {
    setHudVisible(true);
  }, []);

  const handleEntranceComplete = useCallback(() => {
    setHudVisible(true);
    setEntranceSettled(true);
  }, []);

  const modalOpen = noteModalOpen || Boolean(inspectedMedicine) || checkoutOpen;

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#CFC7BA]">
      {/* Continuous Photorealistic 3D Spatial Pharmacy */}
      <PharmacyScene
        activeZone={activeZone}
        hasNote={notePlaced}
        readyToRing={notePlaced}
        bellRingSignal={bellRingSignal}
        bagBounceSignal={bagBounceSignal}
        bagItemCount={bagCount}
        printerStatus={printerStatus}
        operatorPhase={operatorPhase}
        trayMedicines={trayMedicines}
        flyingItems={flyingItems}
        modalOpen={modalOpen}
        entranceSettled={entranceSettled}
        onEntranceRevealHud={handleEntranceRevealHud}
        onEntranceComplete={handleEntranceComplete}
        onSelectZone={handleSelectZone}
        onOpenNoteModal={() => {
          soundEngine.playSoftTick(580);
          setChatOpen(false);
          setNoteModalOpen(true);
        }}
        onOpenPharmacistChat={handleOpenPharmacistChat}
        onRingBell={handleRingBell}
        onOpenCheckout={() => {
          soundEngine.playSoftTick(580);
          setChatOpen(false);
          setCheckoutOpen(true);
        }}
        onPickFromTray={handlePickFromTray}
        onInspectShelfMedicine={handleInspectShelfMedicine}
        onFlightComplete={handleFlightComplete}
      />

      {/* Liquid-Glass & Tactile Precision Hardware Navigation HUD (gently fades in on Counter arrival) */}
      <div
        data-hud-shell
        className={`pointer-events-none fixed inset-0 z-20 transition-opacity duration-700 ease-out ${
          hudVisible ? 'opacity-100' : 'opacity-0 [&_*]:!pointer-events-none'
        }`}
      >
        <HUD
          activeZone={activeZone}
          muted={muted}
          bagCount={bagCount}
          bagTotal={bagTotal}
          trayCount={trayMedicines.length}
          hasNote={notePlaced}
          noteModalOpen={noteModalOpen}
          readyToRing={notePlaced}
          chatOpen={chatOpen}
          operatorPhase={operatorPhase}
          printerStatus={printerStatus}
          onSelectZone={handleSelectZone}
          onToggleMute={handleToggleMute}
          onOpenNoteModal={() => {
            soundEngine.playSoftTick(580);
            setChatOpen(false);
            setNoteModalOpen(true);
          }}
          onToggleChat={handleToggleChat}
          onRingBell={handleRingBell}
          onPackAllTray={handlePackAllTray}
          onOpenCheckout={() => {
            soundEngine.playSoftTick(580);
            setChatOpen(false);
            setCheckoutOpen(true);
          }}
        />
      </div>

      {/* Interactive Pharmacist Concierge Panel (bottom-left portrait card) */}
      <PharmacistChatPanel
        open={chatOpen}
        isFetching={operatorPhase === 'fetching'}
        trayMedicineIds={trayMedicines.map((m) => m.id)}
        onClose={() => {
          setChatOpen(false);
          setOperatorPhase('idle');
        }}
        onUserSend={handleChatUserSend}
        onDispenseMedicine={handleDispenseFromChat}
      />

      {/* Physical Floating Consultation Clipboard Modal */}
      <NoteSlipModal
        open={noteModalOpen}
        initialNote={noteText}
        onClose={() => setNoteModalOpen(false)}
        onPlaceOnCounter={handlePlaceNoteOnCounter}
      />

      {/* Floating Shelf Product Monograph Card */}
      <ProductCardModal
        medicine={inspectedMedicine}
        onClose={() => setInspectedMedicine(null)}
        onAddToBag={handleAddFromProductCard}
      />

      {/* High-Contrast Thermal POS Receipt Checkout Modal with Live 3D Printer Sync */}
      <ReceiptModal
        open={checkoutOpen}
        items={cart}
        onClose={() => setCheckoutOpen(false)}
        onUpdateQty={handleUpdateCartQty}
        onStartPrinting={() => setPrinterStatus('printing')}
        onPrintComplete={() => setPrinterStatus('printed')}
        onConfirmAndReset={handleConfirmAndReset}
      />
    </main>
  );
}
