import { useEffect, useState } from 'preact/hooks';

import { optionAngle } from '../../lib/dial';
import type { FaceId } from '../../lib/faces';
import { settingsText } from '../../state/locale';
import { settings } from '../../state/settings';
import type { Settings } from '../../types';

import { DialIcon, type DialIconName } from './DialIcon';
import { DialForm } from './DialForm';
import { type DialCategory, dialCategories } from './dialItems';

import './DialSettings.css';

type DialSettingsProps = {
  onClose: () => void;
  /** Told which face the open category changes, or undefined for none */
  onFace?: (face: FaceId | undefined) => void;
};

type Level =
  | { kind: 'categories' }
  | { kind: 'form'; category: string; before: Settings };

type ActionButtonProps = {
  icon: DialIconName;
  label: string;
  primary?: boolean;
  onClick: () => void;
};

function ActionButton({ icon, label, primary, onClick }: ActionButtonProps) {
  return (
    <button
      type="button"
      class="dial__action"
      data-primary={primary}
      aria-label={label}
      onClick={onClick}
    >
      <DialIcon name={icon} />
    </button>
  );
}

function PeekButton({ onPeek }: { onPeek: (peeking: boolean) => void }) {
  const stop = () => onPeek(false);

  return (
    <button
      type="button"
      class="dial__action dial__peek"
      aria-label={settingsText('dial.peek')}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        onPeek(true);
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onLostPointerCapture={stop}
      // A long press would otherwise open the browser's menu over the face
      onContextMenu={(event) => event.preventDefault()}
    >
      <DialIcon name="eye" />
    </button>
  );
}

function findCategory(key: string): DialCategory | undefined {
  return dialCategories().find((category) => category.key === key);
}

export function DialSettings({ onClose, onFace }: DialSettingsProps) {
  const [level, setLevel] = useState<Level>({ kind: 'categories' });
  const [peeking, setPeeking] = useState(false);
  const face =
    level.kind === 'form' ? findCategory(level.category)?.face : undefined;

  useEffect(() => {
    onFace?.(face);
  }, [face, onFace]);

  if (level.kind === 'form') {
    const category = findCategory(level.category);

    return (
      <div
        class="dial-settings"
        data-level={level.kind}
        data-category={level.category}
        data-peeking={peeking}
      >
        <div class="dial">
          <div class="dial__panel">
            <p class="dial__title">{category?.label}</p>
            <div class="dial__body" key={level.category}>
              <DialForm items={category?.items ?? []} />
            </div>
            <div class="dial__actions">
              {category?.preview && <PeekButton onPeek={setPeeking} />}
              <ActionButton
                icon="close"
                label={settingsText('dial.cancel')}
                onClick={() => {
                  settings.value = level.before;
                  setLevel({ kind: 'categories' });
                }}
              />
              <ActionButton
                icon="done"
                label={settingsText('dial.done')}
                primary
                onClick={() => setLevel({ kind: 'categories' })}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  const categories = dialCategories();

  return (
    <div class="dial-settings" data-level={level.kind}>
      <div class="dial">
        {categories.map((category, index) => (
          <button
            key={category.key}
            type="button"
            class="dial__option"
            style={{ '--angle': `${optionAngle(index, categories.length)}deg` }}
            onClick={() =>
              setLevel({
                kind: 'form',
                category: category.key,
                before: settings.value,
              })
            }
          >
            <span class="dial__icon">
              <DialIcon name={category.icon} />
            </span>
            <span class="dial__label">{category.label}</span>
          </button>
        ))}

        <div class="dial__centre">
          <div class="dial__actions">
            <ActionButton
              icon="close"
              label={settingsText('settings.close')}
              onClick={onClose}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
