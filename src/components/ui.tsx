import { Link, NavLink } from 'react-router-dom';
import { useState, type ReactNode } from 'react';
import { tools, type Tool } from '../config/tools';
import { site } from '../config/site';
import { ads, type AdSlotName } from '../config/ads';
import { useTheme, useLocal } from '../hooks/hooks';

export const card = 'rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900';
export const btn = 'rounded-xl px-4 py-2 text-sm font-medium transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50';
export const btnP = `${btn} bg-gradient-to-r from-blue-600 to-violet-600 text-white hover:opacity-90`;
export const btnS = `${btn} border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800`;

/** Reserved-space ad slot. Renders nothing at all while disabled (no layout cost, no scripts). */
export function AdSlot({ name }: { name: AdSlotName }) {
  const s = ads.slots[name];
  if (!ads.enabled || !s.enabled || !s.scriptSrc) return null;
  return <aside aria-label="Advertisement" className="my-6 flex items-center justify-center rounded-xl border border-dashed border-slate-300 text-xs text-slate-400" style={{ minHeight: s.minHeight }}>
    <span>Advertisement</span><script async src={s.scriptSrc} /></aside>;
}
export function ToolCard({ t }: { t: Tool }) {
  const [favs, setFavs] = useLocal<string[]>('favs', []);
  const on = favs.includes(t.slug);
  return <div className={`${card} p-5 hover:shadow-md hover:border-indigo-400 transition relative`}>
    <Link to={`/tools/${t.slug}`} className="block focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-xl">
      <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">{t.category}</span>
      <h3 className="mt-1 font-semibold">{t.title}</h3><p className="mt-1 text-sm text-slate-600 dark:text-slate-400 pr-6">{t.blurb}</p></Link>
    <button aria-pressed={on} aria-label={`${on ? 'Remove' : 'Add'} ${t.title} favorite`} onClick={() => setFavs(on ? favs.filter(s => s !== t.slug) : [...favs, t.slug])} className="absolute top-4 right-4 text-lg">{on ? '★' : '☆'}</button></div>;
}
export function Layout({ children }: { children: ReactNode }) {
  const { dark, toggle } = useTheme(); const [open, setOpen] = useState(false); const [dd, setDd] = useState(false);
  const link = ({ isActive }: { isActive: boolean }) => `px-3 py-2 rounded-lg text-sm ${isActive ? 'text-indigo-600' : 'hover:text-indigo-600'}`;
  return <div className="min-h-screen flex flex-col">
    <header className="sticky top-0 z-30 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-950/90 backdrop-blur">
      <nav aria-label="Main" className="mx-auto max-w-6xl px-4 h-14 flex items-center gap-2">
        <Link to="/" className="font-bold text-lg bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent mr-4">{site.name}</Link>
        <div className="hidden md:flex items-center gap-1 relative" onMouseLeave={() => setDd(false)}>
          <button aria-expanded={dd} aria-haspopup="true" onClick={() => setDd(!dd)} onMouseEnter={() => setDd(true)} className="px-3 py-2 text-sm rounded-lg hover:text-indigo-600">Tools ▾</button>
          {dd && <div className={`${card} absolute top-full left-0 w-72 p-2 shadow-lg max-h-96 overflow-auto`}>{tools.map(t => <Link key={t.slug} to={`/tools/${t.slug}`} onClick={() => setDd(false)} className="block px-3 py-2 rounded-lg text-sm hover:bg-slate-100 dark:hover:bg-slate-800">{t.title}</Link>)}</div>}
          <NavLink to="/about" className={link}>About</NavLink></div>
        <div className="ml-auto flex items-center gap-2">
          <button onClick={toggle} aria-label="Toggle dark mode" aria-pressed={dark} className={btnS}>{dark ? '☀' : '☾'}</button>
          <button className={`${btnS} md:hidden`} aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)}>☰</button></div></nav>
      {open && <div className="md:hidden border-t border-slate-200 dark:border-slate-800 p-3 grid gap-1" onClick={() => setOpen(false)}>
        {tools.map(t => <Link key={t.slug} to={`/tools/${t.slug}`} className="px-3 py-2 rounded-lg text-sm hover:bg-slate-100 dark:hover:bg-slate-800">{t.title}</Link>)}
        <Link to="/about" className="px-3 py-2 text-sm">About</Link></div>}
    </header>
    <main className="flex-1">{children}</main>
    <footer className="border-t border-slate-200 dark:border-slate-800 mt-16"><div className="mx-auto max-w-6xl px-4 py-10 grid gap-8 sm:grid-cols-3 text-sm">
      <div><p className="font-bold">{site.name}</p><p className="mt-2 text-slate-600 dark:text-slate-400">{site.tagline}</p></div>
      <div><p className="font-semibold">Tools</p><ul className="mt-2 space-y-1">{tools.slice(0, 7).map(t => <li key={t.slug}><Link className="hover:text-indigo-600" to={`/tools/${t.slug}`}>{t.title}</Link></li>)}</ul></div>
      <div><p className="font-semibold">Company</p><ul className="mt-2 space-y-1">{[['/about', 'About'], ['/contact', 'Contact'], ['/privacy', 'Privacy Policy'], ['/terms', 'Terms']].map(([p, l]) => <li key={p}><Link className="hover:text-indigo-600" to={p}>{l}</Link></li>)}</ul></div>
      <p className="sm:col-span-3 text-slate-500">© {new Date().getFullYear()} {site.business}</p></div></footer></div>;
}
