import { THEMES } from '../../lib/theme';
import { settingsText } from '../../state/locale';
import { settings, updateSettings } from '../../state/settings';
import type { Settings } from '../../types';

export type DialOption = {
  value: string;
  label: string;
};

export type DialItem = {
  key: string;
  label: string;
  options: readonly DialOption[];
  get: () => string;
  set: (value: string) => void;
};

export type DialCategory = {
  key: string;
  label: string;
  items: readonly DialItem[];
};

type BooleanKey = {
  [K in keyof Settings]: Settings[K] extends boolean ? K : never;
}[keyof Settings];

function choiceItem<K extends keyof Settings>(
  key: K,
  label: string,
  options: readonly DialOption[],
): DialItem {
  return {
    key,
    label,
    options,
    get: () => String(settings.value[key]),
    set: (value) => updateSettings({ [key]: value } as Partial<Settings>),
  };
}

function toggleItem(key: BooleanKey, label: string): DialItem {
  return {
    key,
    label,
    options: [
      { value: 'true', label: settingsText('dial.on') },
      { value: 'false', label: settingsText('dial.off') },
    ],
    get: () => String(settings.value[key]),
    set: (value) => updateSettings({ [key]: value === 'true' }),
  };
}

const SCHEDULED = 'schedule';

/**
 * One item for what the panel splits into a mode and a palette: picking a
 * palette while the mode is still "time of day" would change nothing on the
 * screen, which is the whole of what the dial is meant to show.
 */
function themeItem(): DialItem {
  return {
    key: 'theme',
    label: settingsText('section.theme'),
    options: [
      { value: SCHEDULED, label: settingsText('themeMode.schedule') },
      ...THEMES.map((theme) => ({ value: theme.id, label: theme.label })),
    ],
    get: () =>
      settings.value.themeMode === 'schedule' ? SCHEDULED : settings.value.theme,
    set: (value) =>
      updateSettings(
        value === SCHEDULED
          ? { themeMode: 'schedule' }
          : { themeMode: 'fixed', theme: value },
      ),
  };
}

function clockItems(): DialItem[] {
  const items = [
    choiceItem('clockType', settingsText('clock.type'), [
      { value: 'analog', label: settingsText('clock.analog') },
      { value: 'digital', label: settingsText('clock.digital') },
    ]),
  ];

  if (settings.value.clockType === 'analog') {
    items.push(
      choiceItem('secondHand', settingsText('clock.secondHand'), [
        { value: 'sweep', label: settingsText('secondHand.sweep') },
        { value: 'step', label: settingsText('secondHand.step') },
        { value: 'none', label: settingsText('secondHand.none') },
      ]),
      choiceItem('analogNumerals', settingsText('clock.dial'), [
        { value: 'ticks', label: settingsText('numerals.ticks') },
        { value: 'arabic', label: settingsText('numerals.arabic') },
        { value: 'roman', label: settingsText('numerals.roman') },
        { value: 'none', label: settingsText('numerals.none') },
      ]),
    );
  } else {
    items.push(
      toggleItem('hour12', settingsText('clock.hour12')),
      toggleItem('showSeconds', settingsText('clock.showSeconds')),
    );
  }

  return items;
}

export function dialCategories(): DialCategory[] {
  return [
    { key: 'clock', label: settingsText('section.clock'), items: clockItems() },
    { key: 'theme', label: settingsText('section.theme'), items: [themeItem()] },
  ];
}
