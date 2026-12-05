export type ZoneId = 'counter' | 'relief' | 'daily' | 'firstaid';

export type ShelfBayId = 'relief' | 'daily' | 'firstaid';

export interface MedicineCardTheme {
  bg: string;
  bezel: string;
  text: string;
  mode: 'dark' | 'light';
  foilTone: 'gold' | 'pearl';
  strengthShort: string;
}

export type PackagingSilhouette =
  | 'carton-double'
  | 'carton-bottle-amber'
  | 'carton-bottle-emerald'
  | 'carton-bottle-cream'
  | 'bottle-syrup'
  | 'bottle-dropper'
  | 'bottle-spray'
  | 'tin-balm'
  | 'tin-lozenge'
  | 'tube-ointment'
  | 'carton-wide';

export interface Medicine {
  id: string;
  sku: string;
  name: string;
  genericName: string;
  dosage: string;
  form: string;
  bay: ShelfBayId;
  shelfRow: 0 | 1; // 0 = upper shelf, 1 = lower shelf
  shelfSlot: 0 | 1 | 2; // 0 = left, 1 = center, 2 = right
  price: number;
  keywords: string[];
  indicationSummary: string;
  description: string;
  /** Physical 3D box dimensions in meters [width, height, depth] */
  dimensions: [number, number, number];
  /** Authentic retail silhouette companion beside the carton */
  silhouette: PackagingSilhouette;
  /** Packaging palette for luxury apothecary variety */
  palette: {
    base: string;
    band: string;
    accent: string;
    text: string;
    muted: string;
  };
  /** Collector Specimen Card dynamic per-product theme matched to 3D packaging cover */
  cardTheme: MedicineCardTheme;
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
