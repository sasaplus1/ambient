const ICON_PATHS = {
  close: ['M6 6l12 12M18 6L6 18'],
  back: ['M15 5l-7 7 7 7'],
  done: ['M5 12.5l4.5 4.5L19 7'],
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
