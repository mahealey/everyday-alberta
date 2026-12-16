/** Rockies-to-prairie silhouette used at the bottom of the hero. */
export function Landscape({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true" className={className}>
      {/* far mountains */}
      <path
        d="M0 150 L90 95 L150 125 L250 40 L330 110 L400 70 L470 120 L560 60 L640 130 L720 150 L1440 150 L1440 220 L0 220Z"
        fill="#2b86d6"
        opacity="0.35"
      />
      {/* snowcaps */}
      <path d="M250 40 L272 62 L258 60 L246 70 L236 56Z M560 60 L578 78 L562 76 L552 84 L546 72Z" fill="#fff" opacity="0.8" />
      {/* near foothills */}
      <path
        d="M0 175 C120 130 220 150 320 140 C440 128 520 160 640 158 C820 155 1000 150 1440 160 L1440 220 L0 220Z"
        fill="#1468b4"
        opacity="0.55"
      />
      {/* wheat prairie */}
      <path d="M0 196 C300 180 600 190 900 186 C1100 183 1300 188 1440 184 L1440 220 L0 220Z" fill="#e8b04b" />
      <path d="M0 208 C400 198 800 206 1440 200 L1440 220 L0 220Z" fill="#f2c96a" />
    </svg>
  );
}
