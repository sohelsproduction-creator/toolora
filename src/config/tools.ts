import imageCompression from 'browser-image-compression';
import { renderImage } from '../lib/image';
import * as P from '../lib/pdf';
import { baseName } from '../lib/format';
import type { Kind } from '../lib/validation';

export interface Out { name: string; blob: Blob }
export type Vals = Record<string, string>;
export interface Field { key: string; label: string; type: 'number' | 'text' | 'select'; def: string; options?: string[][]; hint?: string }
export interface Tool {
  slug: string; title: string; category: 'Image' | 'PDF'; blurb: string; about: string;
  accept: Kind[]; multiple: boolean; fields: Field[]; popular?: boolean;
  faq: { q: string; a: string }[];
  run: (files: File[], v: Vals) => Promise<Out[]>;
}
const IMG: Kind[] = ['jpeg', 'png', 'webp'];
const ext: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
const num = (s: string) => (s.trim() === '' ? undefined : Number(s));
const fmtField: Field = { key: 'mime', label: 'Output format', type: 'select', def: 'image/png', options: [['image/png', 'PNG'], ['image/jpeg', 'JPG'], ['image/webp', 'WebP']] };
const qField: Field = { key: 'q', label: 'Quality (1–100, JPG/WebP)', type: 'number', def: '90' };
const privacyFaq = { q: 'Are my files uploaded?', a: 'No. Processing happens in your browser; files are never sent to a server.' };
const imgJob = (suffix: string, f: (v: Vals, file: File) => Parameters<typeof renderImage>[1]) =>
  async (files: File[], v: Vals): Promise<Out[]> => Promise.all(files.map(async file => {
    const o = f(v, file); const blob = await renderImage(file, o);
    return { name: `${baseName(file.name)}-${suffix}.${ext[o.mime]}`, blob };
  }));
const toFmt = (mime: string): Parameters<typeof imgJob>[1] => v => ({ mime, q: Number(v.q || 90) / 100 });
const pdfOut = (name: string, blob: Blob): Out[] => [{ name, blob }];

export const tools: Tool[] = [
  { slug: 'image-compressor', title: 'Image Compressor', category: 'Image', popular: true, accept: IMG, multiple: true,
    blurb: 'Reduce JPEG, PNG and WebP file size in your browser.',
    about: 'Compression re-encodes an image with a smaller byte budget. JPEG and WebP are lossy, so lower quality saves more space but removes detail; PNG is lossless, so savings are usually smaller. Dimensions are kept unless you set a max size. If the result is not smaller, you are told.',
    fields: [{ key: 'q', label: 'Quality (1–100)', type: 'number', def: '80' }, { key: 'maxdim', label: 'Max width/height in px (optional)', type: 'number', def: '' }],
    faq: [privacyFaq, { q: 'Will quality drop?', a: 'JPEG/WebP lose some detail at lower quality settings. Try 80 first.' }],
    run: async (files, v) => Promise.all(files.map(async f => {
      const blob: Blob = await imageCompression(f, { initialQuality: Number(v.q || 80) / 100, maxWidthOrHeight: num(v.maxdim ?? '') ?? Infinity, useWebWorker: true, alwaysKeepResolution: !v.maxdim });
      if (blob.size >= f.size) throw new Error(`${f.name}: could not make it smaller; the original is already well compressed.`);
      return { name: `${baseName(f.name)}-compressed.${ext[blob.type] ?? 'jpg'}`, blob };
    })) },
  { slug: 'image-resizer', title: 'Image Resizer', category: 'Image', popular: true, accept: IMG, multiple: true,
    blurb: 'Resize images to exact dimensions with aspect ratio kept.',
    about: 'Enter a width, a height, or both. Fill only one and the other is calculated so the image is not stretched. Filling both can change the aspect ratio. Enlarging does not add real detail.',
    fields: [{ key: 'w', label: 'Width (px)', type: 'number', def: '1200' }, { key: 'h', label: 'Height (px, leave empty to keep aspect)', type: 'number', def: '' }, { ...fmtField, def: 'image/jpeg' }, qField],
    faq: [privacyFaq, { q: 'How do I avoid distortion?', a: 'Fill in only width or only height.' }],
    run: imgJob('resized', v => ({ mime: v.mime, q: Number(v.q) / 100, w: num(v.w), h: num(v.h) })) },
  { slug: 'jpg-to-png', title: 'JPG to PNG', category: 'Image', accept: ['jpeg'], multiple: true, blurb: 'Convert JPG images to lossless PNG.',
    about: 'Converting JPG to PNG stores the pixels losslessly, but it cannot restore detail already lost by JPG compression, and files usually get larger.',
    fields: [], faq: [privacyFaq], run: imgJob('converted', toFmt('image/png')) },
  { slug: 'png-to-jpg', title: 'PNG to JPG', category: 'Image', accept: ['png'], multiple: true, blurb: 'Convert PNG images to smaller JPG files.',
    about: 'JPG has no transparency, so transparent areas become white. JPG is lossy; higher quality keeps more detail.',
    fields: [qField], faq: [privacyFaq, { q: 'What happens to transparency?', a: 'It is filled with white.' }], run: imgJob('converted', toFmt('image/jpeg')) },
  { slug: 'webp-converter', title: 'WebP Converter', category: 'Image', accept: IMG, multiple: true, blurb: 'Convert JPG or PNG to WebP, or WebP to JPG/PNG.',
    about: 'WebP is often smaller than JPG or PNG at similar visual quality. Encoding to WebP depends on your browser; Chrome, Edge, Firefox and recent Safari support it.',
    fields: [{ ...fmtField, def: 'image/webp' }, qField], faq: [privacyFaq], run: imgJob('converted', v => ({ mime: v.mime, q: Number(v.q) / 100 })) },
  { slug: 'image-cropper', title: 'Image Cropper', category: 'Image', accept: IMG, multiple: false, blurb: 'Crop an image by trimming percentages from each edge.',
    about: 'Enter how much to trim from each edge as a percentage. This is a numeric cropper without a drag-box. The output keeps the original format.',
    fields: ['left', 'top', 'right', 'bottom'].map(k => ({ key: k, label: `Trim ${k} (%)`, type: 'number' as const, def: '0' })),
    faq: [privacyFaq], run: async (files, v) => { const f = files[0]; const mime = f.type === 'image/png' || f.type === 'image/webp' ? f.type : 'image/jpeg';
      return [{ name: `${baseName(f.name)}-cropped.${ext[mime]}`, blob: await renderImage(f, { mime, q: 0.92, crop: [+v.left || 0, +v.top || 0, +v.right || 0, +v.bottom || 0] }) }]; } },
  { slug: 'image-rotator', title: 'Image Rotator', category: 'Image', accept: IMG, multiple: true, blurb: 'Rotate images by 90°, 180° or 270°.',
    about: 'Rotation is applied to the pixels and the file is re-encoded in its original format. JPEG re-encoding is lossy at the quality set here.',
    fields: [{ key: 'rot', label: 'Rotate clockwise', type: 'select', def: '90', options: [['90', '90°'], ['180', '180°'], ['270', '270°']] }],
    faq: [privacyFaq], run: imgJob('rotated', (v, f) => ({ mime: f.type === 'image/png' || f.type === 'image/webp' ? f.type : 'image/jpeg', q: 0.92, rot: Number(v.rot) })) },
  { slug: 'image-converter', title: 'Image Format Converter', category: 'Image', accept: IMG, multiple: true, blurb: 'Convert between JPG, PNG and WebP.',
    about: 'Choose the output format. Converting to JPG flattens transparency onto white.', fields: [fmtField, qField], faq: [privacyFaq],
    run: imgJob('converted', v => ({ mime: v.mime, q: Number(v.q) / 100 })) },
  { slug: 'pdf-merger', title: 'PDF Merger', category: 'PDF', popular: true, accept: ['pdf'], multiple: true, blurb: 'Combine several PDFs into one, in the order listed.',
    about: 'Pages are copied into a new document in the order of your files. Encrypted or damaged PDFs are rejected with a message.', fields: [], faq: [privacyFaq],
    run: async files => { if (files.length < 2) throw new Error('Add at least two PDFs.'); return pdfOut('merged.pdf', await P.mergePdfs(files)); } },
  { slug: 'pdf-splitter', title: 'PDF Splitter', category: 'PDF', popular: true, accept: ['pdf'], multiple: false, blurb: 'Split a PDF into single pages or custom ranges.',
    about: 'Leave the ranges empty for one file per page, or enter ranges such as "1-3, 4, 5-" to get one file per range.',
    fields: [{ key: 'ranges', label: 'Ranges (optional)', type: 'text', def: '', hint: '1-3, 4, 5-' }], faq: [privacyFaq],
    run: async (files, v) => (await P.splitPdf(files[0], v.ranges)).map((b, i) => ({ name: `${baseName(files[0].name)}-part${i + 1}.pdf`, blob: b })) },
  { slug: 'pdf-to-images', title: 'PDF to Images', category: 'PDF', accept: ['pdf'], multiple: false, blurb: 'Render each PDF page as a PNG or JPG image.',
    about: 'Each page is rendered at the chosen scale (2 = about 144 DPI). Large scales on long PDFs use a lot of memory.',
    fields: [{ key: 'scale', label: 'Scale (1–4)', type: 'number', def: '2' }, { ...fmtField, options: [['image/png', 'PNG'], ['image/jpeg', 'JPG']] }, qField], faq: [privacyFaq],
    run: async (files, v) => { const s = Math.min(4, Math.max(0.5, Number(v.scale) || 2)); return (await P.pdfToImages(files[0], s, v.mime, Number(v.q) / 100)).map((b, i) => ({ name: `${baseName(files[0].name)}-page${i + 1}.${ext[v.mime]}`, blob: b })); } },
  { slug: 'images-to-pdf', title: 'Images to PDF', category: 'PDF', accept: ['jpeg', 'png'], multiple: true, blurb: 'Turn JPG and PNG images into one PDF.',
    about: 'Each image becomes one page sized to the image, in the order listed. WebP is not supported here; convert it to PNG first.', fields: [], faq: [privacyFaq],
    run: async files => pdfOut('images.pdf', await P.imagesToPdf(files)) },
  { slug: 'pdf-page-organizer', title: 'PDF Page Organizer', category: 'PDF', accept: ['pdf'], multiple: false, blurb: 'Reorder, duplicate or remove PDF pages.',
    about: 'Type the pages you want in the order you want them. "3,1,2" reorders; leaving a page out deletes it. This is text-based, without thumbnails.',
    fields: [{ key: 'order', label: 'New page order', type: 'text', def: '', hint: '3,1,2,4-6' }], faq: [privacyFaq],
    run: async (files, v) => pdfOut(`${baseName(files[0].name)}-organized.pdf`, await P.pickPages(files[0], v.order)) },
  { slug: 'pdf-compressor', title: 'PDF Compressor', category: 'PDF', accept: ['pdf'], multiple: false, blurb: 'Shrink image-heavy PDFs by rasterizing pages (see limits).',
    about: 'Important: browsers cannot losslessly optimize PDFs. This tool renders every page to a JPEG and rebuilds the PDF. That can shrink scans and image-heavy files, but text becomes an image (not selectable or searchable) and vector sharpness is lost. Text-only PDFs often get larger, and you are told if so.',
    fields: [{ key: 'scale', label: 'Scale (0.5–3)', type: 'number', def: '1.5' }, { key: 'q', label: 'JPEG quality (1–100)', type: 'number', def: '60' }],
    faq: [privacyFaq, { q: 'Will text stay selectable?', a: 'No. This mode converts pages to images.' }],
    run: async (files, v) => { const f = files[0]; const b = await P.compressPdfRaster(f, Math.min(3, Math.max(0.5, Number(v.scale) || 1.5)), Number(v.q) / 100);
      if (b.size >= f.size) throw new Error('The rasterized PDF would be larger than the original, so no file was produced. Try a lower scale or quality, or keep the original.');
      return pdfOut(`${baseName(f.name)}-compressed.pdf`, b); } },
];
export const bySlug = (s?: string) => tools.find(t => t.slug === s);
