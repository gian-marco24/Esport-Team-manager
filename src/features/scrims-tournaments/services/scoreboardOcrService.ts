import { createWorker, PSM } from 'tesseract.js';
import {
  valorantApiService,
  type ValorantAgent,
  FALLBACK_VALORANT_MAPS,
  FALLBACK_VALORANT_AGENTS,
} from '../../../services/valorantApiService';
import type { MatchPlayerStats } from '../types';
import type { TeamMember } from '../../teams/types';

export interface ParsedScoreboardResult {
  mapName?: string;
  teamScore?: number;
  opponentScore?: number;
  outcome?: 'win' | 'loss' | 'draw';
  players: MatchPlayerStats[];
  detectedMapConfidence?: number;
  rawText?: string;
}

interface AgentColorSignature {
  name: string;
  top: [number, number, number];
  center: [number, number, number];
  bottom: [number, number, number];
  overall: [number, number, number];
}

// Offline fallback signatures (used only if official displayIcon templates fail to load)
const AGENT_SIGNATURES: AgentColorSignature[] = [
  { name: 'Cypher', top: [135, 139, 135], center: [75, 92, 92], bottom: [111, 114, 110], overall: [107, 115, 112] },
  { name: 'Astra', top: [76, 57, 51], center: [107, 79, 68], bottom: [101, 82, 95], overall: [94, 71, 68] },
  { name: 'Raze', top: [132, 112, 94], center: [131, 102, 88], bottom: [95, 75, 65], overall: [122, 99, 85] },
  { name: 'Fade', top: [118, 103, 103], center: [130, 106, 102], bottom: [104, 97, 101], overall: [119, 102, 102] },
  { name: 'Sova', top: [156, 134, 124], center: [162, 145, 136], bottom: [164, 158, 146], overall: [160, 144, 134] },
  { name: 'Breach', top: [133, 104, 90], center: [128, 98, 79], bottom: [90, 59, 45], overall: [120, 90, 75] },
  { name: 'Yoru', top: [79, 80, 106], center: [103, 98, 117], bottom: [61, 76, 108], overall: [83, 86, 110] },
  { name: 'Omen', top: [88, 91, 153], center: [62, 83, 135], bottom: [47, 54, 91], overall: [68, 79, 131] },
  { name: 'Neon', top: [40, 62, 127], center: [56, 93, 146], bottom: [90, 89, 101], overall: [58, 80, 127] },
  { name: 'Waylay', top: [70, 96, 96], center: [109, 120, 118], bottom: [140, 115, 96], overall: [101, 109, 104] },
  { name: 'Phoenix', top: [120, 85, 55], center: [130, 90, 65], bottom: [140, 110, 75], overall: [130, 95, 65] },
  { name: 'Chamber', top: [139, 113, 103], center: [137, 103, 96], bottom: [121, 97, 93], overall: [133, 105, 98] },
  { name: 'Skye', top: [129, 107, 84], center: [144, 101, 89], bottom: [107, 81, 77], overall: [128, 98, 84] },
  { name: 'Killjoy', top: [80, 76, 57], center: [119, 90, 71], bottom: [81, 77, 54], overall: [94, 81, 61] },
  { name: 'Sage', top: [120, 105, 105], center: [130, 110, 105], bottom: [100, 95, 100], overall: [120, 105, 105] },
  { name: 'Jett', top: [155, 150, 145], center: [145, 125, 110], bottom: [110, 95, 85], overall: [138, 123, 113] },
  { name: 'Brimstone', top: [175, 135, 75], center: [118, 79, 53], bottom: [88, 84, 72], overall: [124, 99, 67] },
  { name: 'Viper', top: [141, 132, 128], center: [86, 77, 83], bottom: [93, 85, 80], overall: [109, 100, 99] },
  { name: 'Reyna', top: [95, 45, 115], center: [110, 55, 100], bottom: [70, 40, 80], overall: [90, 50, 98] },
  { name: 'Gekko', top: [110, 155, 60], center: [135, 130, 85], bottom: [80, 90, 60], overall: [110, 125, 70] },
  { name: 'KAY/O', top: [70, 110, 140], center: [60, 120, 150], bottom: [60, 80, 100], overall: [65, 100, 130] },
  { name: 'Deadlock', top: [150, 140, 120], center: [135, 115, 105], bottom: [85, 90, 95], overall: [120, 115, 105] },
  { name: 'Iso', top: [60, 55, 70], center: [120, 100, 95], bottom: [65, 55, 80], overall: [80, 70, 80] },
  { name: 'Clove', top: [150, 100, 140], center: [140, 110, 110], bottom: [100, 70, 110], overall: [130, 95, 120] },
  { name: 'Vyse', top: [110, 110, 120], center: [120, 115, 125], bottom: [80, 75, 85], overall: [100, 100, 110] },
  { name: 'Tejo', top: [120, 110, 90], center: [140, 120, 100], bottom: [90, 80, 70], overall: [110, 100, 85] },
];

const AGENT_TEMPLATE_SIZE = 24;
const AGENT_TEMPLATE_ALPHA_THRESHOLD = 160;
const AGENT_MATCH_CONFIDENCE_THRESHOLD = 0.45;

interface AgentIconTemplate {
  agent: ValorantAgent;
  rgba: Uint8ClampedArray;
  opaqueOffsets: Int32Array;
  meanR: number;
  meanG: number;
  meanB: number;
  denR: number;
  denG: number;
  denB: number;
}

let cachedAgentTemplates: AgentIconTemplate[] | null = null;
let pendingTemplatesPromise: Promise<AgentIconTemplate[]> | null = null;

function colorDist(c1: [number, number, number], c2: [number, number, number]): number {
  const dr = c1[0] - c2[0];
  const dg = c1[1] - c2[1];
  const db = c1[2] - c2[2];
  return Math.sqrt(dr * dr + dg * dg + db * db);
}

// Determine if a row belongs to friendly team (Cyan / Teal / Blue / Gold) vs Enemy (Red)
function isFriendlyRow(r: number, g: number, b: number): boolean {
  // Red enemy row check:
  if (r > g + 14 && r > b + 10 && r >= 65 && g < 60) {
    return false;
  }
  // Cyan / Teal / Blue teammates:
  if (g >= 55 && g > r + 14 && b > r + 14) {
    return true;
  }
  // Gold / Yellowish self player:
  if (g >= 58 && r >= 58 && Math.abs(r - g) <= 15 && r > b + 2) {
    return true;
  }
  // General fallback: Green is elevated and not dominated by Red
  if (g >= 60 && r - g < 12) {
    return true;
  }
  return false;
}

// Leetspeak normalization to match in-game styling (e.g. Wi7SaN -> witsan)
function normalizeLeet(str: string): string {
  return str
    .toLowerCase()
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/8/g, 'b')
    .replace(/[^a-z0-9]/g, '');
}

// Levenshtein distance for fuzzy matching player nicks and map names
function similarity(s1: string, s2: string): number {
  const longer = s1.length > s2.length ? s1.toLowerCase() : s2.toLowerCase();
  const shorter = s1.length > s2.length ? s2.toLowerCase() : s1.toLowerCase();
  if (longer.length === 0) return 1.0;
  if (longer.includes(shorter) || shorter.includes(longer)) return 0.88;

  const costs: number[] = [];
  for (let i = 0; i <= longer.length; i++) {
    let lastValue = i;
    for (let j = 0; j <= shorter.length; j++) {
      if (i === 0) costs[j] = j;
      else if (j > 0) {
        let newValue = costs[j - 1];
        if (longer.charAt(i - 1) !== shorter.charAt(j - 1)) {
          newValue = Math.min(Math.min(newValue, lastValue), costs[j]) + 1;
        }
        costs[j - 1] = lastValue;
        lastValue = newValue;
      }
    }
    if (i > 0) costs[shorter.length] = lastValue;
  }
  return (longer.length - costs[shorter.length]) / longer.length;
}

// Clean Premier tag prefix (e.g., "UG | KimiFPS", "UCT | Maxi", "[UG] Witsan")
function cleanPremierPrefix(rawNick: string): string {
  let cleaned = rawNick.replace(/[\n\r]/g, '').trim();
  cleaned = cleaned.replace(/^[|\[\]\(\)\.\s_—-]+/, '');

  const tagMatch = cleaned.match(/^(?:[A-Za-z0-9]{2,4})\s*[|:;—\-_/\\]\s*(.+)$/i);
  if (tagMatch) {
    cleaned = tagMatch[1].trim();
  }

  return cleaned.replace(/^[|\[\]\(\)\.\s_—-]+/, '').trim();
}

// Helper to load image to HTMLImageElement
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
}

// Load an image URL safely with CORS, bypassing any non-CORS <img> disk cache entries
async function loadCorsBitmapOrImage(url: string): Promise<ImageBitmap | HTMLImageElement> {
  const sep = url.includes('?') ? '&' : '?';
  const corsUrl = `${url}${sep}ocr=1`;

  const response = await fetch(corsUrl, { mode: 'cors' });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  const blob = await response.blob();

  if (typeof createImageBitmap === 'function') {
    return createImageBitmap(blob);
  }

  const objectUrl = URL.createObjectURL(blob);
  try {
    return await loadImage(objectUrl);
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

// Build and cache 24x24 RGBA templates from official Valorant agent displayIcon PNGs
async function getAgentIconTemplates(agentList: ValorantAgent[]): Promise<AgentIconTemplate[]> {
  const sourceAgents = agentList.length > 0 ? agentList : FALLBACK_VALORANT_AGENTS;
  if (cachedAgentTemplates && cachedAgentTemplates.length >= sourceAgents.length) {
    return cachedAgentTemplates;
  }
  if (pendingTemplatesPromise) {
    return pendingTemplatesPromise;
  }

  pendingTemplatesPromise = (async () => {
    const canvas = document.createElement('canvas');
    canvas.width = AGENT_TEMPLATE_SIZE;
    canvas.height = AGENT_TEMPLATE_SIZE;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return [];

    const results = await Promise.allSettled(
      sourceAgents
        .filter((a) => Boolean(a.displayIcon))
        .map(async (agent) => {
          const iconImg = await loadCorsBitmapOrImage(agent.displayIcon);
          return { agent, iconImg };
        })
    );

    const templates: AgentIconTemplate[] = [];
    for (const res of results) {
      if (res.status !== 'fulfilled') continue;
      const { agent, iconImg } = res.value;
      try {
        ctx.clearRect(0, 0, AGENT_TEMPLATE_SIZE, AGENT_TEMPLATE_SIZE);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(iconImg, 0, 0, AGENT_TEMPLATE_SIZE, AGENT_TEMPLATE_SIZE);
        if ('close' in iconImg && typeof iconImg.close === 'function') {
          iconImg.close();
        }
        const rgba = new Uint8ClampedArray(
          ctx.getImageData(0, 0, AGENT_TEMPLATE_SIZE, AGENT_TEMPLATE_SIZE).data
        );

        const offsets: number[] = [];
        let sumR = 0, sumG = 0, sumB = 0;
        for (let i = 0; i < rgba.length; i += 4) {
          if (rgba[i + 3] > AGENT_TEMPLATE_ALPHA_THRESHOLD) {
            offsets.push(i);
            sumR += rgba[i];
            sumG += rgba[i + 1];
            sumB += rgba[i + 2];
          }
        }
        if (offsets.length < 20) continue;

        const count = offsets.length;
        const meanR = sumR / count;
        const meanG = sumG / count;
        const meanB = sumB / count;
        let denR = 0, denG = 0, denB = 0;
        for (let k = 0; k < count; k++) {
          const idx = offsets[k];
          const dr = rgba[idx] - meanR;
          const dg = rgba[idx + 1] - meanG;
          const db = rgba[idx + 2] - meanB;
          denR += dr * dr;
          denG += dg * dg;
          denB += db * db;
        }

        templates.push({
          agent,
          rgba,
          opaqueOffsets: new Int32Array(offsets),
          meanR,
          meanG,
          meanB,
          denR,
          denG,
          denB,
        });
      } catch {
        // Ignore tainted or unreadable icon
      }
    }

    if (templates.length > 0) {
      cachedAgentTemplates = templates;
    }
    pendingTemplatesPromise = null;
    return templates;
  })();

  return pendingTemplatesPromise;
}

// Compute alpha-masked Normalized Cross-Correlation minus normalized RMSE against an agent template
function scoreCropAgainstTemplate(cropRgba: Uint8ClampedArray, tmpl: AgentIconTemplate): number {
  const offsets = tmpl.opaqueOffsets;
  const count = offsets.length;
  if (count < 20) return -1;

  let sumCr = 0, sumCg = 0, sumCb = 0;
  for (let k = 0; k < count; k++) {
    const idx = offsets[k];
    sumCr += cropRgba[idx];
    sumCg += cropRgba[idx + 1];
    sumCb += cropRgba[idx + 2];
  }
  const mCr = sumCr / count;
  const mCg = sumCg / count;
  const mCb = sumCb / count;

  const tmplRgba = tmpl.rgba;
  let numR = 0, denCr = 0;
  let numG = 0, denCg = 0;
  let numB = 0, denCb = 0;
  let sqDiff = 0;

  for (let k = 0; k < count; k++) {
    const idx = offsets[k];
    const cr = cropRgba[idx];
    const cg = cropRgba[idx + 1];
    const cb = cropRgba[idx + 2];
    const tr = tmplRgba[idx];
    const tg = tmplRgba[idx + 1];
    const tb = tmplRgba[idx + 2];

    const drC = cr - mCr;
    const dgC = cg - mCg;
    const dbC = cb - mCb;
    const drT = tr - tmpl.meanR;
    const dgT = tg - tmpl.meanG;
    const dbT = tb - tmpl.meanB;

    numR += drC * drT;
    denCr += drC * drC;
    numG += dgC * dgT;
    denCg += dgC * dgC;
    numB += dbC * dbT;
    denCb += dbC * dbC;

    const rDiff = cr - tr;
    const gDiff = cg - tg;
    const bDiff = cb - tb;
    sqDiff += (rDiff * rDiff + gDiff * gDiff + bDiff * bDiff) / 3;
  }

  const nccR = numR / (Math.sqrt(denCr * tmpl.denR) + 1e-6);
  const nccG = numG / (Math.sqrt(denCg * tmpl.denG) + 1e-6);
  const nccB = numB / (Math.sqrt(denCb * tmpl.denB) + 1e-6);
  const ncc = (nccR + nccG + nccB) / 3;
  const rmse = Math.sqrt(sqDiff / count) / 255;

  return ncc - rmse * 0.45;
}

// Detect Valorant Agent using official displayIcon template matching with sub-pixel/alignment tolerance
function detectAgentWithTemplates(
  img: HTMLImageElement,
  cropX: number,
  cropY: number,
  iconSize: number,
  imgW: number,
  imgH: number,
  templates: AgentIconTemplate[]
): { agentName: string; agentIcon?: string; confidence: number } | null {
  if (templates.length === 0 || iconSize < 6) return null;

  const canvas = document.createElement('canvas');
  canvas.width = AGENT_TEMPLATE_SIZE;
  canvas.height = AGENT_TEMPLATE_SIZE;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const shiftStep = Math.max(1, Math.round(imgH / 540));
  const shifts: Array<[number, number]> = [
    [0, 0],
    [-shiftStep, 0],
    [shiftStep, 0],
    [0, -shiftStep],
    [0, shiftStep],
  ];

  let bestTemplate: AgentIconTemplate | null = null;
  let bestScore = -Infinity;

  for (const [dx, dy] of shifts) {
    const sx = Math.max(0, Math.min(imgW - iconSize, cropX + dx));
    const sy = Math.max(0, Math.min(imgH - iconSize, cropY + dy));

    ctx.clearRect(0, 0, AGENT_TEMPLATE_SIZE, AGENT_TEMPLATE_SIZE);
    ctx.drawImage(img, sx, sy, iconSize, iconSize, 0, 0, AGENT_TEMPLATE_SIZE, AGENT_TEMPLATE_SIZE);
    const cropRgba = ctx.getImageData(0, 0, AGENT_TEMPLATE_SIZE, AGENT_TEMPLATE_SIZE).data;

    for (const tmpl of templates) {
      const score = scoreCropAgainstTemplate(cropRgba, tmpl);
      if (score > bestScore) {
        bestScore = score;
        bestTemplate = tmpl;
      }
    }
  }

  if (!bestTemplate) return null;

  return {
    agentName: bestTemplate.agent.displayName,
    agentIcon: bestTemplate.agent.displayIcon,
    confidence: bestScore,
  };
}

// Offline fallback: detect agent using RGB strip signatures
function detectAgentFallbackRgb(
  img: HTMLImageElement,
  cropX: number,
  cropY: number,
  cropW: number,
  cropH: number,
  agentList: ValorantAgent[]
): { agentName: string; agentIcon?: string; confidence: number } | null {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, cropW);
  canvas.height = Math.max(1, cropH);
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.drawImage(img, cropX, cropY, cropW, cropH, 0, 0, canvas.width, canvas.height);
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;

  function getAvg(x1: number, y1: number, x2: number, y2: number): [number, number, number] {
    let r = 0, g = 0, b = 0, count = 0;
    for (let y = y1; y <= y2; y++) {
      for (let x = x1; x <= x2; x++) {
        const idx = (y * canvas.width + x) * 4;
        r += imgData[idx];
        g += imgData[idx + 1];
        b += imgData[idx + 2];
        count++;
      }
    }
    return [
      Math.round(r / Math.max(1, count)),
      Math.round(g / Math.max(1, count)),
      Math.round(b / Math.max(1, count)),
    ];
  }

  const ix1 = 3;
  const ix2 = Math.max(ix1, canvas.width - 3);
  const topH = Math.round(canvas.height * 0.33);
  const midH = Math.round(canvas.height * 0.33);

  const feat = {
    top: getAvg(ix1, 1, ix2, topH),
    center: getAvg(ix1, topH + 1, ix2, topH + midH),
    bottom: getAvg(ix1, topH + midH + 1, ix2, canvas.height - 1),
    overall: getAvg(ix1, 1, ix2, canvas.height - 1),
  };

  let bestName: string | null = null;
  let minDist = Infinity;

  for (const sig of AGENT_SIGNATURES) {
    const totalDist =
      colorDist(feat.top, sig.top) * 1.2 +
      colorDist(feat.center, sig.center) * 1.3 +
      colorDist(feat.bottom, sig.bottom) * 1.0 +
      colorDist(feat.overall, sig.overall) * 1.0;

    if (totalDist < minDist) {
      minDist = totalDist;
      bestName = sig.name;
    }
  }

  if (!bestName) return null;

  const matchedAgent =
    agentList.find((a) => a.displayName.toLowerCase() === bestName?.toLowerCase()) ||
    FALLBACK_VALORANT_AGENTS.find((a) => a.displayName.toLowerCase() === bestName?.toLowerCase());

  return {
    agentName: matchedAgent ? matchedAgent.displayName : bestName,
    agentIcon: matchedAgent?.displayIcon,
    confidence: Math.max(0, 1 - minDist / 400),
  };
}

// Helper to convert crop to canvas data URL with contrast enhancement
function cropToDataUrl(
  img: HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  scale = 2,
  enhanceContrast = true
): string {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(sw * scale));
  canvas.height = Math.max(1, Math.round(sh * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);

  if (enhanceContrast) {
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const avg = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      const factor = 1.8;
      const adjusted = Math.min(255, Math.max(0, factor * (avg - 60)));
      d[i] = adjusted;
      d[i + 1] = adjusted;
      d[i + 2] = adjusted;
    }
    ctx.putImageData(imgData, 0, 0);
  }

  return canvas.toDataURL('image/png');
}

// Soft-inverted grayscale score banner processor (isolates bright red, teal & white text cleanly on white bg)
function cropScoreBannerToDataUrl(
  img: HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  scale = 3
): string {
  const rawW = Math.max(1, Math.round(sw));
  const rawH = Math.max(1, Math.round(sh));

  // Step 1: Extract raw pixels and compute clean anti-aliased dark-on-white grayscale
  const rawCanvas = document.createElement('canvas');
  rawCanvas.width = rawW;
  rawCanvas.height = rawH;
  const rawCtx = rawCanvas.getContext('2d');
  if (!rawCtx) return '';

  rawCtx.drawImage(img, sx, sy, sw, sh, 0, 0, rawW, rawH);
  const imgData = rawCtx.getImageData(0, 0, rawW, rawH);
  const d = imgData.data;

  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];

    const redSig = Math.max(0, r - Math.max(g, b));
    const tealSig = Math.max(0, Math.min(g, b * 1.15) - r);
    const whiteSig = Math.min(r, g, b);

    const colorNorm = Math.max(0, Math.min(1, (Math.max(redSig, tealSig) - 35) / 100));
    const whiteNorm = Math.max(0, Math.min(1, (whiteSig - 110) / 100));
    const ink = Math.max(colorNorm, whiteNorm);
    const val = Math.round(255 * (1 - ink));

    d[i] = val;
    d[i + 1] = val;
    d[i + 2] = val;
    d[i + 3] = 255;
  }
  rawCtx.putImageData(imgData, 0, 0);

  // Step 2: Upscale smoothly and add white border padding for Tesseract
  const pad = 16;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = Math.round(rawW * scale) + pad * 2;
  outCanvas.height = Math.round(rawH * scale) + pad * 2;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) return '';

  outCtx.fillStyle = '#ffffff';
  outCtx.fillRect(0, 0, outCanvas.width, outCanvas.height);
  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = 'high';
  outCtx.drawImage(rawCanvas, 0, 0, rawW, rawH, pad, pad, Math.round(rawW * scale), Math.round(rawH * scale));

  return outCanvas.toDataURL('image/png');
}

// Parse valid Valorant round scores (0..30) from score banner text, tolerating common digit OCR glitches
function extractRoundScoresFromText(rawText: string): [number, number] | null {
  const cleaned = rawText.replace(/[\n\r]+/g, ' ').trim();
  if (!cleaned) return null;

  // First try direct integer extraction
  const direct = cleaned.match(/\b\d{1,2}\b/g)?.map(Number).filter((n) => n >= 0 && n <= 30) || [];
  if (direct.length >= 2) {
    return [direct[0], direct[direct.length - 1]];
  }

  // Fallback: normalize digit-like tokens at the edges (e.g. "I3" -> "13", "O" -> "0")
  const tokens = cleaned.split(/\s+/).filter(Boolean);
  const parsedNums: number[] = [];
  for (const tok of tokens) {
    // Skip outcome words (VICTORIA, DERROTA, EMPATE, VICTORY, DEFEAT, DRAW)
    if (/^[A-Za-z]{4,}$/.test(tok)) continue;
    const norm = tok
      .replace(/[lI|!]/g, '1')
      .replace(/[oO]/g, '0')
      .replace(/[sS]/g, '5')
      .replace(/[zZ]/g, '2')
      .replace(/B/g, '8')
      .replace(/[^0-9]/g, '');
    if (norm.length >= 1 && norm.length <= 2) {
      const val = Number(norm);
      if (!Number.isNaN(val) && val >= 0 && val <= 30) {
        parsedNums.push(val);
      }
    }
  }

  if (parsedNums.length >= 2) {
    return [parsedNums[0], parsedNums[parsedNums.length - 1]];
  }

  return null;
}

// Parse KDA / stats OCR text safely: treat spaced slash-like characters as separators BEFORE digit normalization
function parseStatsNumbers(rawText: string): number[] {
  const cleaned = rawText
    .replace(/[\n\r]+/g, ' ')
    .replace(/\s+[\/\\|lI!]\s+/g, ' ')
    .replace(/[\/\\]/g, ' ')
    .replace(/[oO]/g, '0')
    .replace(/[zZ]/g, '2')
    .replace(/[sS]/g, '5')
    .replace(/[lI|]/g, '1');
  return cleaned.match(/\d+/g)?.map(Number) || [];
}

// Crop KDA column and physically erase the two '/' slash clusters ([K, /, D, /, A]) so '/' is never read as 1 or 7
function cropSlashErasedKdaToDataUrl(
  img: HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  scale = 3
): string {
  const w = Math.max(1, Math.round(sw));
  const h = Math.max(1, Math.round(sh));

  const rawCanvas = document.createElement('canvas');
  rawCanvas.width = w;
  rawCanvas.height = h;
  const rawCtx = rawCanvas.getContext('2d');
  if (!rawCtx) return '';

  rawCtx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
  const imgData = rawCtx.getImageData(0, 0, w, h);
  const d = imgData.data;

  // Estimate row background luminance from top & bottom edges
  let bgSum = 0;
  let bgCount = 0;
  const sampleYs = [0, 1, h - 2, h - 1].filter((y) => y >= 0 && y < h);
  for (let x = 0; x < w; x++) {
    for (const y of sampleYs) {
      const idx = (y * w + x) * 4;
      bgSum += 0.299 * d[idx] + 0.587 * d[idx + 1] + 0.114 * d[idx + 2];
      bgCount++;
    }
  }
  const bgLum = bgSum / Math.max(1, bgCount);

  const gray = new Uint8ClampedArray(w * h);
  const colInk = new Int32Array(w);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      const lum = 0.299 * d[idx] + 0.587 * d[idx + 1] + 0.114 * d[idx + 2];
      const norm = Math.max(0, Math.min(1, (lum - (bgLum + 18)) / 95));
      gray[y * w + x] = Math.round(255 * norm);
      if (norm > 0.25 && y >= 2 && y <= h - 3) {
        colInk[x]++;
      }
    }
  }

  // Find horizontal ink clusters separated by the wider gap around '/'
  const gapThresh = Math.max(3, Math.round(h * 0.14));
  const clusters: Array<{ x1: number; x2: number }> = [];
  let inCluster = false;
  let start = 0;
  let gap = 0;
  for (let x = 0; x < w; x++) {
    if (colInk[x] >= 1) {
      if (!inCluster) {
        inCluster = true;
        start = x;
      }
      gap = 0;
    } else if (inCluster) {
      gap++;
      if (gap >= gapThresh) {
        clusters.push({ x1: start, x2: x - gap });
        inCluster = false;
        gap = 0;
      }
    }
  }
  if (inCluster) {
    clusters.push({ x1: start, x2: w - 1 - gap });
  }

  // In "K / D / A", clusters 1 and 3 are the two '/' slashes — paint them black
  if (clusters.length === 5) {
    for (const slashIdx of [1, 3]) {
      const c = clusters[slashIdx];
      for (let y = 0; y < h; y++) {
        for (let x = Math.max(0, c.x1 - 1); x <= Math.min(w - 1, c.x2 + 1); x++) {
          gray[y * w + x] = 0;
        }
      }
    }
  }

  for (let p = 0; p < gray.length; p++) {
    const val = gray[p];
    const idx = p * 4;
    d[idx] = val;
    d[idx + 1] = val;
    d[idx + 2] = val;
    d[idx + 3] = 255;
  }
  rawCtx.putImageData(imgData, 0, 0);

  const outCanvas = document.createElement('canvas');
  outCanvas.width = Math.max(1, Math.round(w * scale));
  outCanvas.height = Math.max(1, Math.round(h * scale));
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) return '';

  outCtx.imageSmoothingEnabled = true;
  outCtx.imageSmoothingQuality = 'high';
  outCtx.drawImage(rawCanvas, 0, 0, w, h, 0, 0, outCanvas.width, outCanvas.height);

  return outCanvas.toDataURL('image/png');
}

// Helper to sample average RGB in a region
function sampleAverageRgb(
  img: HTMLImageElement,
  sx: number,
  sy: number,
  sw: number,
  sh: number
): [number, number, number] {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(sw));
  canvas.height = Math.max(1, Math.round(sh));
  const ctx = canvas.getContext('2d');
  if (!ctx) return [0, 0, 0];

  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = imgData.data;
  let totalR = 0;
  let totalG = 0;
  let totalB = 0;
  const count = d.length / 4;

  for (let i = 0; i < d.length; i += 4) {
    totalR += d[i];
    totalG += d[i + 1];
    totalB += d[i + 2];
  }

  return [
    Math.round(totalR / count),
    Math.round(totalG / count),
    Math.round(totalB / count),
  ];
}

// Match map name accurately from OCR text (exact regex first, then token-level fuzzy match)
function matchMapName(text: string, mapNames: string[]): string | undefined {
  if (!text) return undefined;

  // 1. Exact word-boundary match
  for (const mapName of mapNames) {
    if (new RegExp(`\\b${mapName}\\b`, 'i').test(text)) {
      return mapName;
    }
  }

  // 2. Token-level fuzzy match (especially useful for "MAPA - HAVEN" -> "NAPA - MAYEN")
  const tokens = text
    .replace(/[^A-Za-z\s-]/g, ' ')
    .split(/[\s-]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 4 && !/^(mapa|map|estandar|personalizada|competitivo|premier)$/i.test(t));

  let bestMap: string | undefined;
  let bestSim = 0;

  for (const token of tokens) {
    for (const mapName of mapNames) {
      const sim = similarity(token, mapName);
      if (sim > bestSim && sim >= 0.65) {
        bestSim = sim;
        bestMap = mapName;
      }
    }
  }

  return bestMap;
}

export const scoreboardOcrService = {
  /**
   * Process a scoreboard image:
   * 1. Extracts map and scores precisely from the top-left scoreboard outcome area (or center Marcador tab)
   * 2. Distinguishes friendly team rows (Cyan/Green/Blue + Gold self) from enemy rows (Red)
   * 3. Detects the Valorant Agent used by each player via alpha-masked template matching against official displayIcon PNGs
   * 4. Cleans Premier tags and matches player nick against roster member display names and gameTag prefixes
   * 5. Categorizes unmatched friendly players as Guests ("Invitado (Nick)")
   * 6. Extracts KDA, First Bloods and computes KDA Ratio
   */
  async parseValorantScoreboard(
    imageSource: string | File,
    rosterMembers: TeamMember[] = []
  ): Promise<ParsedScoreboardResult> {
    let imageUrl: string;
    if (typeof imageSource === 'string') {
      imageUrl = imageSource;
    } else {
      imageUrl = URL.createObjectURL(imageSource);
    }

    try {
      const img = await loadImage(imageUrl);
      const W = img.naturalWidth || img.width;
      const H = img.naturalHeight || img.height;

      const [mapsList, agentList] = await Promise.all([
        valorantApiService.getMaps(),
        valorantApiService.getAgents(),
      ]);
      const mapNames = mapsList.length > 0 ? mapsList.map((m) => m.displayName) : FALLBACK_VALORANT_MAPS;

      // Load official agent icon templates in parallel with Tesseract worker initialization
      const [agentTemplates, worker] = await Promise.all([
        getAgentIconTemplates(agentList),
        createWorker('spa+eng'),
      ]);

      // 1. Process Score & Outcome Box
      await worker.setParameters({
        tessedit_pageseg_mode: PSM.SINGLE_LINE,
      });

      // Primary: Resumen tab left score banner (X: 1%..23%, Y: 10.5%..20%) with clean anti-aliased channel isolation
      const leftScoreUrl = cropScoreBannerToDataUrl(
        img,
        Math.round(W * 0.01),
        Math.round(H * 0.105),
        Math.round(W * 0.22),
        Math.round(H * 0.095),
        3
      );
      const leftScoreRes = await worker.recognize(leftScoreUrl);
      let scoreBoxText = leftScoreRes.data.text.trim();
      let parsedScores = extractRoundScoresFromText(scoreBoxText);

      // Fallback 1: Raw contrast-enhanced left score banner (for colorblind filters / custom HUD colors)
      if (!parsedScores) {
        const leftRawUrl = cropToDataUrl(
          img,
          Math.round(W * 0.01),
          Math.round(H * 0.105),
          Math.round(W * 0.22),
          Math.round(H * 0.095),
          3,
          false
        );
        const leftRawRes = await worker.recognize(leftRawUrl);
        const leftRawText = leftRawRes.data.text.trim();
        const rawScores = extractRoundScoresFromText(leftRawText);
        if (rawScores) {
          parsedScores = rawScores;
          scoreBoxText = leftRawText;
        }
      }

      // Fallback 2: Center Score Box (Marcador tab: X: 37%..63%, Y: 7%..15%)
      if (!parsedScores) {
        const centerScoreUrl = cropScoreBannerToDataUrl(
          img,
          Math.round(W * 0.37),
          Math.round(H * 0.07),
          Math.round(W * 0.26),
          Math.round(H * 0.08),
          3
        );
        const centerRes = await worker.recognize(centerScoreUrl);
        const centerText = centerRes.data.text.trim();
        const centerScores = extractRoundScoresFromText(centerText);
        if (centerScores) {
          parsedScores = centerScores;
          scoreBoxText = centerText;
        }
      }

      let detectedMap: string | undefined;
      let detectedTeamScore: number | undefined;
      let detectedOpponentScore: number | undefined;
      let detectedOutcome: 'win' | 'loss' | 'draw' | undefined;

      if (parsedScores) {
        detectedTeamScore = parsedScores[0];
        detectedOpponentScore = parsedScores[1];

        const upperText = scoreBoxText.toUpperCase();
        if (upperText.includes('VIC')) {
          detectedOutcome = 'win';
        } else if (upperText.includes('DER') || upperText.includes('DEF')) {
          detectedOutcome = 'loss';
        } else if (upperText.includes('EMP') || upperText.includes('DRAW')) {
          detectedOutcome = 'draw';
        } else if (detectedTeamScore > detectedOpponentScore) {
          detectedOutcome = 'win';
        } else if (detectedTeamScore < detectedOpponentScore) {
          detectedOutcome = 'loss';
        } else {
          detectedOutcome = 'draw';
        }
      }

      // 2. Process Map Name (tight top-right metadata block first to avoid navbar icons)
      await worker.setParameters({
        tessedit_pageseg_mode: PSM.AUTO,
      });

      const tightMapUrl = cropToDataUrl(
        img,
        Math.round(W * 0.83),
        Math.round(H * 0.12),
        Math.round(W * 0.13),
        Math.round(H * 0.08),
        4,
        true
      );
      const tightMapRes = await worker.recognize(tightMapUrl);
      detectedMap = matchMapName(tightMapRes.data.text, mapNames);

      if (!detectedMap) {
        const wideMapUrl = cropToDataUrl(
          img,
          Math.round(W * 0.75),
          Math.round(H * 0.02),
          Math.round(W * 0.23),
          Math.round(H * 0.16),
          3,
          true
        );
        const wideMapRes = await worker.recognize(wideMapUrl);
        detectedMap = matchMapName(wideMapRes.data.text, mapNames);
      }

      if (!detectedMap) {
        const topLeftMapUrl = cropToDataUrl(
          img,
          Math.round(W * 0.01),
          Math.round(H * 0.03),
          Math.round(W * 0.18),
          Math.round(H * 0.09),
          3,
          true
        );
        const tlRes = await worker.recognize(topLeftMapUrl);
        detectedMap = matchMapName(tlRes.data.text, mapNames);
      }

      // 3. Process Scoreboard Rows (Calibrated 16:9 Valorant alignment: zero drift across all 10 rows)
      const startYRel = 0.3125;
      const rowStepRel = 0.04444;
      const rowHRel = 0.04174;

      // Identify all friendly rows first so we can determine global layout (Resumen vs Marcador) ONCE
      const friendlyRows: Array<{ index: number; top: number; height: number }> = [];
      for (let i = 0; i < 10; i++) {
        const top = Math.round((startYRel + i * rowStepRel) * H);
        const height = Math.round(rowHRel * H);

        const [r, g, b] = sampleAverageRgb(
          img,
          Math.round(W * 0.35),
          top + 4,
          20,
          Math.max(1, height - 8)
        );

        if (isFriendlyRow(r, g, b)) {
          friendlyRows.push({ index: i, top, height });
        }
      }

      // Determine layout globally across all friendly rows (prevents single-row false switches to Marcador)
      const resumenX = Math.round(W * 0.2217);
      const marcadorX = Math.round(W * 0.145);
      let useMarcadorLayout = false;

      if (agentTemplates.length > 0 && friendlyRows.length > 0) {
        let resumenTotalConf = 0;
        let marcadorTotalConf = 0;
        for (const row of friendlyRows) {
          const rMatch = detectAgentWithTemplates(img, resumenX, row.top, row.height, W, H, agentTemplates);
          const mMatch = detectAgentWithTemplates(img, marcadorX, row.top, row.height, W, H, agentTemplates);
          resumenTotalConf += rMatch?.confidence ?? 0;
          marcadorTotalConf += mMatch?.confidence ?? 0;
        }
        const avgResumen = resumenTotalConf / friendlyRows.length;
        const avgMarcador = marcadorTotalConf / friendlyRows.length;
        if (avgResumen < AGENT_MATCH_CONFIDENCE_THRESHOLD && avgMarcador > avgResumen + 0.1) {
          useMarcadorLayout = true;
        }
      }

      const iconX = useMarcadorLayout ? marcadorX : resumenX;
      const nameX = Math.round(W * (useMarcadorLayout ? 0.172 : 0.249));
      const nameW = Math.round(W * (useMarcadorLayout ? 0.15 : 0.216));
      const statsX = Math.round(W * (useMarcadorLayout ? 0.33 : 0.468));
      const statsW = Math.round(W * (useMarcadorLayout ? 0.48 : 0.342));

      const parsedPlayers: MatchPlayerStats[] = [];

      await worker.setParameters({
        tessedit_pageseg_mode: PSM.SINGLE_LINE,
      });

      for (const row of friendlyRows) {
        const { top, height } = row;

        let detectedAgent: { agentName: string; agentIcon?: string; confidence: number } | null = null;
        if (agentTemplates.length > 0) {
          detectedAgent = detectAgentWithTemplates(img, iconX, top, height, W, H, agentTemplates);
        } else {
          detectedAgent = detectAgentFallbackRgb(
            img,
            iconX,
            top + 2,
            Math.round(W * 0.0234),
            Math.max(1, height - 4),
            agentList
          );
        }

        // Crop player name area
        const nameCropUrl = cropToDataUrl(img, nameX, top, nameW, height, 2.5, true);
        const nameRes = await worker.recognize(nameCropUrl);
        const rawNick = nameRes.data.text.trim();
        const cleanNick = cleanPremierPrefix(rawNick);

        // Pass 1: Crop stats numbers (K / D / A  FK  Plants  Defuses)
        const statsCropUrl = cropToDataUrl(img, statsX, top, statsW, height, 2.5, true);
        const statsRes = await worker.recognize(statsCropUrl);
        const statsText = statsRes.data.text.replace(/[\n\r]/g, ' ').trim();
        let numbers = parseStatsNumbers(statsText);

        // Pass 2 fallback: if '/' was misread as 1/7 (producing >= 60 or < 4 numbers) or garbage letters appeared
        const hasSuspiciousStats =
          numbers.length < 4 ||
          numbers[0] >= 60 ||
          numbers[1] >= 60 ||
          numbers[2] >= 60 ||
          numbers[3] >= 30 ||
          /[a-zA-Z]/.test(statsText);

        if (hasSuspiciousStats && !useMarcadorLayout) {
          const kdaErasedUrl = cropSlashErasedKdaToDataUrl(
            img,
            Math.round(W * 0.465),
            top,
            Math.round(W * 0.12),
            height,
            3
          );
          const kdaRes = await worker.recognize(kdaErasedUrl);
          const kdaNums = parseStatsNumbers(kdaRes.data.text);

          const fkCropUrl = cropToDataUrl(
            img,
            Math.round(W * 0.595),
            top,
            Math.round(W * 0.085),
            height,
            3,
            true
          );
          const fkRes = await worker.recognize(fkCropUrl);
          const fkNums = parseStatsNumbers(fkRes.data.text);

          if (kdaNums.length >= 3 && kdaNums[0] < 60 && kdaNums[1] < 60 && kdaNums[2] < 60) {
            numbers = [
              kdaNums[0],
              kdaNums[1],
              kdaNums[2],
              fkNums[0] !== undefined && fkNums[0] < 30 ? fkNums[0] : (numbers[3] ?? 0),
            ];
          } else if (fkNums[0] !== undefined && fkNums[0] < 30 && numbers.length >= 3) {
            numbers[3] = fkNums[0];
          }
        }

        const kills = numbers[0] ?? 0;
        const deaths = numbers[1] ?? 0;
        const assists = numbers[2] ?? 0;
        const firstKills = numbers[3] ?? 0;

        const kdaRatio = deaths > 0 ? Number(((kills + assists) / deaths).toFixed(2)) : kills + assists;

        // Match against roster members
        let matchedMember: TeamMember | undefined;
        let highestSim = 0;

        const cleanLeet = normalizeLeet(cleanNick);

        for (const member of rosterMembers) {
          const memberNickSim = similarity(cleanNick, member.displayName);
          const memberNickLeetSim = similarity(cleanLeet, normalizeLeet(member.displayName));

          let tagPrefixSim = 0;
          let tagPrefixLeetSim = 0;
          if (member.gameTag) {
            const tagPrefix = member.gameTag.split('#')[0].trim();
            if (tagPrefix.length > 0) {
              tagPrefixSim = similarity(cleanNick, tagPrefix);
              tagPrefixLeetSim = similarity(cleanLeet, normalizeLeet(tagPrefix));
            }
          }

          const bestMemberSim = Math.max(memberNickSim, memberNickLeetSim, tagPrefixSim, tagPrefixLeetSim);

          const isDirectLeetMatch =
            cleanLeet.length > 2 &&
            (cleanLeet === normalizeLeet(member.displayName) ||
              (member.gameTag && cleanLeet === normalizeLeet(member.gameTag.split('#')[0])));

          if (isDirectLeetMatch) {
            matchedMember = member;
            highestSim = 1.0;
            break;
          }

          if (bestMemberSim > highestSim && bestMemberSim >= 0.42) {
            highestSim = bestMemberSim;
            matchedMember = member;
          }
        }

        if (matchedMember) {
          parsedPlayers.push({
            playerId: matchedMember.id,
            playerNick: matchedMember.displayName,
            gameTag: matchedMember.gameTag,
            agent: detectedAgent?.agentName,
            agentIcon: detectedAgent?.agentIcon,
            kills,
            deaths,
            assists,
            firstKills,
            kdaRatio,
            isGuest: false,
          });
        } else {
          parsedPlayers.push({
            playerId: undefined,
            playerNick: cleanNick ? `Invitado (${cleanNick})` : `Invitado (Jugador ${parsedPlayers.length + 1})`,
            gameTag: undefined,
            agent: detectedAgent?.agentName,
            agentIcon: detectedAgent?.agentIcon,
            kills,
            deaths,
            assists,
            firstKills,
            kdaRatio,
            isGuest: true,
          });
        }
      }

      await worker.terminate();

      // Ensure at most 5 players for standard team
      const finalPlayers = parsedPlayers.length > 0 ? parsedPlayers.slice(0, 5) : [];

      return {
        mapName: detectedMap,
        teamScore: detectedTeamScore,
        opponentScore: detectedOpponentScore,
        outcome: detectedOutcome,
        players: finalPlayers,
        rawText: scoreBoxText,
      };
    } catch (error) {
      console.error('Scoreboard OCR processing error:', error);
      throw error;
    } finally {
      if (typeof imageSource !== 'string') {
        URL.revokeObjectURL(imageUrl);
      }
    }
  },
};
