// A tiny hash router: #/home, #/stories, #/story/<id>. Hash routes work on
// Cloudflare Pages and inside a Capacitor app with no server rewrites.
import { useEffect, useState } from 'react';

export type Tab = 'home' | 'search' | 'stories' | 'saved';
export interface Route { tab: Tab; story?: string }

export function parseRoute(hash: string): Route {
  const [, first = 'home', second] = hash.replace(/^#/, '').split('/');
  if (first === 'story' && second) return { tab: 'stories', story: decodeURIComponent(second) };
  return { tab: (['home', 'search', 'stories', 'saved'] as Tab[]).includes(first as Tab) ? (first as Tab) : 'home' };
}

export const go = (path: string) => { location.hash = `#/${path}`; };

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(location.hash));
  useEffect(() => {
    const on = () => setRoute(parseRoute(location.hash));
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  return route;
}
