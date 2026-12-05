# Dispensary 01

An interactive 3D spatial pharmacy experience inspired by architectural flagship apothecaries and high-craft spatial previews. Begins with a minimalist 2D architectural floorplan schematic and seamlessly transitions into a real-time 3D WebGL interior with tactile counter and shelf interactions.

## Highlights

- **2D Schematic to 3D Spatial Swoop:** Transition smoothly from a Swiss CAD floorplan into a first-person architectural room with curved Bezier camera choreography.
- **Architectural Flagship Interior:** Smoked walnut joinery, honed limestone surfaces, recessed vitrine lighting, reflective stone flooring, ambient occlusion (`N8AO`), selective bloom, and ACES Filmic tone mapping.
- **Interactive Dispensary Workflow:**
  - Inspect medicine monographs across **Relief**, **Daily Care**, and **First Aid** bays.
  - Ring the brass **Desk Bell**, submit a **Consultation Slip**, watch the pharmacist retrieve items, pack the paper bag, and print an itemized **Thermal Receipt**.
  - Subtle procedural Web Audio cues and Inter typography across both 2D UI and 3D procedural `CanvasTexture` signage.
- **Self-Contained Assets:** Compressed Draco + WebP GLB model (`public/models/pharmacist.glb`) with self-hosted Three.js Draco decoder binaries (`public/draco/`) and zero external 3D asset dependencies.

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide Icons
- **3D & Rendering:** Three.js, `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`

## Local Development

```bash
npm install
npm run dev
```

Build and preview the production bundle locally:

```bash
npm run build
npm run preview
```

## Deployment

Configured for zero-friction deployment on **Vercel** via `vercel.json` (Vite framework preset, SPA rewrites, and immutable caching for `/models/*` and `/draco/*`).

## Credits & Attribution

- **Pharmacist 3D Model:** [restore50](https://sketchfab.com/) — licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (compressed with Draco & WebP for web delivery).
