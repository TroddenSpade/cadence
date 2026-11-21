/**
 * The compact Cadence mark: a pulse line inside a C, with a beat point.
 * Used at small sizes where the full app-icon background would be too busy.
 */
export default function CadenceMark({ size = 24 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 512 512"
      width={size}
      height={size}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M349 163 A132 132 0 1 0 349 349" strokeWidth="52" />
      <path d="M178 266h38l18-48 28 94 20-46h52" strokeWidth="19" opacity=".62" />
      <circle cx="349" cy="349" r="18" fill="currentColor" stroke="none" />
    </svg>
  );
}
