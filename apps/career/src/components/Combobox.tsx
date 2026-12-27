// Search box with a suggestion list. ARIA 1.2 combobox pattern, keyboard and touch.
import { useEffect, useId, useState, type ReactNode } from 'react';
import { Icon, type IconName } from './Icon';

interface Props<T> {
  label: string;
  placeholder: string;
  icon: IconName;
  value: T | null;
  text: (v: T) => string;
  search: (q: string) => Promise<T[]>;
  keyOf: (v: T) => string;
  render: (v: T) => ReactNode;
  onChange: (v: T | null) => void;
  inputId?: string;
}

export function Combobox<T>({ label, placeholder, icon, value, text: toText, search, keyOf, render, onChange, inputId }: Props<T>) {
  const autoId = useId();
  const id = inputId ?? autoId;
  const [text, setText] = useState(value ? toText(value) : '');
  const [results, setResults] = useState<T[]>([]);
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);

  useEffect(() => { if (value) setText(toText(value)); }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (value && text === toText(value)) return;
    let live = true;
    const t = setTimeout(() => {
      search(text).then((r) => { if (live) { setResults(r); setActive(-1); setOpen(true); } }).catch(() => live && setResults([]));
    }, 120);
    return () => { live = false; clearTimeout(t); };
  }, [text, value]); // eslint-disable-line react-hooks/exhaustive-deps

  const choose = (v: T) => { onChange(v); setText(toText(v)); setOpen(false); };
  const showList = open && results.length > 0;

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="input-wrap">
        <Icon name={icon} size={20} />
        <input
          id={id}
          role="combobox"
          aria-expanded={showList}
          aria-controls={`${id}-list`}
          aria-activedescendant={showList && active >= 0 ? `${id}-${active}` : undefined}
          aria-autocomplete="list"
          autoComplete="off"
          placeholder={placeholder}
          value={text}
          onChange={(e) => { setText(e.target.value); if (value) onChange(null); }}
          onKeyDown={(e) => {
            if (!showList) return;
            if (e.key === 'ArrowDown') { setActive((a) => Math.min(a + 1, results.length - 1)); e.preventDefault(); }
            else if (e.key === 'ArrowUp') { setActive((a) => Math.max(a - 1, 0)); e.preventDefault(); }
            else if (e.key === 'Enter' && active >= 0) { choose(results[active]); e.preventDefault(); }
            else if (e.key === 'Escape') setOpen(false);
          }}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
        />
      </div>
      {showList && (
        <ul className="listbox" role="listbox" id={`${id}-list`} aria-label={label}>
          {results.map((r, n) => (
            <li key={keyOf(r)} id={`${id}-${n}`} role="option" aria-selected={n === active} onMouseDown={(e) => { e.preventDefault(); choose(r); }}>
              {render(r)}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
