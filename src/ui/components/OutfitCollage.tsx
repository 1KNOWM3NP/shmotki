import type { Item, Slot } from '../../domain/types';
import { ItemImage } from './ItemImage';

type Box = { l: number; t: number; w: number; h: number; r: number; z: number };

// Hand-placed composition, like garments laid out for a shoot.
const BOX: Record<Slot, Box> = {
  outer: { l: 0, t: 3, w: 52, h: 62, r: -3, z: 1 },
  top: { l: 26, t: 2, w: 48, h: 44, r: 2, z: 3 },
  onepiece: { l: 22, t: 2, w: 54, h: 76, r: 1, z: 3 },
  bottom: { l: 12, t: 38, w: 46, h: 58, r: -1.5, z: 2 },
  shoes: { l: 58, t: 70, w: 38, h: 27, r: 4, z: 4 },
  accessory: { l: 70, t: 4, w: 28, h: 28, r: -5, z: 5 },
};
const TOP_ALONE: Box = { l: 8, t: 2, w: 54, h: 46, r: -2, z: 3 };

export function OutfitCollage({ items }: { items: Item[] }) {
  const hasOuter = items.some((i) => i.slot === 'outer');
  return (
    <div className="collage">
      {items.map((it) => {
        const b = it.slot === 'top' && !hasOuter ? TOP_ALONE : BOX[it.slot];
        return (
          <div key={it.id} className="collage-piece"
            style={{ left: `${b.l}%`, top: `${b.t}%`, width: `${b.w}%`, height: `${b.h}%`, zIndex: b.z, transform: `rotate(${b.r}deg)` }}>
            <ItemImage item={it} />
          </div>
        );
      })}
    </div>
  );
}
