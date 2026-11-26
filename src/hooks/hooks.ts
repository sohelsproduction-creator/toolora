import { useEffect, useState, useCallback } from 'react';
export function useLocal<T>(key: string, init: T): [T, (v: T) => void] {
  const [v, set] = useState<T>(() => { try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init; } catch { return init; } });
  const save = useCallback((n: T) => { set(n); try { localStorage.setItem(key, JSON.stringify(n)); } catch { /* storage unavailable */ } }, [key]);
  return [v, save];
}
export function useTheme() {
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
  const toggle = () => { const n = !dark; setDark(n); document.documentElement.classList.toggle('dark', n); try { localStorage.theme = n ? 'dark' : 'light'; } catch { /* ignore */ } };
  return { dark, toggle };
}
export function useSeo(title: string, description: string, path: string, jsonLd?: object) {
  useEffect(() => {
    const base = (import.meta.env.VITE_SITE_URL as string) || 'https://your-domain.com';
    document.title = title;
    const set = (sel: string, attr: string, val: string, make: () => HTMLElement) => { let el = document.head.querySelector(sel) as HTMLElement | null; if (!el) { el = make(); document.head.appendChild(el); } el.setAttribute(attr, val); };
    const meta = (k: 'name' | 'property', n: string, c: string) => set(`meta[${k}="${n}"]`, 'content', c, () => { const m = document.createElement('meta'); m.setAttribute(k, n); return m; });
    meta('name', 'description', description); meta('property', 'og:title', title); meta('property', 'og:description', description);
    meta('property', 'og:url', base + path); meta('property', 'og:type', 'website');
    set('link[rel="canonical"]', 'href', base + path, () => { const l = document.createElement('link'); l.rel = 'canonical'; return l; });
    document.getElementById('ld')?.remove();
    if (jsonLd) { const s = document.createElement('script'); s.id = 'ld'; s.type = 'application/ld+json'; s.text = JSON.stringify(jsonLd); document.head.appendChild(s); }
  }, [title, description, path, jsonLd]);
}
