export type Kind = 'jpeg' | 'png' | 'webp' | 'pdf';
const eq = (b: Uint8Array, s: number[], o = 0) => s.every((v, i) => b[o + i] === v);
export function sniff(b: Uint8Array): Kind | null {
  if (eq(b, [0xff, 0xd8, 0xff])) return 'jpeg';
  if (eq(b, [0x89, 0x50, 0x4e, 0x47])) return 'png';
  if (eq(b, [0x52, 0x49, 0x46, 0x46]) && eq(b, [0x57, 0x45, 0x42, 0x50], 8)) return 'webp';
  if (eq(b, [0x25, 0x50, 0x44, 0x46])) return 'pdf';
  return null;
}
/** Returns an error message or null. Checks real file content, not just the extension. */
export async function validateFile(f: File, allowed: Kind[], maxMB: number): Promise<string | null> {
  if (f.size === 0) return `${f.name}: file is empty.`;
  if (f.size > maxMB * 1048576) return `${f.name}: larger than the ${maxMB} MB limit.`;
  const k = sniff(new Uint8Array(await f.slice(0, 12).arrayBuffer()));
  if (!k || !allowed.includes(k)) return `${f.name}: unsupported file type (allowed: ${allowed.join(', ').toUpperCase()}).`;
  return null;
}
