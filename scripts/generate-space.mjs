// Renders the site's space backdrop: a deep starfield and the Milky Way above the curved,
// sunlit edge of a planet at night. "The sky is not the limit; there is more beyond it."
//
//   node scripts/generate-space.mjs
//
// Writes public/img/space-2400.webp and public/img/space-1280.webp. Deterministic (seeded).
import sharp from "sharp";

const W = 2400;
const H = 1500;
const img = new Float32Array(W * H * 3);

// ---------- seeded randomness and noise ----------
let seed = 20261130;
const rand = () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

function hash(x, y) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, y, oct = 6) {
  let s = 0, amp = 0.5, f = 1;
  for (let i = 0; i < oct; i++) {
    s += amp * noise(x * f, y * f);
    f *= 2.03;
    amp *= 0.5;
  }
  return s;
}

const add = (i, r, g, b) => {
  img[i] += r;
  img[i + 1] += g;
  img[i + 2] += b;
};

// ---------- planet geometry ----------
const R = W * 1.9;
const cx = W * 0.56;
const cy = H * 0.83 + R; // top of the planet sits ~83% down at its highest point
const sunX = W * 0.3; // where sunrise glints along the limb
const planetDist = (x, y) => Math.hypot(x - cx, y - cy) - R; // <0 inside planet

// ---------- sky: gradient, Milky Way, nebula ----------
// Milky Way band: from lower-left towards upper-right.
const bandA = { x: -200, y: H * 0.95 };
const bandB = { x: W + 200, y: -H * 0.15 };
const bdx = bandB.x - bandA.x, bdy = bandB.y - bandA.y;
const blen = Math.hypot(bdx, bdy);

for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3;
    const t = y / H;
    // base night gradient
    img[i] = 0.003 + 0.008 * t;
    img[i + 1] = 0.004 + 0.014 * t;
    img[i + 2] = 0.012 + 0.034 * t;

    const pd = planetDist(x, y);
    if (pd < 0) continue;

    // distance from the band's centre line
    const dist = Math.abs((x - bandA.x) * bdy - (y - bandA.y) * bdx) / blen;
    const along = ((x - bandA.x) * bdx + (y - bandA.y) * bdy) / (blen * blen);
    const width = 230 + 90 * Math.sin(along * 5.2);
    const band = Math.exp(-(dist * dist) / (2 * width * width));
    const n = fbm(x / 420, y / 420);
    const fine = fbm(x / 90 + 13, y / 90 - 7, 5);
    const dust = Math.max(0, fbm(x / 260 + 40, y / 260 + 11, 6) - 0.48) * 3.2; // dark lanes
    const glow = band * Math.max(0, n * 0.9 + fine * 0.5 - 0.45) * (1 - Math.min(0.85, dust));
    // warm core toward the lower left of the band, cooler toward the upper right
    const warm = Math.max(0, 1 - along * 1.4);
    add(i, glow * (0.10 + 0.10 * warm), glow * (0.085 + 0.05 * warm), glow * (0.11 - 0.02 * warm));

    // soft nebula clouds away from the band
    const neb = Math.max(0, fbm(x / 700 + 100, y / 700 + 50, 5) - 0.52);
    add(i, neb * 0.05, neb * 0.03, neb * 0.12);
    const neb2 = Math.max(0, fbm(x / 520 - 80, y / 520 + 9, 5) - 0.56);
    add(i, neb2 * 0.02, neb2 * 0.09, neb2 * 0.11);
  }
}

// ---------- stars ----------
function star(sx, sy, bright, col, spikes = false) {
  if (planetDist(sx, sy) < 2) return;
  const r = bright > 0.6 ? 4 : 2;
  const sigma = 0.42 + bright * 0.62;
  for (let y = Math.floor(sy - r * 3); y <= sy + r * 3; y++) {
    if (y < 0 || y >= H) continue;
    for (let x = Math.floor(sx - r * 3); x <= sx + r * 3; x++) {
      if (x < 0 || x >= W) continue;
      const d2 = (x - sx) ** 2 + (y - sy) ** 2;
      const v = bright * Math.exp(-d2 / (2 * sigma * sigma));
      if (v < 0.002) continue;
      add((y * W + x) * 3, v * col[0], v * col[1], v * col[2]);
    }
  }
  if (spikes) {
    for (let k = -40; k <= 40; k++) {
      const v = bright * 0.22 * Math.exp(-Math.abs(k) / 10);
      for (const [x, y] of [[sx + k, sy], [sx, sy + k]]) {
        const xi = Math.round(x), yi = Math.round(y);
        if (xi >= 0 && xi < W && yi >= 0 && yi < H && planetDist(xi, yi) > 0) add((yi * W + xi) * 3, v * col[0], v * col[1], v * col[2]);
      }
    }
  }
}
const starColor = () => {
  const t = rand();
  if (t < 0.15) return [1.0, 0.78, 0.55]; // warm
  if (t < 0.45) return [0.75, 0.85, 1.0]; // blue-white
  return [1, 0.97, 0.93];
};
for (let s = 0; s < 14000; s++) {
  let x = rand() * W, y = rand() * H;
  // cluster some stars along the Milky Way
  if (rand() < 0.45) {
    const a = rand();
    const off = (rand() + rand() + rand() - 1.5) * 260;
    x = bandA.x + bdx * a + (-bdy / blen) * off;
    y = bandA.y + bdy * a + (bdx / blen) * off;
  }
  const b = Math.pow(rand(), 9) * 1.1 + 0.025;
  star(x, y, b, starColor());
}
for (let s = 0; s < 12; s++) star(rand() * W, rand() * H * 0.8, 1.1 + rand() * 1.1, starColor(), true);

// ---------- planet, city lights, atmosphere ----------
for (let y = Math.floor(H * 0.6); y < H; y++) {
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3;
    const d = planetDist(x, y);
    const sunrise = Math.exp(-((x - sunX) ** 2) / (2 * 420 ** 2));
    if (d < 0) {
      const depth = -d;
      // night side, slightly lit just under the limb
      const rim = Math.exp(-depth / 60);
      img[i] = 0.004 + 0.03 * rim * (0.3 + sunrise);
      img[i + 1] = 0.007 + 0.05 * rim * (0.4 + sunrise * 0.6);
      img[i + 2] = 0.016 + 0.09 * rim;
      // city lights: warm specks clustered by noise, fading with distance from the limb
      if (depth > 6) {
        const land = fbm(x / 140 + 300, y / 60 + 200, 5);
        const c = hash(x * 7 + 1, y * 13 + 5);
        if (land > 0.55 && c > 0.985 - (land - 0.55) * 0.08) {
          const v = 0.22 + c * 0.25;
          add(i, v * 1.0, v * 0.62, v * 0.25);
        }
      }
      // cloud texture lit faintly by the rising sun
      const cloud = Math.max(0, fbm(x / 70, y / 22, 5) - 0.5);
      add(i, cloud * 0.05 * sunrise, cloud * 0.05 * sunrise, cloud * 0.06 * (0.4 + sunrise));
    }
    // atmosphere glow on both sides of the limb
    const h = d >= 0 ? 14 + 26 * sunrise : 5;
    const a = Math.exp(-Math.abs(d) / h);
    const haze = d >= 0 ? Math.exp(-d / 160) * 0.08 : 0;
    const blue = a * (0.25 + 0.55 * sunrise) + haze;
    add(i, blue * 0.22 + a * sunrise * 0.9, blue * 0.5 + a * sunrise * 0.5, blue * 1.0 + a * sunrise * 0.18);
  }
}
// sun glint just cresting the horizon
{
  const gx = sunX, gy = cy - Math.sqrt(R * R - (gx - cx) ** 2);
  for (let y = Math.floor(gy - 500); y < gy + 260; y++) {
    if (y < 0 || y >= H) continue;
    for (let x = Math.floor(gx - 2000); x < gx + 2000; x++) {
      if (x < 0 || x >= W) continue;
      const dx = (x - gx) / 700, dy = (y - gy) / 60;
      const v = Math.exp(-(dx * dx + dy * dy) * 3) * 0.55 + Math.exp(-((x - gx) ** 2 + (y - gy) ** 2) / 800) * 2.2;
      add((y * W + x) * 3, v * 1.0, v * 0.78, v * 0.55);
    }
  }
}

// ---------- tone map, vignette, grain ----------
const out = Buffer.alloc(W * H * 3);
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 3;
    const vx = (x / W - 0.5) * 1.3, vy = (y / H - 0.42) * 1.1;
    const vig = Math.max(0.35, 1 - (vx * vx + vy * vy) * 0.7);
    // keep the area behind the headline darker for contrast
    const head = 1 - 0.25 * Math.exp(-(((x / W - 0.5) / 0.28) ** 2 + ((y / H - 0.3) / 0.16) ** 2));
    const grain = (hash(x, y * 3) - 0.5) * 0.012;
    for (let c = 0; c < 3; c++) {
      const v = img[i + c] * vig * head * 1.45;
      const mapped = 1 - Math.exp(-v);
      out[i + c] = Math.max(0, Math.min(255, Math.round((Math.pow(mapped, 1 / 1.9) + grain) * 255)));
    }
  }
}

await sharp(out, { raw: { width: W, height: H, channels: 3 } }).webp({ quality: 80, effort: 6 }).toFile("public/img/space-2400.webp");
await sharp(out, { raw: { width: W, height: H, channels: 3 } }).resize(1280).webp({ quality: 78, effort: 6 }).toFile("public/img/space-1280.webp");
console.log("wrote public/img/space-2400.webp and space-1280.webp");
