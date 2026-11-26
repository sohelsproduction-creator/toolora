export interface RenderOpts { mime: string; q?: number; w?: number; h?: number; rot?: number; crop?: [number, number, number, number] }
/** Canvas pipeline: crop (percent trimmed l,t,r,b) -> resize (one side auto keeps aspect) -> rotate -> encode. */
export async function renderImage(file: File, o: RenderOpts): Promise<Blob> {
  const bmp = await createImageBitmap(file).catch(() => { throw new Error(`${file.name}: could not decode image.`); });
  let sx = 0, sy = 0, sw = bmp.width, sh = bmp.height;
  if (o.crop) {
    const [l, t, r, b] = o.crop;
    sx = bmp.width * l / 100; sy = bmp.height * t / 100;
    sw = bmp.width * (100 - l - r) / 100; sh = bmp.height * (100 - t - b) / 100;
    if (sw < 1 || sh < 1) throw new Error('Crop values remove the whole image.');
  }
  let w = o.w || 0, h = o.h || 0;
  if (!w && !h) { w = Math.round(sw); h = Math.round(sh); }
  else if (!h) h = Math.round(sh * w / sw); else if (!w) w = Math.round(sw * h / sh);
  if (w * h > 100_000_000) throw new Error('Output dimensions too large for the browser.');
  const rot = (((o.rot || 0) % 360) + 360) % 360, swap = rot === 90 || rot === 270;
  const c = document.createElement('canvas'); c.width = swap ? h : w; c.height = swap ? w : h;
  const x = c.getContext('2d')!;
  if (o.mime === 'image/jpeg') { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); }
  x.translate(c.width / 2, c.height / 2); x.rotate(rot * Math.PI / 180);
  x.drawImage(bmp, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
  return new Promise((res, rej) => c.toBlob(b => b ? res(b) : rej(new Error('Encoding failed; this browser may not support the chosen format.')), o.mime, o.q));
}
