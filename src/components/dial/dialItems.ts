import { ADJACENT_DAYS, WEEK_STARTS } from '../../lib/calendar';
import { DATE_FORMATS, formatDate } from '../../lib/dateFormat';
import type { FaceId } from '../../lib/faces';
import { LOCALE_SETTINGS } from '../../lib/i18n';
import { bandStartHour, TIME_BANDS, type TimeBand } from '../../lib/schedule';
import { THEMES } from '../../lib/theme';
import { displayLocale, settingsText } from '../../state/locale';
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
  /** The face whose look the category changes, to be shown while it is set */
  face?: FaceId;
  /** Whether its changes show on the screen, and so are worth uncovering it for */
  preview: boolean;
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
 * The date rides on the calendar's face in the single-face layout, so it is
 * set here, and only while that face is shown.
 *
 * Each format is labelled with today as it would read, in the dashboard's
 * language rather than the settings', since that is what the face will say.
 */
function calendarItems(): DialItem[] {
  const show = toggleItem('showCalendar', settingsText('dial.showCalendar'));

  if (!settings.value.showCalendar) {
    return [show];
  }

  const items = [
    show,
    choiceItem(
      'weekStart',
      settingsText('calendar.weekStart'),
      WEEK_STARTS.map((value) => ({
        value,
        label: settingsText(`weekStart.${value}`),
      })),
    ),
    choiceItem(
      'adjacentDays',
      settingsText('calendar.adjacentDays'),
      ADJACENT_DAYS.map((value) => ({
        value,
        label: settingsText(`adjacentDays.${value}`),
      })),
    ),
    toggleItem('showDate', settingsText('dial.showDate')),
  ];

  if (settings.value.showDate) {
    const today = new Date();

    items.push(
      choiceItem(
        'dateFormat',
        settingsText('date.format'),
        DATE_FORMATS.map((value) => ({
          value,
          label: formatDate(displayLocale.value, value, today),
        })),
      ),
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
      face: 'clock',
      preview: true,
      items: clockItems(),
    },
    {
      key: 'calendar',
      label: settingsText('section.calendar'),
      icon: 'calendar',
      face: 'calendar',
      preview: true,
      items: calendarItems(),
    },
    {
      key: 'theme',
      label: settingsText('section.theme'),
      icon: 'palette',
      preview: true,
      items: themeItems(),
    },
    {
      key: 'language',
      label: LANGUAGE_LABEL,
      icon: 'globe',
      preview: false,
      items: [languageItem()],
    },
  ];
}
