/** Put a cut-out garment on white, so generators get a clean, ordinary photo. */
export async function onWhite(image: Blob, max = 1024): Promise<Blob> {
  const bmp = await createImageBitmap(image);
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const w = Math.round(bmp.width * k), h = Math.round(bmp.height * k);
  const pad = Math.round(Math.max(w, h) * 0.08);
  const c = document.createElement('canvas');
  c.width = w + pad * 2; c.height = h + pad * 2;
  const g = c.getContext('2d')!;
  g.fillStyle = '#fff';
  g.fillRect(0, 0, c.width, c.height);
  g.drawImage(bmp, pad, pad, w, h);
  return new Promise((res) => c.toBlob((b) => res(b!), 'image/jpeg', 0.92));
}
