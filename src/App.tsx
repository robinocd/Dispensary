import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PharmacyScene } from './scene/PharmacyScene';
import { HUD } from './components/HUD';
import { NoteSlipModal } from './components/NoteSlipModal';
import { PharmacistChatPanel } from './components/PharmacistChatPanel';
import { ProductCardModal } from './components/ProductCardModal';
import { ReceiptModal } from './components/ReceiptModal';
import { matchMedicinesFromNote } from './data/medicines';
import { getShelfMedicineWorldTransform, PROPS } from './scene/layout';
import { soundEngine } from './audio/soundEngine';
import { CartItem, FlyingItem, Medicine, OperatorPhase, PrinterStatus, ZoneId } from './types';

export default function App() {
  // Launches directly into 3D First-Person Counter View
  const [activeZone, setActiveZone] = useState<ZoneId>('counter');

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
      setOperatorCaption(`Retrieving ${medicine.name} from the dispensary.`);

      scheduleTimer(() => {
        setTrayMedicines((prev) =>
          prev.some((m) => m.id === medicine.id) ? prev : [...prev, medicine]
        );
        soundEngine.playTrayPlace(0);
        setOperatorPhase('presenting');
        setOperatorCaption(`${medicine.name} is ready on the tray — click to pack into your bag.`);
      }, 950);

      scheduleTimer(() => {
        setOperatorPhase('idle');
      }, 3400);

      scheduleTimer(() => {
        setOperatorCaption((curr) =>
          curr === `${medicine.name} is ready on the tray — click to pack into your bag.`
            ? null
            : curr
        );
      }, 5400);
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
    setOperatorCaption('Thank you for visiting Dispensary 01. Stay well.');
    scheduleTimer(() => setOperatorCaption(null), 3500);
  }, [clearScheduledTimers, scheduleTimer]);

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

      {/* Ultra-Clean Floating HUD */}
      <HUD
        activeZone={activeZone}
        muted={muted}
        bagCount={bagCount}
        bagTotal={bagTotal}
        hasNote={notePlaced}
        readyToRing={notePlaced}
        chatOpen={chatOpen}
        operatorPhase={operatorPhase}
        operatorCaption={operatorCaption}
        onSelectZone={handleSelectZone}
        onToggleMute={handleToggleMute}
        onOpenNoteModal={() => {
          soundEngine.playSoftTick(580);
          setChatOpen(false);
          setNoteModalOpen(true);
        }}
        onToggleChat={handleToggleChat}
        onRingBell={handleRingBell}
        onOpenCheckout={() => {
          soundEngine.playSoftTick(580);
          setChatOpen(false);
          setCheckoutOpen(true);
        }}
      />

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
