const FACE = 'M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0';

const ICON_PATHS = {
  close: ['M6 6l12 12M18 6L6 18'],
  done: ['M5 12.5l4.5 4.5L19 7'],
  clock: [FACE, 'M12 7v5l3 2'],
  calendar: [
    'M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z',
    'M4 10h16',
    'M8 3v4M16 3v4',
  ],
  eye: [
    'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z',
    'M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  ],
  palette: [
    'M12 3a9 9 0 0 0 0 18c1.1 0 1.6-.8 1.6-1.6 0-.5-.2-.8-.5-1.1-.3-.3-.5-.7-.5-1.1 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5c0-4.3-4-7.6-9-7.6z',
    'M7.5 11h.01M10 7.5h.01M14.5 7.5h.01M17 11h.01',
  ],
  globe: [FACE, 'M3 12h18', 'M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18'],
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
