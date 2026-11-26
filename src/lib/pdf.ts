import { PDFDocument } from 'pdf-lib';
import * as pdfjs from 'pdfjs-dist';
import worker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
pdfjs.GlobalWorkerOptions.workerSrc = worker;
const buf = (f: File) => f.arrayBuffer();
const load = async (f: File) => PDFDocument.load(await buf(f)).catch(() => { throw new Error(`${f.name}: not a valid or readable PDF (it may be encrypted or damaged).`); });
// Copy into a fresh Uint8Array so it is backed by a plain ArrayBuffer (not SharedArrayBuffer), which BlobPart requires.
const toBlob = (b: Uint8Array) => new Blob([new Uint8Array(b)], { type: 'application/pdf' });

/** "1-3, 5, 8-" -> zero-based page indexes. Throws on bad input. */
export function parsePages(spec: string, total: number): number[] {
  const out: number[] = [];
  for (const part of spec.split(',').map(s => s.trim()).filter(Boolean)) {
    const m = /^(\d+)(?:\s*-\s*(\d*))?$/.exec(part);
    if (!m) throw new Error(`Invalid page range "${part}".`);
    const a = +m[1], b = m[2] === undefined ? a : m[2] === '' ? total : +m[2];
    if (a < 1 || b > total || a > b) throw new Error(`Range "${part}" is outside 1–${total}.`);
    for (let i = a; i <= b; i++) out.push(i - 1);
  }
  if (!out.length) throw new Error('Enter at least one page.');
  return out;
}
export async function mergePdfs(files: File[]): Promise<Blob> {
  const out = await PDFDocument.create();
  for (const f of files) { const d = await load(f); (await out.copyPages(d, d.getPageIndices())).forEach(p => out.addPage(p)); }
  return toBlob(await out.save());
}
/** Extract/reorder pages. Used by the Page Organizer ("3,1,2" reorders; omitted pages are removed). */
export async function pickPages(f: File, spec: string): Promise<Blob> {
  const d = await load(f), out = await PDFDocument.create();
  (await out.copyPages(d, parsePages(spec, d.getPageCount()))).forEach(p => out.addPage(p));
  return toBlob(await out.save());
}
export async function splitPdf(f: File, spec: string): Promise<Blob[]> {
  const d = await load(f);
  const groups = spec.trim() ? spec.split(',').map(s => s.trim()).filter(Boolean) : d.getPageIndices().map(i => String(i + 1));
  const res: Blob[] = [];
  for (const g of groups) { const out = await PDFDocument.create(); (await out.copyPages(d, parsePages(g, d.getPageCount()))).forEach(p => out.addPage(p)); res.push(toBlob(await out.save())); }
  return res;
}
export async function imagesToPdf(files: File[]): Promise<Blob> {
  const out = await PDFDocument.create();
  for (const f of files) {
    const bytes = new Uint8Array(await buf(f)), jpg = bytes[0] === 0xff;
    const img = await (jpg ? out.embedJpg(bytes) : out.embedPng(bytes)).catch(() => { throw new Error(`${f.name}: could not embed image. Use JPG or PNG (convert WebP first).`); });
    out.addPage([img.width, img.height]).drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
  }
  return toBlob(await out.save());
}
async function renderPages(f: File, scale: number, mime: string, q: number) {
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await buf(f)) }).promise.catch(() => { throw new Error(`${f.name}: not a valid or readable PDF.`); });
  const pages: { blob: Blob; w: number; h: number }[] = [];
  for (let i = 1; i <= doc.numPages; i++) {
    const p = await doc.getPage(i), vp = p.getViewport({ scale }), base = p.getViewport({ scale: 1 });
    const c = document.createElement('canvas'); c.width = Math.ceil(vp.width); c.height = Math.ceil(vp.height);
    await p.render({ canvasContext: c.getContext('2d')!, viewport: vp, canvas: c } as never).promise;
    const blob = await new Promise<Blob>((r, j) => c.toBlob(b => b ? r(b) : j(new Error('Encoding failed')), mime, q));
    pages.push({ blob, w: base.width, h: base.height });
  }
  return pages;
}
export const pdfToImages = (f: File, scale: number, mime: string, q: number) => renderPages(f, scale, mime, q).then(p => p.map(x => x.blob));
/** Rasterizes every page to JPEG. Text becomes pixels (no longer selectable/searchable). */
export async function compressPdfRaster(f: File, scale: number, q: number): Promise<Blob> {
  const pages = await renderPages(f, scale, 'image/jpeg', q), out = await PDFDocument.create();
  for (const p of pages) { const img = await out.embedJpg(new Uint8Array(await p.blob.arrayBuffer())); out.addPage([p.w, p.h]).drawImage(img, { x: 0, y: 0, width: p.w, height: p.h }); }
  return toBlob(await out.save());
}
