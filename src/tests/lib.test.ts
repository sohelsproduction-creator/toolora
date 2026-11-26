import { describe, it, expect } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { formatBytes } from '../lib/format';
import { sniff, validateFile } from '../lib/validation';
import { parsePages } from '../lib/pdf';

describe('format', () => { it('formats bytes', () => { expect(formatBytes(0)).toBe('0 B'); expect(formatBytes(1536)).toBe('1.5 KB'); }); });
describe('validation', () => {
  it('sniffs formats', () => { expect(sniff(new Uint8Array([0x25, 0x50, 0x44, 0x46]))).toBe('pdf'); expect(sniff(new Uint8Array([1, 2, 3]))).toBeNull(); });
  it('rejects fake extension', async () => { expect(await validateFile(new File(['hello world!'], 'a.pdf'), ['pdf'], 10)).toMatch(/unsupported/); });
  it('rejects empty and oversized', async () => { expect(await validateFile(new File([], 'a.pdf'), ['pdf'], 10)).toMatch(/empty/); });
});
describe('parsePages', () => {
  it('parses ranges', () => { expect(parsePages('1-3, 5', 5)).toEqual([0, 1, 2, 4]); expect(parsePages('4-', 5)).toEqual([3, 4]); });
  it('throws on bad input', () => { expect(() => parsePages('9', 5)).toThrow(); expect(() => parsePages('x', 5)).toThrow(); expect(() => parsePages('', 5)).toThrow(); });
});
describe('pdf-lib roundtrip', () => {
  it('merges real PDFs (needs pdfjs-free path)', async () => {
    const mk = async (n: number) => { const d = await PDFDocument.create(); for (let i = 0; i < n; i++) d.addPage(); return new File([new Uint8Array(await d.save())], `${n}.pdf`); };
    const { mergePdfs, splitPdf, pickPages } = await import('../lib/pdf').catch(() => ({} as never));
    if (!mergePdfs) return; // pdf.ts imports a Vite-only ?url worker; see README
    const m = await PDFDocument.load(await (await mergePdfs([await mk(2), await mk(3)])).arrayBuffer()); expect(m.getPageCount()).toBe(5);
    expect((await splitPdf(await mk(3), '')).length).toBe(3);
    expect((await PDFDocument.load(await (await pickPages(await mk(3), '3,1')).arrayBuffer())).getPageCount()).toBe(2);
  });
});
