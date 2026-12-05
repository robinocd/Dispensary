# Dispensary

An interactive 3D spatial apothecary experience inspired by Swiss and Japanese flagship pharmacies, built with real-time WebGL, architectural lighting, and tactile counter and shelf workflows.

## Highlights

- **Cinematic Entrance & Architectural Interior:** Opens outside a smoked-walnut and anodized-bronze apothecary entrance portal and smoothly glides straight into the reception counter. Features smoked walnut prescription drawers, honed limestone surfaces, reflective stone flooring, ambient occlusion (`N8AO`), selective bloom, and ACES Filmic tone mapping.
- **Curated Apothecary Shelves (18 Interactive OTC Products):** Browse **01 Relief**, **02 Daily Care**, and **03 First Aid** recessed vitrines with smooth Bezier camera choreography, damped drag-to-look, vector Inter fascia signage, and interactive **3D-Tilting Collector Specimen Cards**.
- **Tactile Counter Service Workflow:**
  - Consult the standing 3D pharmacist via the bottom-left **Portrait Concierge** (`Ask Pharmacist`).
  - Write symptoms on the smoked-walnut **Consultation Clipboard** (`Write Note`), ring the brass **Desk Bell**, collect dispensed items from the brass serving tray into the pharmacy paper bag, and print an itemized receipt on the live 3D **Thermal Printer**.
  - Procedural Web Audio cues and unified geometric `BrandMark` identity across 2D UI, 3D `CanvasTexture` signage, and adaptive SVG favicon.
- **Zero-CDN Self-Contained Assets:** Draco + WebP compressed pharmacist GLB (`public/models/pharmacist.glb`), Classic Silver 24-inch iMac GLB (`public/models/imac_2021.glb`), self-hosted Three.js Draco decoder binaries (`public/draco/`), and self-hosted Inter WOFF fonts (`public/fonts/`).

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide Icons
- **3D & Rendering:** Three.js, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`

## Local Setup

```bash
npm install
npm run dev
```

Build and preview the production bundle locally:

```bash
npm run build
npm run preview
```

## Vercel Deployment

Preconfigured for zero-friction deployment on **Vercel** via `vercel.json`:

- Vite framework preset (`npm run build` -> `dist/`)
- SPA fallback rewrites preserving static asset routes (`/assets/*`, `/models/*`, `/draco/*`, `/fonts/*`, `/favicon.svg`)
- Immutable caching and explicit MIME headers for `.glb`, `.wasm`, and `.woff` assets

## Credits & Attribution

- **Pharmacist 3D Model:** [restore50](https://sketchfab.com/) — licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (optimized with Draco & WebP for web delivery).
- **24-inch iMac 3D Model:** [harshidkannan](https://sketchfab.com/) (re-finished in Classic Silver anodized aluminum for the apothecary counter).
