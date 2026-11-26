import { useState } from 'react';
import { tools } from '../config/tools';
import { ToolCard, AdSlot } from '../components/ui';
import { useSeo, useLocal } from '../hooks/hooks';
import { site } from '../config/site';
export default function Home() {
  useSeo(`${site.name} – Free Image & PDF Tools`, 'Free image and PDF tools that run in your browser. Compress, convert, resize, merge and split files without uploading them.', '/');
  const [q, setQ] = useState(''); const [cat, setCat] = useState<'All' | 'Image' | 'PDF'>('All');
  const [recent] = useLocal<string[]>('recent', []); const [favs] = useLocal<string[]>('favs', []);
  const list = tools.filter(t => (cat === 'All' || t.category === cat) && (t.title + t.blurb).toLowerCase().includes(q.toLowerCase()));
  const pick = (s: string[]) => s.map(x => tools.find(t => t.slug === x)).filter(Boolean) as typeof tools;
  const Grid = ({ items }: { items: typeof tools }) => <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{items.map(t => <ToolCard key={t.slug} t={t} />)}</div>;
  return <div className="mx-auto max-w-6xl px-4">
    <section className="py-16 text-center"><h1 className="text-4xl sm:text-5xl font-bold tracking-tight">Your Files. Your Tools. One Place.</h1>
      <p className="mt-4 text-slate-600 dark:text-slate-400 max-w-xl mx-auto">Free image and PDF tools that run entirely in your browser. Your files stay on your device.</p>
      <label className="sr-only" htmlFor="s">Search tools</label>
      <input id="s" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search tools, e.g. compress, merge, WebP…" className="mt-8 w-full max-w-lg rounded-xl border border-slate-300 dark:border-slate-700 bg-transparent px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      <div role="group" aria-label="Categories" className="mt-4 flex justify-center gap-2">{(['All', 'Image', 'PDF'] as const).map(c => <button key={c} aria-pressed={cat === c} onClick={() => setCat(c)} className={`rounded-full px-4 py-1.5 text-sm border ${cat === c ? 'bg-indigo-600 text-white border-indigo-600' : 'border-slate-300 dark:border-slate-700'}`}>{c}</button>)}</div></section>
    <AdSlot name="homeBanner" />
    {favs.length > 0 && <section className="mb-10"><h2 className="font-semibold mb-3">Favorites</h2><Grid items={pick(favs)} /></section>}
    {recent.length > 0 && <section className="mb-10"><h2 className="font-semibold mb-3">Recently used</h2><Grid items={pick(recent)} /></section>}
    {!q && cat === 'All' && <section className="mb-10"><h2 className="font-semibold mb-3">Popular tools</h2><Grid items={tools.filter(t => t.popular)} /></section>}
    <section><h2 className="font-semibold mb-3">{q || cat !== 'All' ? 'Results' : 'All tools'}</h2>{list.length ? <Grid items={list} /> : <p className="text-slate-500">No tools match “{q}”.</p>}</section></div>;
}
