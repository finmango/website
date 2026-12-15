import { useState } from 'react';
import { PlaceSearch } from '../components/PlaceSearch';
import type { Place } from '../lib/data';

export function Search() {
  const [place, setPlace] = useState<Place | null>(null);
  return (
    <main className="screen" id="main" tabIndex={-1}>
      <header className="top"><h1>Search</h1></header>
      <section className="card">
        <PlaceSearch value={place} onChange={setPlace} />
        <p className="muted">Job search with common nicknames arrives with the calculator.</p>
      </section>
    </main>
  );
}
