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
// the lighter top peeks out from under the hoodie or sweater
const UNDER: Box = { l: 48, t: 0, w: 42, h: 38, r: 7, z: 2 };

const HOLE_LABEL: Record<Slot, string> = {
  top: 'верх', bottom: 'низ', shoes: 'обувь', outer: '', onepiece: '', accessory: '',
};

export function OutfitCollage({ items, holes = [] }: { items: Item[]; holes?: Slot[] }) {
  const hasOuter = items.some((i) => i.slot === 'outer');
  const tops = items.filter((i) => i.slot === 'top');
  const boxFor = (it: Item): Box => {
    if (it.slot !== 'top') return BOX[it.slot];
    if (tops.length > 1 && it === tops[0]) return UNDER;
    return hasOuter ? BOX.top : TOP_ALONE;
  };
  const place = (b: Box) => ({ left: `${b.l}%`, top: `${b.t}%`, width: `${b.w}%`, height: `${b.h}%`, zIndex: b.z, transform: `rotate(${b.r}deg)` });
  return (
    <div className="collage">
      {items.map((it) => (
        <div key={it.id} className="collage-piece" style={place(boxFor(it))}>
          <ItemImage item={it} />
        </div>
      ))}
      {holes.map((h) => HOLE_LABEL[h] && (
        <div key={h} className="collage-hole" style={place({ ...BOX[h], r: 0, z: 0 })}>
          <span>{HOLE_LABEL[h]}</span>
        </div>
      ))}
    </div>
  );
}
