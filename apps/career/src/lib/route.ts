// A tiny hash router: #/home, #/stories, #/story/<id>, #/about?.., #/result?job=..&place=..&who=..&hours=..&offer=..
// Hash routes work on Cloudflare Pages and inside a Capacitor app with no
// server rewrites. Result inputs live in the URL, so a link can be shared.
import { useEffect, useState } from 'react';

export type Tab = 'home' | 'search' | 'stories' | 'saved';
export interface Route { tab: Tab; story?: string; result?: URLSearchParams; about?: URLSearchParams; notes?: boolean; classroom?: boolean }

export function parseRoute(hash: string): Route {
  const [path, query = ''] = hash.replace(/^#\/?/, '').split('?');
  const [first = 'home', second] = path.split('/');
  if (first === 'story' && second) return { tab: 'stories', story: decodeURIComponent(second) };
  if (first === 'result') return { tab: 'home', result: new URLSearchParams(query) };
  if (first === 'notes') return { tab: 'home', notes: true };
  if (first === 'class') return { tab: 'home', classroom: true };
  if (first === 'about') return { tab: 'home', about: new URLSearchParams(query) };
  return { tab: (['home', 'search', 'stories', 'saved'] as Tab[]).includes(first as Tab) ? (first as Tab) : 'home' };
}

export const go = (path: string) => { location.hash = `#/${path}`; };

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(location.hash));
  useEffect(() => {
    const on = () => { setRoute(parseRoute(location.hash)); window.scrollTo(0, 0); };
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  return route;
}
