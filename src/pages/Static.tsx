import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { site } from '../config/site';
import { useSeo } from '../hooks/hooks';
const Page = ({ t, d, p, children }: { t: string; d: string; p: string; children: ReactNode }) => { useSeo(`${t} | ${site.name}`, d, p);
  return <div className="mx-auto max-w-3xl px-4 py-10 space-y-4 leading-relaxed [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:pt-4"><h1 className="text-3xl font-bold">{t}</h1>{children}</div>; };
export const About = () => <Page t="About" d="About Toolora, free private browser-based image and PDF tools." p="/about"><p>{site.name} offers free image and PDF tools that run in your browser using JavaScript, so your files are not uploaded to our servers.</p><p>Browser processing has limits: very large files can be slow or run out of memory on low-powered devices.</p></Page>;
export const Contact = () => <Page t="Contact" d="Contact Toolora." p="/contact"><p>Email: <a className="text-indigo-600 underline" href={`mailto:${site.email}`}>{site.email}</a></p><p>Operated by {site.business}. Edit these details in <code>.env</code> / <code>src/config/site.ts</code>.</p></Page>;
export const Privacy = () => <Page t="Privacy Policy" d="How Toolora handles your files and data." p="/privacy"><p>Draft template. Have it reviewed against the laws that apply to you before launch.</p>
  <h2>Your files</h2><p>Tools process files locally in your browser. Files are not uploaded to our servers, and file contents are never placed in URLs or logs.</p>
  <h2>Data stored on your device</h2><p>We store your theme, favorites and recently used tools in your browser's localStorage. This never leaves your device.</p>
  <h2>Advertising</h2><p>Ads are currently disabled. If enabled, ad networks may use cookies or similar technologies; this policy and a consent mechanism must be updated first where required (e.g. EU/UK).</p>
  <h2>Hosting</h2><p>Our host may keep standard server logs (such as IP address and requested page).</p><h2>Contact</h2><p>{site.business}, <a className="underline" href={`mailto:${site.email}`}>{site.email}</a></p></Page>;
export const Terms = () => <Page t="Terms of Use" d="Terms of use for Toolora." p="/terms"><p>Draft template. Have it reviewed before launch.</p><h2>Use of the service</h2><p>The tools are provided free and “as is”, without warranties. Keep a copy of your original files; we are not liable for loss or damage arising from use of the tools.</p><h2>Your content</h2><p>You are responsible for having the right to process the files you use.</p><h2>Contact</h2><p>{site.business}, {site.email}</p></Page>;
export default function NotFound() { useSeo('Page not found', 'The page you requested does not exist.', '/404'); return <div className="mx-auto max-w-3xl px-4 py-20 text-center"><h1 className="text-3xl font-bold">Page not found</h1><Link to="/" className="mt-4 inline-block text-indigo-600 underline">Back to all tools</Link></div>; }
