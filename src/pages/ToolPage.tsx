import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { bySlug, tools, type Out, type Vals } from '../config/tools';
import { validateFile } from '../lib/validation';
import { formatBytes } from '../lib/format';
import { site } from '../config/site';
import { useSeo, useLocal } from '../hooks/hooks';
import { AdSlot, btnP, btnS, card } from '../components/ui';
import NotFound from './Static';

function Thumb({ f }: { f: File }) {
  const url = useMemo(() => (f.type.startsWith('image/') ? URL.createObjectURL(f) : ''), [f]);
  useEffect(() => () => { if (url) URL.revokeObjectURL(url); }, [url]);
  return url ? <img src={url} alt="" className="h-12 w-12 rounded-lg object-cover" /> : <div className="h-12 w-12 rounded-lg bg-slate-100 dark:bg-slate-800 grid place-items-center text-xs font-bold">PDF</div>;
}
function Download({ o }: { o: Out }) {
  const url = useMemo(() => URL.createObjectURL(o.blob), [o]);
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  return <li className="flex items-center gap-3 py-2"><span className="flex-1 truncate text-sm">{o.name} <span className="text-slate-500">({formatBytes(o.blob.size)})</span></span>
    <a href={url} download={o.name} className={btnP}>Download</a></li>;
}
export default function ToolPage() {
  const { slug } = useParams(); const tool = bySlug(slug);
  const [files, setFiles] = useState<File[]>([]); const [vals, setVals] = useState<Vals>({});
  const [out, setOut] = useState<Out[]>([]); const [err, setErr] = useState<string[]>([]); const [busy, setBusy] = useState(false); const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null); const [recent, setRecent] = useLocal<string[]>('recent', []);
  const ld = useMemo(() => tool && ({ '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebApplication', name: tool.title, description: tool.blurb, applicationCategory: 'MultimediaApplication', operatingSystem: 'Any', offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } },
    { '@type': 'FAQPage', mainEntity: tool.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) }] }), [tool]);
  useSeo(tool ? `${tool.title} – Free Online, No Upload | ${site.name}` : 'Not found', tool?.blurb ?? '', `/tools/${slug}`, ld);
  useEffect(() => { setFiles([]); setOut([]); setErr([]); if (tool) { setVals(Object.fromEntries(tool.fields.map(f => [f.key, f.def]))); setRecent([tool.slug, ...recent.filter(s => s !== tool.slug)].slice(0, 4)); } /* eslint-disable-next-line */ }, [slug]);
  if (!tool) return <NotFound />;
  const add = async (list: FileList | File[]) => {
    const errs: string[] = []; const ok: File[] = [];
    for (const f of Array.from(list)) { const e = await validateFile(f, tool.accept, site.maxFileMB); e ? errs.push(e) : ok.push(f); }
    setErr(errs); setOut([]); setFiles(tool.multiple ? [...files, ...ok] : ok.slice(0, 1));
  };
  const run = async () => {
    setBusy(true); setErr([]); setOut([]);
    try { setOut(await tool.run(files, vals)); } catch (e) { setErr([e instanceof Error ? e.message : 'Processing failed.']); } finally { setBusy(false); }
  };
  const reset = () => { setFiles([]); setOut([]); setErr([]); if (input.current) input.current.value = ''; };
  const move = (i: number, d: number) => { const n = [...files]; const j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; setFiles(n); };
  const related = tools.filter(t => t.category === tool.category && t.slug !== tool.slug).slice(0, 3);
  const inCls = 'w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent px-3 py-2 text-sm';
  return <div className="mx-auto max-w-3xl px-4 py-8">
    <nav aria-label="Breadcrumb" className="text-sm text-slate-500"><Link to="/" className="hover:underline">Home</Link> / {tool.category} / <span aria-current="page">{tool.title}</span></nav>
    <h1 className="mt-3 text-3xl font-bold">{tool.title}</h1><p className="mt-2 text-slate-600 dark:text-slate-400">{tool.blurb} Files stay in your browser.</p>
    <div role="button" tabIndex={0} aria-label={`Choose ${tool.multiple ? 'files' : 'a file'} or drop here`} onClick={() => input.current?.click()} onKeyDown={e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), input.current?.click())}
      onDragOver={e => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={e => { e.preventDefault(); setDrag(false); add(e.dataTransfer.files); }}
      className={`mt-6 cursor-pointer rounded-2xl border-2 border-dashed p-10 text-center focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${drag ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950' : 'border-slate-300 dark:border-slate-700'}`}>
      <p className="font-medium">Drag & drop or click to choose</p><p className="text-sm text-slate-500 mt-1">{tool.accept.join(', ').toUpperCase()} · up to {site.maxFileMB} MB each</p>
      <input ref={input} type="file" hidden multiple={tool.multiple} accept={tool.accept.map(k => k === 'pdf' ? 'application/pdf' : `image/${k}`).join(',')} onChange={e => e.target.files && add(e.target.files)} /></div>
    {err.length > 0 && <div role="alert" className="mt-4 rounded-xl border border-red-300 bg-red-50 dark:bg-red-950 dark:border-red-800 p-3 text-sm text-red-700 dark:text-red-300">{err.map((e, i) => <p key={i}>{e}</p>)}</div>}
    {files.length === 0 ? <p className="mt-6 text-sm text-slate-500">No files yet. Add {tool.multiple ? 'one or more files' : 'a file'} to begin.</p> : <>
      <ul className={`${card} mt-6 divide-y divide-slate-200 dark:divide-slate-800 px-4`}>{files.map((f, i) => <li key={i} className="flex items-center gap-3 py-3"><Thumb f={f} /><span className="flex-1 truncate text-sm">{f.name}<br /><span className="text-slate-500">{formatBytes(f.size)}</span></span>
        {tool.multiple && <><button className={btnS} aria-label={`Move ${f.name} up`} onClick={() => move(i, -1)}>↑</button><button className={btnS} aria-label={`Move ${f.name} down`} onClick={() => move(i, 1)}>↓</button></>}
        <button className={btnS} aria-label={`Remove ${f.name}`} onClick={() => setFiles(files.filter((_, j) => j !== i))}>✕</button></li>)}</ul>
      {tool.fields.length > 0 && <div className={`${card} mt-4 p-4 grid gap-3 sm:grid-cols-2`}>{tool.fields.map(f => <label key={f.key} className="text-sm grid gap-1">{f.label}
        {f.type === 'select' ? <select className={inCls} value={vals[f.key] ?? ''} onChange={e => setVals({ ...vals, [f.key]: e.target.value })}>{f.options!.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          : <input className={inCls} type={f.type} value={vals[f.key] ?? ''} placeholder={f.hint} onChange={e => setVals({ ...vals, [f.key]: e.target.value })} />}</label>)}</div>}
      <div className="mt-4 flex gap-2"><button className={btnP} disabled={busy} onClick={run}>{busy ? 'Processing…' : 'Process'}</button><button className={btnS} onClick={reset}>Reset</button></div>
      {busy && <div role="status" className="mt-3 text-sm text-slate-500"><span className="inline-block animate-spin mr-2">◌</span>Working locally in your browser. Large files can take a while.</div>}</>}
    {out.length > 0 && <section aria-live="polite" className={`${card} mt-6 px-4 py-2`}><h2 className="font-semibold pt-2">Done: {out.length} file{out.length > 1 ? 's' : ''}</h2><ul className="divide-y divide-slate-200 dark:divide-slate-800">{out.map((o, i) => <Download key={i} o={o} />)}</ul></section>}
    <AdSlot name="toolFooter" />
    <section className="mt-12"><h2 className="text-xl font-semibold">About this tool</h2><p className="mt-2 text-slate-600 dark:text-slate-400">{tool.about}</p>
      <h2 className="text-xl font-semibold mt-8">FAQ</h2>{tool.faq.map(f => <details key={f.q} className="mt-2 rounded-xl border border-slate-200 dark:border-slate-800 p-3"><summary className="cursor-pointer font-medium">{f.q}</summary><p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{f.a}</p></details>)}
      <h2 className="text-xl font-semibold mt-8">Related tools</h2><ul className="mt-2 flex flex-wrap gap-2">{related.map(t => <li key={t.slug}><Link className={btnS + ' inline-block'} to={`/tools/${t.slug}`}>{t.title}</Link></li>)}</ul></section></div>;
}
