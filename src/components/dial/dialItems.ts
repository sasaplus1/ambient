import { LOCALE_SETTINGS } from '../../lib/i18n';
import { bandStartHour, TIME_BANDS, type TimeBand } from '../../lib/schedule';
import { THEMES } from '../../lib/theme';
import { settingsText } from '../../state/locale';
import { settings, updateSettings } from '../../state/settings';
import type { Settings } from '../../types';

import type { DialIconName } from './DialIcon';

export type DialSwatch = {
  bg: string;
  gradient?: string;
  fg: string;
};

export type DialOption = {
  value: string;
  label: string;
  swatch?: DialSwatch;
};

export type DialControl = 'choice' | 'toggle' | 'swatches' | 'strip';

export type DialItem = {
  key: string;
  label: string;
  control: DialControl;
  options: readonly DialOption[];
  get: () => string;
  set: (value: string) => void;
};

export type DialCategory = {
  key: string;
  label: string;
  icon: DialIconName;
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
    control: 'choice',
    options,
    get: () => String(settings.value[key]),
    set: (value) => updateSettings({ [key]: value } as Partial<Settings>),
  };
}

function toggleItem(key: BooleanKey, label: string): DialItem {
  return {
    key,
    label,
    control: 'toggle',
    options: [],
    get: () => String(settings.value[key]),
    set: (value) => updateSettings({ [key]: value === 'true' }),
  };
}

function themeOptions(): DialOption[] {
  return THEMES.map(({ id, label, colors: { bg, gradient, fg } }) => ({
    value: id,
    label,
    swatch: gradient ? { bg, gradient, fg } : { bg, fg },
  }));
}

function bandItem(band: TimeBand): DialItem {
  return {
    key: `schedule.${band}`,
    label: `${settingsText(`timeBand.${band}`)} ${bandStartHour(band)}:00-`,
    control: 'strip',
    options: themeOptions(),
    get: () => settings.value.schedule[band],
    set: (value) =>
      updateSettings({ schedule: { ...settings.value.schedule, [band]: value } }),
  };
}

/** Only the palettes the chosen mode uses, since the others would change nothing */
function themeItems(): DialItem[] {
  const mode = choiceItem('themeMode', settingsText('dial.themeMode'), [
    { value: 'fixed', label: settingsText('themeMode.fixed') },
    { value: 'schedule', label: settingsText('dial.themeByBand') },
  ]);

  if (settings.value.themeMode === 'schedule') {
    return [mode, ...TIME_BANDS.map(bandItem)];
  }

  return [
    mode,
    {
      key: 'theme',
      label: settingsText('dial.palette'),
      control: 'swatches',
      options: themeOptions(),
      get: () => settings.value.theme,
      set: (value) => updateSettings({ theme: value }),
    },
  ];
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

/**
 * In both languages whichever is in effect, so that someone who cannot read
 * the current one can still find the way to change it.
 */
const LANGUAGE_LABEL = '言語 / Language';

function languageItem(): DialItem {
  return {
    key: 'language',
    label: LANGUAGE_LABEL,
    control: 'choice',
    options: LOCALE_SETTINGS.map((value) => ({
      value,
      label: settingsText(`language.${value}`),
    })),
    get: () => settings.value.locale,
    set: (value) => {
      const locale = LOCALE_SETTINGS.find((setting) => setting === value);

      if (locale) {
        updateSettings({ locale, settingsLocale: locale });
      }
    },
  };
}

export function dialCategories(): DialCategory[] {
  return [
    {
      key: 'clock',
      label: settingsText('section.clock'),
      icon: 'clock',
      items: clockItems(),
    },
    {
      key: 'theme',
      label: settingsText('section.theme'),
      icon: 'palette',
      items: themeItems(),
    },
    {
      key: 'language',
      label: LANGUAGE_LABEL,
      icon: 'globe',
      items: [languageItem()],
    },
  ];
}
