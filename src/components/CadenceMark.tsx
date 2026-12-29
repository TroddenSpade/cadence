/**
 * Cadence's standalone mark: an open calligraphic C resolving into a teal
 * tonic note. No container, border, or background — the silhouette works on
 * the dark app surface, in browser tabs, and at app-icon sizes.
 */
export default function CadenceMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 512 512"
      width={size}
      height={size}
      aria-hidden="true"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="cadence-c" x1="120" y1="70" x2="425" y2="445" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#f7d79a" />
          <stop offset=".36" stopColor="#e8b568" />
          <stop offset=".62" stopColor="#e3a05f" />
          <stop offset=".86" stopColor="#8fcdbd" />
          <stop offset="1" stopColor="#79c7b8" />
        </linearGradient>
        <linearGradient id="cadence-stem" x1="382" y1="145" x2="382" y2="345" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#f0ece4" />
          <stop offset=".55" stopColor="#f0ece4" stopOpacity=".86" />
          <stop offset="1" stopColor="#e8b568" />
        </linearGradient>
        <linearGradient id="cadence-note" x1="322" y1="328" x2="384" y2="372" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#a8e0d3" />
          <stop offset="1" stopColor="#5ab5a5" />
        </linearGradient>
      </defs>

      <path
        d="M403 139C360 92 313 68 256 68C148 68 62 152 62 256C62 360 148 444 256 444C323 444 383 412 420 360C388 390 344 408 296 408C199 408 122 340 122 256C122 172 199 104 296 104C339 104 378 118 410 148Z"
        fill="url(#cadence-c)"
      />
      <path d="M382 150V342" stroke="url(#cadence-stem)" strokeWidth="16" strokeLinecap="round" />
      <ellipse cx="350" cy="350" rx="34" ry="24" transform="rotate(-20 350 350)" fill="url(#cadence-note)" />
    </svg>
  );
}
