import type { Item, Slot } from '../../domain/types';
import { ItemImage } from './ItemImage';

const HOLE_LABEL: Partial<Record<Slot, string>> = { top: 'нет верха', bottom: 'нет низа', shoes: 'нет обуви' };

/**
 * The outfit stands like an invisible person: top over bottom over shoes,
 * the coat beside the top it covers. Reading order is body order.
 */
export function OutfitCollage({ items, holes = [] }: { items: Item[]; holes?: Slot[] }) {
  const by = (s: Slot) => items.filter((i) => i.slot === s);
  const outer = by('outer')[0];
  const tops = by('top');
  const one = by('onepiece')[0];
  const bottom = by('bottom')[0];
  const shoes = by('shoes')[0];
  const acc = by('accessory')[0];
  const hole = (s: Slot) => holes.includes(s) && HOLE_LABEL[s] ? <div className="fig-hole"><span>{HOLE_LABEL[s]}</span></div> : null;

  return (
    <div className={`figure ${one ? 'has-one' : ''}`}>
      <div className="fig-upper">
        {outer && <div className="fig-piece fig-outer"><ItemImage item={outer} /></div>}
        {(one ? [one] : tops.slice(-2)).map((t) => <div key={t.id} className="fig-piece fig-top"><ItemImage item={t} /></div>)}
        {!one && !tops.length && hole('top')}
      </div>
      {!one && <div className="fig-lower">{bottom ? <div className="fig-piece"><ItemImage item={bottom} /></div> : hole('bottom')}</div>}
      <div className="fig-feet">
        {shoes ? <div className="fig-piece"><ItemImage item={shoes} /></div> : hole('shoes')}
        {acc && <div className="fig-piece fig-acc"><ItemImage item={acc} /></div>}
      </div>
    </div>
  );
}
