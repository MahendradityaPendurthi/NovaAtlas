import Image from "next/image";

/**
 * The NovaAtlas wordmark: the NA monogram with its orbit, "Nova" in white and "Atlas" in gold.
 * Uses the dark-background version, which suits the site's night sky.
 * Source file: public/img/brand/NovaAtlas_gold_horizontal_dark.svg (865.4 × 200).
 */
export function BrandLogo({ height = 32, className = "", priority = false }: { height?: number; className?: string; priority?: boolean }) {
  const width = Math.round((865.4 / 200) * height);
  return (
    <Image
      src="/img/brand/NovaAtlas_gold_horizontal_dark.svg"
      alt="NovaAtlas"
      width={width}
      height={height}
      priority={priority}
      className={`block h-auto max-w-none ${className}`}
      style={{ height, width }}
    />
  );
}
