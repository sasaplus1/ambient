import { useLayoutEffect, useRef } from 'preact/hooks';

import type { DialItem, DialOption } from './dialItems';

import './DialForm.css';

type ChoicesProps = {
  options: readonly DialOption[];
  selected: string;
  onSelect: (value: string) => void;
};

function Choices({ options, selected, onSelect }: ChoicesProps) {
  return (
    <div class="dial-form__choices">
      {options.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          class="dial-form__choice"
          aria-pressed={value === selected}
          onClick={() => onSelect(value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

type SwatchesProps = ChoicesProps & {
  layout: 'grid' | 'strip';
};

function Swatches({ options, selected, onSelect, layout }: SwatchesProps) {
  const ref = useRef<HTMLDivElement>(null);
  const first = useRef({
    strip: layout === 'strip',
    index: options.findIndex(({ value }) => value === selected),
  });

  useLayoutEffect(() => {
    const { strip, index } = first.current;
    const box = ref.current;
    const swatch = box?.children[index];

    if (strip && box && swatch instanceof HTMLElement) {
      box.scrollLeft = swatch.offsetLeft - (box.clientWidth - swatch.offsetWidth) / 2;
    }
  }, []);

  return (
    <div class="dial-form__swatches" data-layout={layout} ref={ref}>
      {options.map(({ value, label, swatch }) => (
        <button
          key={value}
          type="button"
          class="dial-form__swatch"
          aria-pressed={value === selected}
          aria-label={label}
          title={label}
          style={
            swatch && {
              backgroundColor: swatch.bg,
              backgroundImage: swatch.gradient ?? 'none',
              color: swatch.fg,
            }
          }
          onClick={() => onSelect(value)}
        >
          Aa
        </button>
      ))}
    </div>
  );
}

type RowProps = {
  item: DialItem;
  labelled: boolean;
};

function Row({ item, labelled }: RowProps) {
  const selected = item.get();
  const select = (value: string) => {
    if (value !== selected) {
      item.set(value);
    }
  };

  if (item.control === 'toggle') {
    const on = selected === 'true';

    return (
      <div class="dial-form__row" data-control="toggle">
        <span class="dial-form__label">{item.label}</span>
        <button
          type="button"
          role="switch"
          class="dial-form__switch"
          aria-checked={on}
          aria-label={item.label}
          onClick={() => select(String(!on))}
        />
      </div>
    );
  }

  const props = { options: item.options, selected, onSelect: select };

  return (
    <div class="dial-form__row">
      {labelled && <span class="dial-form__label">{item.label}</span>}
      {item.control === 'choice' ? (
        <Choices {...props} />
      ) : (
        <Swatches
          {...props}
          layout={item.control === 'strip' ? 'strip' : 'grid'}
        />
      )}
    </div>
  );
}

/**
 * A lone item goes without its name, which the panel's title already gives,
 * and sits centred under that title instead.
 */
export function DialForm({ items }: { items: readonly DialItem[] }) {
  return (
    <div class="dial-form" data-lone={items.length === 1}>
      {items.map((item) => (
        <Row key={item.key} item={item} labelled={items.length > 1} />
      ))}
    </div>
  );
}
