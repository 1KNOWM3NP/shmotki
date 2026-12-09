import { useEffect, useState } from 'react';
import { warmUp } from '../ml/client';
import { useItems, useSettings, useWeather } from './hooks';
import { AddItems } from './screens/AddItems';
import { Closet } from './screens/Closet';
import { ItemDetail } from './screens/ItemDetail';
import { Onboarding } from './screens/Onboarding';
import { SettingsScreen } from './screens/Settings';
import { Shop } from './screens/Shop';
import { Today } from './screens/Today';

type Tab = 'today' | 'closet' | 'shop';
const TABS: [Tab, string][] = [['today', 'Сегодня'], ['closet', 'Шкаф'], ['shop', 'Купить']];

export function App() {
  const [settings, save] = useSettings();
  const items = useItems();
  const weather = useWeather(settings);
  const [tab, setTab] = useState<Tab>('today');
  const [overlay, setOverlay] = useState<null | { kind: 'add' } | { kind: 'settings' } | { kind: 'item'; id: string }>(null);

  useEffect(() => { if (settings) warmUp(); }, [!!settings]);

  if (settings === undefined || items === undefined) return null;
  if (settings === null) return <Onboarding onDone={save} />;

  const openItem = overlay?.kind === 'item' ? items.find((i) => i.id === overlay.id) : undefined;
  const close = () => setOverlay(null);

  return (
    <div className="app">
      {tab === 'today' && <Today items={items} settings={settings} weather={weather} save={save}
        onSettings={() => setOverlay({ kind: 'settings' })} onAdd={() => setOverlay({ kind: 'add' })} />}
      {tab === 'closet' && <Closet items={items} onAdd={() => setOverlay({ kind: 'add' })} onOpen={(id) => setOverlay({ kind: 'item', id })} />}
      {tab === 'shop' && <Shop items={items} settings={settings} save={save} />}

      <nav className="tabs" aria-label="Разделы">
        {TABS.map(([t, l]) => (
          <button key={t} className="tab" aria-current={tab === t ? 'page' : undefined} onClick={() => setTab(t)}>{l}</button>
        ))}
      </nav>

      {overlay?.kind === 'add' && <AddItems gender={settings.gender} onClose={close} />}
      {overlay?.kind === 'settings' && <SettingsScreen settings={settings} save={save} onClose={close} />}
      {openItem && <ItemDetail item={openItem} items={items} gender={settings.gender} hfToken={settings.hfToken} onClose={close} />}
    </div>
  );
}
