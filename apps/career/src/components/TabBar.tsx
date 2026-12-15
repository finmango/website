import type { Tab } from '../lib/route';
import { Icon } from './Icon';

const TABS: { id: Tab; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'search', label: 'Search' },
  { id: 'stories', label: 'Stories' },
  { id: 'saved', label: 'Saved' },
];

export function TabBar({ current }: { current: Tab }) {
  return (
    <nav className="tabbar" aria-label="Main">
      {TABS.map((t) => (
        <a key={t.id} href={`#/${t.id}`} className="tab" aria-current={t.id === current ? 'page' : undefined}>
          <Icon name={t.id} />
          <span>{t.label}</span>
        </a>
      ))}
    </nav>
  );
}
