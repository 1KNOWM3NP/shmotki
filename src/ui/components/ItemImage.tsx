import { useEffect, useState } from 'react';
import type { Item } from '../../domain/types';

const cache = new WeakMap<Blob, string>();
export function blobUrl(b: Blob): string {
  let u = cache.get(b);
  if (!u) { u = URL.createObjectURL(b); cache.set(b, u); }
  return u;
}

export function ItemImage({ item, className = '' }: { item: Item; className?: string }) {
  const [src, setSrc] = useState(() => blobUrl(item.image));
  useEffect(() => setSrc(blobUrl(item.image)), [item.image]);
  return <img src={src} alt="" className={`item-img ${item.cutoutOk ? 'cut' : 'photo'} ${className}`} draggable={false} />;
}
