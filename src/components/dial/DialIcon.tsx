const FACE = 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0';

const ICON_PATHS = {
  close: ['M6 6l12 12M18 6L6 18'],
  back: ['M15 5l-7 7 7 7'],
  done: ['M5 12.5l4.5 4.5L19 7'],
  clock: [FACE, 'M12 7v5l3 2'],
  palette: [
    'M12 3a9 9 0 0 0 0 18c1.1 0 1.6-.8 1.6-1.6 0-.5-.2-.8-.5-1.1-.3-.3-.5-.7-.5-1.1 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5c0-4.3-4-7.6-9-7.6z',
    'M7.5 11h.01M10 7.5h.01M14.5 7.5h.01M17 11h.01',
  ],
  globe: [FACE, 'M3 12h18', 'M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18'],
  watch: ['M8.5 3h7l1 4h-9z', 'M7.5 17h9l-1 4h-7z', 'M7 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0'],
  secondHand: [FACE, 'M12 12l5-5', 'M12 12h.01'],
  numerals: [FACE, 'M12 3v3M21 12h-3M12 21v-3M3 12h3'],
  hour12: [FACE, 'M3 12h18', 'M12 12l3-4'],
  stopwatch: ['M4 13a8 8 0 1 0 16 0a8 8 0 1 0-16 0', 'M12 13V9', 'M10 2h4M12 2v3'],
} as const;

export type DialIconName = keyof typeof ICON_PATHS;

export function DialIcon({ name }: { name: DialIconName }) {
  return (
    <svg
      class="dial-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      {ICON_PATHS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
