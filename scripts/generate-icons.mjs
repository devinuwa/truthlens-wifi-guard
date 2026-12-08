/**
 * Generates the PWA icon PNGs (192 and 512) with no image libraries:
 * a deep-green rounded square, a warm-white shield, and a green check —
 * the same mark as public/icons/icon.svg, drawn pixel by pixel and
 * encoded as PNG with node's zlib.
 *
 * Run: npm run icons
 */
import { deflateSync } from "node:zlib";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const outDir = join(dirname(fileURLToPath(import.meta.url)), "..", "public", "icons");

const GREEN = [14, 124, 97, 255];
const PAPER = [250, 247, 242, 255];
const CLEAR = [0, 0, 0, 0];

/* ---------- tiny PNG encoder ---------- */
const crcTable = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body));
  return Buffer.concat([len, body, crc]);
}

function encodePng(width, height, rgba) {
  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    raw[y * (1 + width * 4)] = 0; // filter: none
    rgba.copy(raw, y * (1 + width * 4) + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // colour type RGBA
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/* ---------- drawing (in a 48x48 design space) ---------- */
function cubic(p0, p1, p2, p3, t) {
  const u = 1 - t;
  return [
    u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
    u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
  ];
}

function shieldPolygon() {
  const pts = [[24, 6], [10, 11], [10, 21]];
  for (let i = 1; i <= 16; i++)
    pts.push(cubic([10, 21], [10, 29.8], [16, 36.4], [24, 39.4], i / 16));
  for (let i = 1; i <= 16; i++)
    pts.push(cubic([24, 39.4], [32, 36.4], [38, 29.8], [38, 21], i / 16));
  pts.push([38, 11]);
  return pts;
}

function insidePolygon(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi)
      inside = !inside;
  }
  return inside;
}

function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  let t = lenSq === 0 ? 0 : ((px - ax) * dx + (py - ay) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + t * dx;
  const cy = ay + t * dy;
  return Math.hypot(px - cx, py - cy);
}

function render(size) {
  const scale = size / 48;
  const radius = 10 * scale;
  const shield = shieldPolygon();
  const check = [
    [17.5, 24.2],
    [22.2, 29],
    [31, 19.5],
  ];
  const rgba = Buffer.alloc(size * size * 4);
  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      const x = (px + 0.5) / scale;
      const y = (py + 0.5) / scale;
      // rounded-square background
      const cx = Math.max(radius / scale - x, 0, x - (48 - radius / scale));
      const cy = Math.max(radius / scale - y, 0, y - (48 - radius / scale));
      let color = Math.hypot(cx, cy) <= radius / scale ? GREEN : CLEAR;
      if (color === GREEN && insidePolygon(x, y, shield)) color = PAPER;
      if (color === PAPER) {
        const d = Math.min(
          distToSegment(x, y, ...check[0], ...check[1]),
          distToSegment(x, y, ...check[1], ...check[2]),
        );
        if (d <= 1.8) color = GREEN;
      }
      const idx = (py * size + px) * 4;
      rgba[idx] = color[0];
      rgba[idx + 1] = color[1];
      rgba[idx + 2] = color[2];
      rgba[idx + 3] = color[3];
    }
  }
  return encodePng(size, size, rgba);
}

mkdirSync(outDir, { recursive: true });
for (const size of [192, 512]) {
  const file = join(outDir, `icon-${size}.png`);
  writeFileSync(file, render(size));
  console.log(`wrote ${file}`);
}
