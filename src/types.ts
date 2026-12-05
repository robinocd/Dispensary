export type ZoneId = 'counter' | 'relief' | 'daily' | 'firstaid';

export type ShelfBayId = 'relief' | 'daily' | 'firstaid';

export interface Medicine {
  id: string;
  sku: string;
  name: string;
  genericName: string;
  dosage: string;
  form: string;
  bay: ShelfBayId;
  shelfRow: 0 | 1; // 0 = upper shelf, 1 = lower shelf
  shelfSlot: 0 | 1; // 0 = left slot, 1 = right slot
  price: number;
  keywords: string[];
  indicationSummary: string;
  description: string;
  /** Physical 3D box dimensions in meters [width, height, depth] */
  dimensions: [number, number, number];
  /** Packaging palette for luxury apothecary variety */
  palette: {
    base: string;
    band: string;
    accent: string;
    text: string;
    muted: string;
  };
}

export interface CartItem {
  medicine: Medicine;
  quantity: number;
}

export interface FlyingItem {
  uid: string;
  medicine: Medicine;
  startPos: [number, number, number];
  endPos: [number, number, number];
  startedAt: number;
  duration: number;
}

export type OperatorPhase = 'idle' | 'listening' | 'fetching' | 'presenting';

export type PrinterStatus = 'idle' | 'printing' | 'printed';
