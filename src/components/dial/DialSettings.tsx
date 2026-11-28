import { useRef, useState } from 'preact/hooks';

import { optionAngle, optionAt } from '../../lib/dial';
import { settingsText } from '../../state/locale';
import { settings } from '../../state/settings';
import type { Settings } from '../../types';

import {
  type DialCategory,
  type DialItem,
  type DialOption,
  dialCategories,
} from './dialItems';

import './DialSettings.css';

type DialSettingsProps = {
  onClose: () => void;
};

type Level =
  | { kind: 'categories' }
  | { kind: 'items'; category: string }
  | { kind: 'value'; category: string; item: string; before: Settings };

/** Inside this fraction of the radius a drag is a press on the centre, not a turn. */
const RIM_FROM = 0.55;

function findCategory(key: string): DialCategory | undefined {
  return dialCategories().find((category) => category.key === key);
}

function findItem(category: string, key: string): DialItem | undefined {
  return findCategory(category)?.items.find((item) => item.key === key);
}

export function DialSettings({ onClose }: DialSettingsProps) {
  const [level, setLevel] = useState<Level>({ kind: 'categories' });
  const dialRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const enterItem = (category: string, item: DialItem) => {
    setLevel({
      kind: 'value',
      category,
      item: item.key,
      before: settings.value,
    });
  };

  const enterCategory = (category: DialCategory) => {
    const [only] = category.items;

    if (category.items.length === 1 && only) {
      enterItem(category.key, only);
    } else {
      setLevel({ kind: 'items', category: category.key });
    }
  };

  const leaveValue = (category: string) => {
    const items = findCategory(category)?.items ?? [];

    setLevel(
      items.length > 1 ? { kind: 'items', category } : { kind: 'categories' },
    );
  };

  let title = settingsText('settings.title');
  let options: readonly DialOption[] = [];
  let selected = '';
  let pick: (value: string) => void = () => {};

  if (level.kind === 'categories') {
    const categories = dialCategories();

    options = categories.map(({ key, label }) => ({ value: key, label }));
    pick = (value) => {
      const category = categories.find(({ key }) => key === value);

      if (category) {
        enterCategory(category);
      }
    };
  } else if (level.kind === 'items') {
    const category = findCategory(level.category);
    const items = category?.items ?? [];

    title = category?.label ?? title;
    options = items.map(({ key, label }) => ({ value: key, label }));
    pick = (value) => {
      const item = items.find(({ key }) => key === value);

      if (item) {
        enterItem(level.category, item);
      }
    };
  } else {
    const item = findItem(level.category, level.item);

    title = item?.label ?? title;
    options = item?.options ?? [];
    selected = item?.get() ?? '';
    pick = (value) => item?.set(value);
  }

  const asDots = level.kind === 'value';
  const selectedLabel = options.find(({ value }) => value === selected)?.label;

  const pickAt = (event: PointerEvent): boolean => {
    const dial = dialRef.current;

    if (!dial) {
      return false;
    }

    const rect = dial.getBoundingClientRect();
    const radius = rect.width / 2;
    const dx = event.clientX - (rect.left + radius);
    const dy = event.clientY - (rect.top + radius);

    if (Math.hypot(dx, dy) < radius * RIM_FROM) {
      return false;
    }

    const option = options[optionAt(dx, dy, options.length)];

    if (option && option.value !== selected) {
      pick(option.value);
    }

    return true;
  };

  const onPointerDown = (event: PointerEvent) => {
    if (level.kind !== 'value' || !pickAt(event)) {
      return;
    }

    dragging.current = true;
    (event.currentTarget as Element).setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent) => {
    if (dragging.current) {
      pickAt(event);
    }
  };

  const endDrag = () => {
    dragging.current = false;
  };

  return (
    <div class="dial-settings" data-level={level.kind}>
      <div
        class="dial"
        ref={dialRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        {asDots && <div class="dial__string" />}

        {options.map((option, index) => (
          <button
            key={option.value}
            type="button"
            class="dial__option"
            data-shape={asDots ? 'dot' : 'label'}
            aria-pressed={level.kind === 'value' ? option.value === selected : undefined}
            aria-label={asDots ? option.label : undefined}
            style={{ '--angle': `${optionAngle(index, options.length)}deg` }}
            onClick={() => pick(option.value)}
          >
            {!asDots && option.label}
          </button>
        ))}

        <div class="dial__centre">
          <p class="dial__title">{title}</p>
          {level.kind === 'value' && (
            <p class="dial__value">{selectedLabel}</p>
          )}
          <div class="dial__actions">
            {level.kind === 'categories' && (
              <button type="button" class="dial__action" onClick={onClose}>
                {settingsText('settings.close')}
              </button>
            )}
            {level.kind === 'items' && (
              <button
                type="button"
                class="dial__action"
                onClick={() => setLevel({ kind: 'categories' })}
              >
                {settingsText('dial.back')}
              </button>
            )}
            {level.kind === 'value' && (
              <>
                <button
                  type="button"
                  class="dial__action"
                  onClick={() => {
                    settings.value = level.before;
                    leaveValue(level.category);
                  }}
                >
                  {settingsText('dial.cancel')}
                </button>
                <button
                  type="button"
                  class="dial__action"
                  data-primary="true"
                  onClick={() => leaveValue(level.category)}
                >
                  {settingsText('dial.done')}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
