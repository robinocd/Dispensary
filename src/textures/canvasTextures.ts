import * as THREE from 'three';
import { Medicine } from '../types';
import { drawBrandMark } from '../utils/brandMark';

const textureCache = new Map<string, THREE.CanvasTexture>();
const INTER_FONT = '"Inter", -apple-system, BlinkMacSystemFont, sans-serif';
const textTextureRedraws: Array<() => void> = [];
let interFontsLoaded = false;

if (typeof document !== 'undefined' && 'fonts' in document) {
  const weights = [400, 500, 600, 700];
  Promise.all(weights.map((w) => document.fonts.load(`${w} 32px Inter`).catch(() => [])))
    .then(() => document.fonts.ready)
    .then(() => {
      interFontsLoaded = true;
      textTextureRedraws.forEach((redraw) => redraw());
    })
    .catch(() => {});
}

function createTextTexture(
  key: string,
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D) => void
): THREE.CanvasTexture {
  const cached = textureCache.get(key);
  if (cached) return cached;

  const [canvas, ctx] = createCanvas(width, height);
  draw(ctx);
  const tex = finalizeTexture(canvas, true);
  textureCache.set(key, tex);

  if (!interFontsLoaded) {
    textTextureRedraws.push(() => {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.textAlign = 'left';
      ctx.globalAlpha = 1;
      draw(ctx);
      ctx.restore();
      tex.needsUpdate = true;
    });
  }

  return tex;
}

function createCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  srgb = true,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  if (srgb) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  return tex;
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
}

// ============================================================================
// PROCEDURAL PBR ARCHITECTURAL MATERIAL TEXTURES (ZERO FLAT CLAY SURFACES!)
// ============================================================================

/**
 * Deep Smoked Walnut / Warm Dark Oak Wood Grain Texture (#4A3728 to #5C4533)
 * with clean, fine architectural vertical grain and subtle plank seams.
 */
export function getOakWoodTexture(repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const key = `pbr-smoked-walnut-${repeatX}x${repeatY}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const W = 512;
  const H = 512;
  const [canvas, ctx] = createCanvas(W, H);
  const rand = seededRand(3109);

  // Rich smoked walnut tonal bands (#4A3728 to #5C4533)
  const grad = ctx.createLinearGradient(0, 0, W, 0);
  grad.addColorStop(0, '#543F2E');
  grad.addColorStop(0.24, '#4A3728');
  grad.addColorStop(0.5, '#5C4533');
  grad.addColorStop(0.76, '#483526');
  grad.addColorStop(1, '#564130');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Fine architectural vertical wood grain fibers
  for (let i = 0; i < 480; i++) {
    const x = rand() * W;
    const width = 0.7 + rand() * 1.6;
    const dark = rand() > 0.35;
    ctx.strokeStyle = dark ? 'rgba(34, 22, 14, 0.22)' : 'rgba(136, 105, 76, 0.14)';
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    const sway = (rand() - 0.5) * 5;
    ctx.bezierCurveTo(x + sway, H * 0.33, x - sway, H * 0.66, x + sway * 0.4, H);
    ctx.stroke();
  }

  // Fine walnut open-pore grain flecks
  for (let i = 0; i < 2800; i++) {
    const x = rand() * W;
    const y = rand() * H;
    ctx.fillStyle = rand() > 0.4 ? 'rgba(26, 16, 10, 0.16)' : 'rgba(150, 118, 86, 0.08)';
    ctx.fillRect(x, y, 1.2, 6 + rand() * 12);
  }

  // Subtle architectural joinery plank seams
  const plankCount = 4;
  for (let p = 1; p < plankCount; p++) {
    const px = (W / plankCount) * p;
    ctx.fillStyle = 'rgba(22, 14, 9, 0.35)';
    ctx.fillRect(px, 0, 1.5, H);
    ctx.fillStyle = 'rgba(135, 104, 76, 0.14)';
    ctx.fillRect(px + 1.5, 0, 1, H);
  }

  const tex = finalizeTexture(canvas, true, repeatX, repeatY);
  textureCache.set(key, tex);
  return tex;
}

/**
 * Matching subtle Oak Wood bump/roughness map
 */
export function getOakRoughnessTexture(repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const key = `pbr-oak-rough-${repeatX}x${repeatY}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const S = 256;
  const [canvas, ctx] = createCanvas(S, S);
  ctx.fillStyle = '#9e9e9e';
  ctx.fillRect(0, 0, S, S);

  for (let i = 0; i < 600; i++) {
    const x = (i * 41) % S;
    const v = 135 + ((i * 23) % 55);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, 0, 2, S);
  }

  const tex = finalizeTexture(canvas, false, repeatX, repeatY);
  textureCache.set(key, tex);
  return tex;
}

/**
 * Honed Warm Architectural Travertine / Limestone Stone Texture (#D8D0C3 to #E2DACD)
 * with subtle horizontal sedimentary veining and organic stone mineral variation.
 */
export function getTerrazzoTexture(withGrout = false, repeatX = 2, repeatY = 2): THREE.CanvasTexture {
  const key = `pbr-honed-travertine-${withGrout ? 'tiled' : 'slab'}-${repeatX}x${repeatY}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const S = 512;
  const [canvas, ctx] = createCanvas(S, S);
  const rand = seededRand(4219);

  // Honed warm travertine stone base
  ctx.fillStyle = '#DDD5C8';
  ctx.fillRect(0, 0, S, S);

  // Soft sedimentary limestone veining bands
  for (let i = 0; i < 28; i++) {
    const y = rand() * S;
    const h = 8 + rand() * 26;
    const grad = ctx.createLinearGradient(0, y, 0, y + h);
    const tone = i % 2 === 0 ? 'rgba(182, 170, 152, 0.22)' : 'rgba(242, 236, 224, 0.24)';
    grad.addColorStop(0, 'rgba(221, 213, 200, 0)');
    grad.addColorStop(0.5, tone);
    grad.addColorStop(1, 'rgba(221, 213, 200, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, y, S, h);
  }

  // Subtle honed stone pores & fine mineral flecks
  const chipColors = ['#C8BEB0', '#B5AA9A', '#9A968D', '#E8E1D4', '#C2B7A6'];
  for (let i = 0; i < 560; i++) {
    const x = rand() * S;
    const y = rand() * S;
    const w = 1.2 + rand() * 3.4;
    const h = 0.8 + rand() * 1.8;
    ctx.fillStyle = chipColors[Math.floor(rand() * chipColors.length)];
    ctx.globalAlpha = 0.26 + rand() * 0.28;
    ctx.fillRect(x, y, w, h);
  }
  ctx.globalAlpha = 1;

  if (withGrout) {
    ctx.strokeStyle = 'rgba(130, 120, 106, 0.38)';
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, S - 2, S - 2);
    ctx.beginPath();
    ctx.moveTo(S / 2, 0);
    ctx.lineTo(S / 2, S);
    ctx.moveTo(0, S / 2);
    ctx.lineTo(S, S / 2);
    ctx.stroke();
  }

  const tex = finalizeTexture(canvas, true, repeatX, repeatY);
  textureCache.set(key, tex);
  return tex;
}

/**
 * Deeper Moody Aesop Warm Architectural Travertine / Plaster Wall Texture (#CFC7BA to #DDD6C9)
 * so recessed 3000K shelf coves & smoked walnut millwork pop with luxury editorial contrast.
 */
export function getLimewashPlasterTexture(repeatX = 3, repeatY = 2): THREE.CanvasTexture {
  const key = `pbr-aesop-travertine-${repeatX}x${repeatY}`;
  const cached = textureCache.get(key);
  if (cached) return cached;

  const S = 512;
  const [canvas, ctx] = createCanvas(S, S);
  const rand = seededRand(8831);

  ctx.fillStyle = '#D5CEC1';
  ctx.fillRect(0, 0, S, S);

  // Soft cloudy architectural lime-plaster washes (#CFC7BA to #DDD6C9)
  for (let i = 0; i < 56; i++) {
    const cx = rand() * S;
    const cy = rand() * S;
    const rx = 60 + rand() * 125;
    const ry = 40 + rand() * 90;
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    const deeper = i % 2 === 0;
    g.addColorStop(0, deeper ? 'rgba(186, 176, 160, 0.34)' : 'rgba(232, 225, 212, 0.30)');
    g.addColorStop(1, 'rgba(213, 206, 193, 0)');
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rand() * Math.PI);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Ultra-fine matte mineral texture
  for (let i = 0; i < 4200; i++) {
    const x = rand() * S;
    const y = rand() * S;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(130, 120, 104, 0.05)' : 'rgba(245, 240, 232, 0.04)';
    ctx.fillRect(x, y, 1.5, 1.5);
  }

  const tex = finalizeTexture(canvas, true, repeatX, repeatY);
  textureCache.set(key, tex);
  return tex;
}

/**
 * Subtle plaster/terrazzo micro-roughness map
 */
export function getStoneRoughnessTexture(): THREE.CanvasTexture {
  const key = 'stone-roughness-v2';
  const cached = textureCache.get(key);
  if (cached) return cached;

  const S = 256;
  const [canvas, ctx] = createCanvas(S, S);
  ctx.fillStyle = '#a8a8a8';
  ctx.fillRect(0, 0, S, S);

  const rand = seededRand(9137);
  for (let i = 0; i < 4500; i++) {
    const x = rand() * S;
    const y = rand() * S;
    const v = Math.floor(138 + rand() * 54);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = finalizeTexture(canvas, false, 6, 6);
  textureCache.set(key, tex);
  return tex;
}

// ============================================================================
// EDITORIAL COLOR-CODED APOTHECARY PACKAGING & BRAND SIGNAGE
// ============================================================================

/**
 * Draws a clean minimalist pharmaceutical form icon (capsule, tablet, dropper, spray, bandage)
 */
function drawMedicineIcon(
  ctx: CanvasRenderingContext2D,
  med: Medicine,
  cx: number,
  cy: number,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3.5;

  const formLower = med.form.toLowerCase();
  if (formLower.includes('elixir') || formLower.includes('spray') || formLower.includes('atomizer')) {
    // Minimalist droplet icon
    ctx.beginPath();
    ctx.moveTo(cx, cy - 22);
    ctx.bezierCurveTo(cx + 18, cy - 2, cx + 18, cy + 20, cx, cy + 20);
    ctx.bezierCurveTo(cx - 18, cy + 20, cx - 18, cy - 2, cx, cy - 22);
    ctx.stroke();
  } else if (formLower.includes('dressing') || formLower.includes('matte')) {
    // Minimalist pharmacy cross / sterile dressing icon
    ctx.fillRect(cx - 5, cy - 18, 10, 36);
    ctx.fillRect(cx - 18, cy - 5, 36, 10);
  } else if (formLower.includes('tablet') || formLower.includes('non-drowsy')) {
    // Scored tablet circle icon
    ctx.beginPath();
    ctx.arc(cx, cy, 19, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - 13);
    ctx.lineTo(cx + 13, cy + 13);
    ctx.stroke();
  } else {
    // Capsule pill icon (rotated 45°)
    ctx.translate(cx, cy);
    ctx.rotate(-Math.PI / 4);
    ctx.beginPath();
    ctx.roundRect(-22, -10, 44, 20, 10);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(0, 10);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Generates an ultra-crisp 768x960 human-curated Editorial Apothecary front label texture in Inter.
 */
export function getMedicineFrontTexture(med: Medicine): THREE.CanvasTexture {
  const W = 768;
  const H = 960;
  return createTextTexture(`med-front-inter-${med.id}`, W, H, (ctx) => {
    const { base, band, accent, text, muted } = med.palette;

    ctx.fillStyle = base;
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 2000; i++) {
      const x = (i * 197) % W;
      const y = (i * 353) % H;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)';
      ctx.fillRect(x, y, 2, 2);
    }

    ctx.fillStyle = band;
    ctx.fillRect(0, 0, W, 204);

    ctx.fillStyle = accent;
    ctx.fillRect(0, 204, W, 6);

    const bandLight = isLightHex(band);
    const headerFg = bandLight ? '#1E4335' : '#FAF6EE';
    const headerSub = bandLight ? 'rgba(30,67,53,0.68)' : 'rgba(250,246,238,0.75)';

    drawBrandMark(ctx, 54, 52, 32, headerFg);
    ctx.fillStyle = headerFg;
    ctx.font = `600 26px ${INTER_FONT}`;
    ctx.fillText('DISPENSARY', 98, 78);

    ctx.fillStyle = headerSub;
    ctx.font = `500 21px ${INTER_FONT}`;
    ctx.fillText(med.sku, 54, 122);

    const bayLabel = med.bay === 'relief' ? '01 RELIEF' : med.bay === 'daily' ? '02 DAILY' : '03 FIRST AID';
    ctx.fillStyle = bandLight ? 'rgba(30,67,53,0.12)' : 'rgba(255,255,255,0.16)';
    ctx.beginPath();
    ctx.roundRect(54, 144, 178, 36, 18);
    ctx.fill();
    ctx.fillStyle = headerFg;
    ctx.font = `600 18px ${INTER_FONT}`;
    ctx.fillText(bayLabel, 74, 169);

    drawMedicineIcon(ctx, med, W - 96, 102, headerFg);

    ctx.fillStyle = text;
    ctx.font = `700 64px ${INTER_FONT}`;
    const words = med.name.split(' ');
    if (words.length >= 2 && med.name.length > 13) {
      const mid = Math.ceil(words.length / 2);
      ctx.fillText(words.slice(0, mid).join(' '), 54, 314);
      ctx.fillText(words.slice(mid).join(' '), 54, 388);
    } else {
      ctx.fillText(med.name, 54, 338);
    }

    ctx.fillStyle = muted;
    ctx.font = `500 26px ${INTER_FONT}`;
    ctx.fillText(med.genericName.toUpperCase(), 54, 452);

    const baseLight = isLightHex(base);
    ctx.fillStyle = baseLight ? 'rgba(31,27,24,0.07)' : 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.roundRect(54, 494, W - 108, 76, 14);
    ctx.fill();

    ctx.fillStyle = text;
    ctx.font = `600 32px ${INTER_FONT}`;
    ctx.fillText(med.dosage, 80, 544);

    ctx.fillStyle = muted;
    ctx.font = `500 21px ${INTER_FONT}`;
    ctx.fillText('FORMULATION', 54, 636);
    ctx.fillStyle = text;
    ctx.font = `600 32px ${INTER_FONT}`;
    ctx.fillText(med.form, 54, 682);

    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.45;
    ctx.fillRect(54, 738, W - 108, 2);
    ctx.globalAlpha = 1;

    const bcX = 54;
    const bcY = 794;
    const bcH = 84;
    ctx.fillStyle = text;
    let cursor = bcX;
    const seed = med.sku.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    for (let i = 0; i < 46; i++) {
      const hash = (seed * (i + 7) * 31) % 13;
      const barW = hash < 5 ? 4 : hash < 10 ? 8 : 13;
      if (i % 2 === 0 && cursor + barW < W - 230) {
        ctx.fillRect(cursor, bcY, barW, bcH);
      }
      cursor += barW + 3;
    }

    ctx.fillStyle = text;
    ctx.font = `600 42px ${INTER_FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(`$${med.price.toFixed(2)}`, W - 54, 868);
    ctx.fillStyle = muted;
    ctx.font = `500 20px ${INTER_FONT}`;
    ctx.fillText('OTC FORMULA', W - 54, 820);
    ctx.textAlign = 'left';
  });
}

/**
 * Matching editorial color-coded side panel texture in Inter.
 */
export function getMedicineSideTexture(med: Medicine): THREE.CanvasTexture {
  const W = 384;
  const H = 768;
  return createTextTexture(`med-side-inter-${med.id}`, W, H, (ctx) => {
    const { base, band, accent, text, muted } = med.palette;

    ctx.fillStyle = base;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = band;
    ctx.fillRect(0, 0, W, 162);

    ctx.fillStyle = accent;
    ctx.fillRect(0, 162, W, 5);

    ctx.save();
    ctx.translate(W / 2, H * 0.57);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = 'center';
    ctx.fillStyle = text;
    ctx.font = `600 34px ${INTER_FONT}`;
    ctx.fillText(med.name.toUpperCase(), 0, -10);
    ctx.fillStyle = muted;
    ctx.font = `500 21px ${INTER_FONT}`;
    ctx.fillText(`${med.sku}  •  ${med.dosage}`, 0, 30);
    ctx.restore();
  });
}

/**
 * Signature Back Wall Branding: Exact Chamfered-Square Negative-Space BrandMark & DISPENSARY in Inter
 */
export function getMainPharmacySignTexture(): THREE.CanvasTexture {
  const W = 2048;
  const H = 352;
  const tex = createTextTexture('main-pharmacy-sign-brandmark-hd', W, H, (ctx) => {
    ctx.fillStyle = '#F7F3EA';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = '#C8A464';
    ctx.lineWidth = 6;
    ctx.strokeRect(16, 16, W - 32, H - 32);

    // Exact geometric chamfered-square Swiss cross mark in deep apothecary forest-charcoal (#223027)
    const markSize = 148;
    drawBrandMark(ctx, 294, (H - markSize) / 2, markSize, '#223027');

    ctx.fillStyle = '#C8A464';
    ctx.fillRect(506, 76, 4, H - 152);

    ctx.fillStyle = '#223027';
    ctx.textAlign = 'left';
    ctx.font = `600 96px ${INTER_FONT}`;
    ctx.fillText('DISPENSARY', 572, 172);

    ctx.fillStyle = '#6A6154';
    ctx.font = `500 35px ${INTER_FONT}`;
    ctx.fillText('BOTANICAL APOTHECARY  ·  RX & OTC PHARMACY', 576, 252);
  });
  tex.anisotropy = 16;
  return tex;
}

/**
 * Color-accented Botanical Bay Header Plaque (01 RELIEF, 02 DAILY CARE, 03 FIRST AID) in Inter
 */
export function getBayHeaderTexture(
  code: string,
  title: string,
  subtitle: string,
  accentColor: string
): THREE.CanvasTexture {
  const W = 896;
  const H = 160;
  return createTextTexture(`bay-header-inter-${code}-${accentColor}`, W, H, (ctx) => {
    ctx.fillStyle = '#F7F3EA';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = accentColor;
    ctx.fillRect(0, 0, W, 11);

    ctx.strokeStyle = '#DDD4C3';
    ctx.lineWidth = 2;
    ctx.strokeRect(2, 11, W - 4, H - 13);

    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.roundRect(24, 34, 96, 92, 14);
    ctx.fill();
    ctx.fillStyle = '#FAF7F0';
    ctx.textAlign = 'center';
    ctx.font = `600 42px ${INTER_FONT}`;
    ctx.fillText(code, 72, 96);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#1E2420';
    ctx.font = `600 48px ${INTER_FONT}`;
    ctx.fillText(title, 146, 86);

    ctx.fillStyle = '#71685B';
    ctx.font = `500 20px ${INTER_FONT}`;
    ctx.fillText(subtitle.toUpperCase(), 148, 122);

    ctx.fillStyle = accentColor;
    ctx.globalAlpha = 0.2;
    ctx.beginPath();
    ctx.roundRect(W - 118, 56, 88, 48, 24);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = accentColor;
    ctx.fillRect(W - 78, 66, 8, 28);
    ctx.fillRect(W - 88, 76, 28, 8);
  });
}

/**
 * Prescription Drawer Wall Column Index Header ("A–D", "E–L", "M–R", "S–Z") in Inter
 */
export function getDrawerIndexHeaderTexture(label: string, code: string): THREE.CanvasTexture {
  const W = 512;
  const H = 112;
  return createTextTexture(`drawer-index-inter-${label}-${code}`, W, H, (ctx) => {
    ctx.fillStyle = '#3B2C20';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#BFA065';
    ctx.fillRect(0, H - 4, W, 4);

    ctx.fillStyle = '#EAE2D4';
    ctx.textAlign = 'left';
    ctx.font = `600 40px ${INTER_FONT}`;
    ctx.fillText(label, 28, 69);

    ctx.fillStyle = '#BFA065';
    ctx.textAlign = 'right';
    ctx.font = `500 21px ${INTER_FONT}`;
    ctx.fillText(`RX // ${code}`, W - 28, 65);
  });
}

/**
 * Warm Cream & Brass Shelf-Edge Price Rail Tag Strip Texture in Inter
 */
export function getShelfPriceRailTexture(
  leftLabel: string,
  leftPrice: string,
  rightLabel: string,
  rightPrice: string,
  accentColor: string
): THREE.CanvasTexture {
  const W = 1024;
  const H = 64;
  return createTextTexture(`price-rail-inter-${leftLabel}-${rightLabel}-${accentColor}`, W, H, (ctx) => {
    ctx.fillStyle = '#EFE9DD';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#C8A464';
    ctx.fillRect(0, 0, W, 3);
    ctx.fillRect(0, H - 3, W, 3);

    ctx.fillStyle = '#FAF7F0';
    ctx.fillRect(120, 8, 294, 48);
    ctx.fillStyle = accentColor;
    ctx.fillRect(120, 8, 8, 48);
    ctx.strokeStyle = '#CFC5B4';
    ctx.lineWidth = 2;
    ctx.strokeRect(120, 8, 294, 48);
    ctx.fillStyle = '#1E2420';
    ctx.textAlign = 'left';
    ctx.font = `600 15px ${INTER_FONT}`;
    ctx.fillText(leftLabel.toUpperCase(), 138, 37);
    ctx.textAlign = 'right';
    ctx.fillText(leftPrice, 402, 37);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#FAF7F0';
    ctx.fillRect(610, 8, 294, 48);
    ctx.fillStyle = accentColor;
    ctx.fillRect(610, 8, 8, 48);
    ctx.strokeRect(610, 8, 294, 48);
    ctx.fillStyle = '#1E2420';
    ctx.fillText(rightLabel.toUpperCase(), 628, 37);
    ctx.textAlign = 'right';
    ctx.fillText(rightPrice, 892, 37);
  });
}

/**
 * Stylized Mini Pharmacy POS Screen Texture in Inter
 */
export function getPosScreenTexture(): THREE.CanvasTexture {
  const W = 512;
  const H = 320;
  return createTextTexture('pos-screen-inter', W, H, (ctx) => {
    ctx.fillStyle = '#151B18';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#1E4335';
    ctx.fillRect(0, 0, W, 54);

    ctx.fillStyle = '#F7F3EA';
    ctx.font = `600 15px ${INTER_FONT}`;
    ctx.fillText('+ DISPENSARY // RX TERMINAL', 22, 33);

    ctx.fillStyle = '#58C486';
    ctx.beginPath();
    ctx.arc(W - 32, 27, 6, 0, Math.PI * 2);
    ctx.fill();

    const cards = [
      { label: '01 RELIEF', val: '4 SKUs', color: '#C85A3F' },
      { label: '02 DAILY', val: '4 SKUs', color: '#D4943A' },
      { label: '03 AID', val: '4 SKUs', color: '#3D7A74' },
    ];
    cards.forEach((c, i) => {
      const x = 22 + i * 160;
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.beginPath();
      ctx.roundRect(x, 72, 148, 72, 10);
      ctx.fill();
      ctx.fillStyle = c.color;
      ctx.fillRect(x, 72, 148, 6);
      ctx.fillStyle = 'rgba(247,243,234,0.65)';
      ctx.font = `500 11px ${INTER_FONT}`;
      ctx.fillText(c.label, x + 14, 102);
      ctx.fillStyle = '#F7F3EA';
      ctx.font = `600 17px ${INTER_FONT}`;
      ctx.fillText(c.val, x + 14, 130);
    });

    const rows = [
      ['PHARMACIST', 'RPh // 01 • ON DUTY'],
      ['COUNTER 01', 'READY FOR CONSULTATION'],
      ['PRINTER', 'THERMAL ONLINE • 20.5°C'],
    ];
    rows.forEach(([k, v], i) => {
      const y = 178 + i * 42;
      ctx.fillStyle = 'rgba(255,255,255,0.045)';
      ctx.fillRect(22, y - 20, W - 44, 32);
      ctx.fillStyle = '#C8A464';
      ctx.font = `500 11px ${INTER_FONT}`;
      ctx.fillText(k, 34, y);
      ctx.fillStyle = '#EFEBE2';
      ctx.fillText(v, 160, y);
    });
  });
}

/**
 * Warm Kraft-Cream Pharmacy Paper Bag with Exact High-DPI Chamfered-Square BrandMark & Inter Print
 */
export function getPaperBagTexture(): THREE.CanvasTexture {
  const W = 1024;
  const H = 1280;
  const tex = createTextTexture('paper-bag-brandmark-hd', W, H, (ctx) => {
    ctx.fillStyle = '#EDE4D3';
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 3600; i++) {
      const x = (i * 347) % W;
      const y = (i * 587) % H;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(130, 100, 68, 0.05)' : 'rgba(255,255,255,0.04)';
      ctx.fillRect(x, y, 3, 2);
    }

    ctx.fillStyle = 'rgba(120, 96, 68, 0.14)';
    ctx.fillRect(0, 148, W, 4);

    // Exact chamfered-square negative-space mark in deep forest-charcoal (#223027)
    const markSize = 216;
    drawBrandMark(ctx, (W - markSize) / 2, 372, markSize, '#223027');

    ctx.fillStyle = '#223027';
    ctx.textAlign = 'center';
    ctx.font = `600 66px ${INTER_FONT}`;
    ctx.fillText('DISPENSARY', W / 2, 728);

    ctx.fillStyle = '#6E6354';
    ctx.font = `500 32px ${INTER_FONT}`;
    ctx.fillText('APOTHECARY · TOKYO', W / 2, 800);

    ctx.fillStyle = '#C8A464';
    ctx.fillRect(296, 868, W - 592, 5);
  });
  tex.anisotropy = 16;
  return tex;
}

/**
 * Warm Cream Consultation Note Pad texture in Inter
 */
export function getNotePadTexture(hasNote: boolean): THREE.CanvasTexture {
  const W = 512;
  const H = 640;
  return createTextTexture(`notepad-inter-${hasNote ? 'written' : 'blank'}`, W, H, (ctx) => {
    ctx.fillStyle = '#F5EFE3';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#1E4335';
    ctx.fillRect(0, 0, W, 94);

    ctx.fillStyle = '#F7F2E7';
    ctx.font = `600 22px ${INTER_FONT}`;
    ctx.fillText('+ CONSULTATION SLIP', 34, 56);

    ctx.strokeStyle = 'rgba(30, 67, 53, 0.24)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 8; i++) {
      const y = 168 + i * 54;
      ctx.beginPath();
      ctx.moveTo(34, y);
      ctx.lineTo(W - 34, y);
      ctx.stroke();
    }

    if (hasNote) {
      ctx.fillStyle = '#1E4335';
      ctx.font = `600 21px ${INTER_FONT}`;
      ctx.fillText('SYMPTOM REQUEST:', 34, 152);
      ctx.fillStyle = '#2B332E';
      ctx.font = `600 19px ${INTER_FONT}`;
      ctx.fillText('• READY FOR DISPENSE', 34, 206);
      ctx.fillText('• RING BRASS BELL', 34, 260);
      ctx.fillStyle = 'rgba(30,67,53,0.45)';
      ctx.fillRect(34, 304, 290, 6);
      ctx.fillRect(34, 358, 220, 6);
    } else {
      ctx.fillStyle = 'rgba(30, 67, 53, 0.55)';
      ctx.font = `500 19px ${INTER_FONT}`;
      ctx.fillText('WRITE SYMPTOMS...', 34, 152);
    }
  });
}

/**
 * Cream Apothecary Paper Label for Amber & Emerald Glass Pill/Elixir Bottles in Inter
 */
export function getPillBottleLabelTexture(variant: number): THREE.CanvasTexture {
  const W = 512;
  const H = 256;
  return createTextTexture(`pill-bottle-inter-${variant}`, W, H, (ctx) => {
    const accents = ['#1E4335', '#C85A3F', '#D4943A', '#2E5A88'];
    const accent = accents[variant % accents.length];

    ctx.fillStyle = '#F6F0E4';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = accent;
    ctx.fillRect(0, 0, W, 42);

    drawBrandMark(ctx, 20, 11, 20, '#FAF6EE');
    ctx.fillStyle = '#FAF6EE';
    ctx.font = `600 17px ${INTER_FONT}`;
    ctx.fillText('DISPENSARY // BOTANICAL', 48, 28);

    ctx.fillStyle = '#1E2420';
    ctx.font = `600 32px ${INTER_FONT}`;
    const titles = ['RX EXTRACT', 'TINCTURE 04', 'APOTHECARY', 'DAILY TONIC'];
    ctx.fillText(titles[variant % titles.length], 20, 108);

    ctx.fillStyle = '#71685B';
    ctx.font = `500 17px ${INTER_FONT}`;
    ctx.fillText('60 CAPSULES • SMALL BATCH', 20, 148);

    ctx.fillStyle = '#1E2420';
    for (let i = 0; i < 24; i++) {
      if (i % 2 === 0) ctx.fillRect(20 + i * 9, 182, i % 3 === 0 ? 5 : 3, 44);
    }
  });
}

/**
 * Exact 1:1 Aspect-Ratio Individual Shelf Retail Price-Tag Plaque Texture (3-Column Boutique Layout)
 * Matches a ~0.72m x 0.052m (~14:1) physical shelf plaque at ultra-high DPI (1400 x 100 px)
 * with anisotropy = 16 so Inter typography has ZERO horizontal stretching, clipping, or wrapping.
 */
export function getShelfItemPlaqueTexture(
  name: string,
  price: string,
  accentColor: string
): THREE.CanvasTexture {
  const W = 1400;
  const H = 100;
  const tex = createTextTexture(`shelf-plaque-3col-${name}-${price}`, W, H, (ctx) => {
    // Matte warm-ivory retail label plaque (#F4EFE5)
    ctx.fillStyle = '#F4EFE5';
    ctx.fillRect(0, 0, W, H);

    // Subtle hairline recessed top & bottom architectural trim
    ctx.fillStyle = 'rgba(27, 25, 23, 0.14)';
    ctx.fillRect(0, 0, W, 3);
    ctx.fillRect(0, H - 3, W, 3);

    // Crisp category color accent bar on the left
    ctx.fillStyle = accentColor;
    ctx.fillRect(24, 22, 16, H - 44);

    // Left-aligned uppercase product name in crisp Inter (sized cleanly so long names never collide)
    ctx.fillStyle = '#1B1917';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    const fontSize = name.length > 16 ? 38 : 42;
    ctx.font = `600 ${fontSize}px ${INTER_FONT}`;
    ctx.fillText(name.toUpperCase(), 62, H / 2 + 2);

    // Right-aligned tabular price in crisp Inter
    ctx.fillStyle = '#4A453E';
    ctx.textAlign = 'right';
    ctx.font = `500 40px ${INTER_FONT}`;
    ctx.fillText(price, W - 30, H / 2 + 2);
  });
  tex.anisotropy = 16;
  return tex;
}

/**
 * Crisp Printed Thermal Receipt Paper Strip Texture for the 3D Counter Thermal Printer
 */
export function getThermalPaperStripTexture(): THREE.CanvasTexture {
  const W = 256;
  const H = 512;
  return createTextTexture('thermal-paper-strip-inter', W, H, (ctx) => {
    ctx.fillStyle = '#FAF8F2';
    ctx.fillRect(0, 0, W, H);

    // Exact chamfered-square brand mark at top of 3D printed receipt strip
    drawBrandMark(ctx, W / 2 - 14, 20, 28, '#181817');

    ctx.textAlign = 'center';
    ctx.font = `600 15px ${INTER_FONT}`;
    ctx.fillText('DISPENSARY', W / 2, 68);
    ctx.fillStyle = '#6E6B64';
    ctx.font = `500 10px ${INTER_FONT}`;
    ctx.fillText('TOKYO · OTC RECEIPT', W / 2, 86);

    // Dashed rules
    ctx.strokeStyle = 'rgba(20, 20, 19, 0.28)';
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(22, 106);
    ctx.lineTo(W - 22, 106);
    ctx.moveTo(22, 296);
    ctx.lineTo(W - 22, 296);
    ctx.stroke();
    ctx.setLineDash([]);

    // Printed itemized line bars
    ctx.textAlign = 'left';
    const rows = [132, 166, 200, 234, 268];
    rows.forEach((y, i) => {
      ctx.fillStyle = 'rgba(24, 24, 23, 0.78)';
      ctx.fillRect(24, y, 108 + (i % 3) * 18, 6);
      ctx.fillStyle = 'rgba(24, 24, 23, 0.35)';
      ctx.fillRect(24, y + 12, 68 + (i % 2) * 20, 4);
      ctx.fillStyle = 'rgba(24, 24, 23, 0.82)';
      ctx.fillRect(W - 64, y, 40, 6);
    });

    // Total & PAID stamp
    ctx.fillStyle = '#181817';
    ctx.fillRect(24, 316, 72, 9);
    ctx.fillRect(W - 76, 316, 52, 9);

    ctx.strokeStyle = '#1E4335';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(58, 352, W - 116, 34);
    ctx.fillStyle = '#1E4335';
    ctx.textAlign = 'center';
    ctx.font = `700 13px ${INTER_FONT}`;
    ctx.fillText('PAID · PRINTED', W / 2, 374);

    // Crisp barcode at bottom of strip
    ctx.fillStyle = '#181817';
    for (let i = 0; i < 34; i++) {
      const w = (i * 5 + 1) % 3 === 0 ? 4 : 2;
      if (i % 2 === 0) ctx.fillRect(36 + i * 5.4, 412, w, 54);
    }
  });
}
