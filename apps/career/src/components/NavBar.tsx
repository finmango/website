// The iPhone navigation bar: a back chevron, the title in the middle, and at
// most one text action on the right.
import type { ReactNode } from 'react';
import { go } from '../lib/route';
import { Icon } from './Icon';

export function NavBar({ title, right }: { title: string; right?: ReactNode }) {
  return (
    <header className="nav">
      <button className="nav-back" onClick={() => (history.length > 1 ? history.back() : go('home'))} aria-label="Back">
        <Icon name="back" size={26} stroke={2.2} />
      </button>
      <span className="nav-title">{title}</span>
      {right ?? <span />}
    </header>
  );
}
