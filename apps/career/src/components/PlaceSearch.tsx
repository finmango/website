import { placeText, searchPlaces, type Place } from '../lib/data';
import { Combobox } from './Combobox';

export function PlaceSearch({ value, onChange }: { value: Place | null; onChange: (p: Place | null) => void }) {
  return (
    <Combobox<Place>
      label="Where you live or want to work"
      placeholder="City or county"
      icon="pin"
      value={value}
      text={placeText}
      search={searchPlaces}
      keyOf={(p) => `${p.label}-${p.county}`}
      render={(p) => (<><strong>{p.label}, {p.state}</strong>{p.label !== p.countyName && <span>{p.countyName}</span>}</>)}
      onChange={onChange}
    />
  );
}
