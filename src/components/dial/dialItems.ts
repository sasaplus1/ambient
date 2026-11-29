import { LOCALE_SETTINGS } from '../../lib/i18n';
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
  icon?: DialIconName;
  swatch?: DialSwatch;
};

export type DialItem = {
  key: string;
  label: string;
  icon: DialIconName;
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
  icon: DialIconName,
  options: readonly DialOption[],
): DialItem {
  return {
    key,
    label,
    icon,
    options,
    get: () => String(settings.value[key]),
    set: (value) => updateSettings({ [key]: value } as Partial<Settings>),
  };
}

function toggleItem(
  key: BooleanKey,
  label: string,
  icon: DialIconName,
): DialItem {
  return {
    key,
    label,
    icon,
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
    icon: 'palette',
    options: [
      { value: SCHEDULED, label: settingsText('themeMode.schedule') },
      ...THEMES.map(({ id, label, colors: { bg, gradient, fg } }) => ({
        value: id,
        label,
        swatch: gradient ? { bg, gradient, fg } : { bg, fg },
      })),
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
    choiceItem('clockType', settingsText('clock.type'), 'watch', [
      { value: 'analog', label: settingsText('clock.analog') },
      { value: 'digital', label: settingsText('clock.digital') },
    ]),
  ];

  if (settings.value.clockType === 'analog') {
    items.push(
      choiceItem('secondHand', settingsText('clock.secondHand'), 'secondHand', [
        { value: 'sweep', label: settingsText('secondHand.sweep') },
        { value: 'step', label: settingsText('secondHand.step') },
        { value: 'none', label: settingsText('secondHand.none') },
      ]),
      choiceItem('analogNumerals', settingsText('clock.dial'), 'numerals', [
        { value: 'ticks', label: settingsText('numerals.ticks') },
        { value: 'arabic', label: settingsText('numerals.arabic') },
        { value: 'roman', label: settingsText('numerals.roman') },
        { value: 'none', label: settingsText('numerals.none') },
      ]),
    );
  } else {
    items.push(
      toggleItem('hour12', settingsText('clock.hour12'), 'hour12'),
      toggleItem('showSeconds', settingsText('clock.showSeconds'), 'stopwatch'),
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
    icon: 'globe',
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
      items: [themeItem()],
    },
    {
      key: 'language',
      label: LANGUAGE_LABEL,
      icon: 'globe',
      items: [languageItem()],
    },
  ];
}
