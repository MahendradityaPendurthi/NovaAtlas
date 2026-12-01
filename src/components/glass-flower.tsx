"use client";

import { useEffect, useRef } from "react";

/**
 * AMD Quasar's logo: a glass flower of light, drawn live on a canvas.
 *
 * Six long loops of light sit on a tilted disc that slowly spins, like a flower seen at an angle.
 * - Each loop is split into four spectral bands (red-orange, amber, cyan, blue), each a little
 *   larger or smaller, so the edges fringe orange outside and blue inside and the overlaps glow
 *   white, like light refracted through glass.
 * - As a petal swings toward you it sharpens and brightens; as it turns away it softens and dims
 *   (depth of field), so the petals move in 3D rather than the picture spinning flat.
 * - A slight film grain and vignette finish it.
 */

const PETALS: [offset: number, length: number, speedVariance: number][] = [
  [0, 1.0, 0],
  [1.05, 0.92, 0.05],
  [2.1, 1.08, -0.04],
  [3.15, 0.95, 0.03],
  [4.2, 1.04, -0.03],
  [5.25, 0.97, 0.04],
];

// Outer bands are drawn larger, inner bands smaller: dispersion.
const BANDS = [
  { rgb: "255,60,0", scale: 1.12 },
  { rgb: "255,170,40", scale: 1.05 },
  { rgb: "90,210,255", scale: 0.955 },
  { rgb: "30,70,255", scale: 0.9 },
] as const;

// [line width, opacity, blur multiplier] as fractions of the radius: a soft halo, then the band.
const PASSES = [
  [0.13, 0.09, 2],
  [0.045, 0.27, 1],
] as const;

let grain: HTMLCanvasElement | null = null;
function getGrain() {
  if (grain) return grain;
  grain = document.createElement("canvas");
  grain.width = grain.height = 128;
  const g = grain.getContext("2d")!;
  const img = g.createImageData(128, 128);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = Math.random() * 255;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0);
  return grain;
}

function drawFlower(ctx: CanvasRenderingContext2D, size: number, t: number, canBlur: boolean) {
  const R = size / 2;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (canBlur) ctx.filter = "none";
  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, size, size);

  ctx.save();
  ctx.beginPath();
  ctx.arc(R, R, R, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = "#0b0c0f";
  ctx.fillRect(0, 0, size, size);
  ctx.translate(R, R);

  // The disc the petals sit on: tilted toward the viewer, slowly rolling.
  const tilt = 0.42 + 0.15 * Math.sin(t * 0.23);
  const roll = t * 0.09 + 0.6;

  // Back petals first, so the near ones sit on top.
  const petals = PETALS.map(([offset, length, dv]) => {
    const phi = offset + t * (0.62 + dv);
    return { phi, length, z: Math.sin(phi) };
  }).sort((a, b) => a.z - b.z);

  ctx.globalCompositeOperation = "lighter";
  for (const p of petals) {
    const depth = Math.max(0, (1 - p.z) / 2); // 0 = nearest, 1 = farthest
    const blur = R * (0.018 + 0.06 * depth);
    const brightness = 1 - 0.25 * depth;
    for (const band of BANDS) {
      for (const [width, alpha, blurMul] of PASSES) {
        ctx.save();
        ctx.rotate(roll);
        ctx.scale(1, Math.cos(tilt));
        ctx.rotate(p.phi);
        ctx.scale(band.scale, band.scale);
        ctx.beginPath();
        // A long loop that just overlaps the centre, so neighbouring petals cross there.
        ctx.ellipse(R * 0.52 * p.length, 0, R * 0.62 * p.length, R * 0.19, 0, 0, Math.PI * 2);
        ctx.restore();
        if (canBlur) ctx.filter = `blur(${blur * blurMul}px)`;
        ctx.lineWidth = R * width * (canBlur ? 1 : 0.8);
        ctx.strokeStyle = `rgba(${band.rgb},${alpha * brightness})`;
        ctx.stroke();
      }
    }
  }

  // Vignette and film grain
  if (canBlur) ctx.filter = "none";
  ctx.globalCompositeOperation = "source-over";
  const vignette = ctx.createRadialGradient(0, 0, R * 0.6, 0, 0, R);
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(0,0,0,0.45)");
  ctx.fillStyle = vignette;
  ctx.fillRect(-R, -R, size, size);
  ctx.globalAlpha = 0.05;
  ctx.drawImage(getGrain(), -R, -R, size, size);
  ctx.globalAlpha = 1;
  ctx.restore();
}

export function GlassFlower({
  size,
  animate = true,
  fast = false,
  className = "",
}: {
  size: number;
  /** Small repeated avatars can stay still; the launcher animates. */
  animate?: boolean;
  /** Spin up, e.g. on hover. */
  fast?: boolean;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fastRef = useRef(fast);

  useEffect(() => {
    fastRef.current = fast;
  }, [fast]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    const px = Math.round(size * dpr);
    canvas.width = px;
    canvas.height = px;
    const canBlur = typeof ctx.filter === "string";

    const still = !animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t = 2.4; // a pleasing starting pose
    drawFlower(ctx, px, t, canBlur);
    if (still) return;

    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt * (fastRef.current ? 3 : 1);
      drawFlower(ctx, px, t, canBlur);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    // Stop drawing while the tab is hidden.
    const onVisibility = () => {
      cancelAnimationFrame(frame);
      if (!document.hidden) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [size, animate]);

  return <canvas ref={canvasRef} aria-hidden="true" className={`block rounded-full ${className}`} style={{ width: size, height: size }} />;
}
