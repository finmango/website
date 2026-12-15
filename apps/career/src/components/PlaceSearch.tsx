// Place combobox: type a city or county, pick one. ARIA 1.2 combobox pattern.
import { useEffect, useId, useState } from 'react';
import { placeText, searchPlaces, type Place } from '../lib/data';
import { Icon } from './Icon';

export function PlaceSearch({ value, onChange }: { value: Place | null; onChange: (p: Place | null) => void }) {
  const id = useId();
  const [text, setText] = useState(value ? placeText(value) : '');
  const [results, setResults] = useState<Place[]>([]);
  const [active, setActive] = useState(-1);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (value && text === placeText(value)) return;
    let live = true;
    const t = setTimeout(() => {
      searchPlaces(text).then((r) => { if (live) { setResults(r); setActive(-1); setOpen(true); } }).catch(() => live && setResults([]));
    }, 120);
    return () => { live = false; clearTimeout(t); };
  }, [text, value]);

  const choose = (p: Place) => { onChange(p); setText(placeText(p)); setOpen(false); };
  const showList = open && results.length > 0;

  return (
    <div className="field">
      <label htmlFor={id}>Where you live or want to work</label>
      <div className="input-wrap">
        <Icon name="pin" size={20} />
        <input
          id={id}
          role="combobox"
          aria-expanded={showList}
          aria-controls={`${id}-list`}
          aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined}
          aria-autocomplete="list"
          autoComplete="off"
          placeholder="City or county"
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
        <ul className="listbox" role="listbox" id={`${id}-list`} aria-label="Places">
          {results.map((p, n) => (
            <li
              key={`${p.label}-${p.county}`}
              id={`${id}-${n}`}
              role="option"
              aria-selected={n === active}
              onMouseDown={(e) => { e.preventDefault(); choose(p); }}
            >
              <strong>{p.label}, {p.state}</strong>
              {p.label !== p.countyName && <span>{p.countyName}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
