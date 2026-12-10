import { useEffect, useState } from 'react';
import { warmUp } from '../ml/client';
import { PlusIcon } from './components/icons';
import { useItems, useSettings, useWeather } from './hooks';
import { AddItems } from './screens/AddItems';
import { Closet } from './screens/Closet';
import { ItemDetail } from './screens/ItemDetail';
import { Onboarding } from './screens/Onboarding';
import { SettingsScreen } from './screens/Settings';
import { Shop } from './screens/Shop';
import { Today } from './screens/Today';

type Tab = 'today' | 'closet';
type Overlay = null | { kind: 'add' } | { kind: 'settings' } | { kind: 'shop' } | { kind: 'item'; id: string };

export function App() {
  const [settings, save] = useSettings();
  const items = useItems();
  const weather = useWeather(settings);
  const [tab, setTab] = useState<Tab>('today');
  const [overlay, setOverlay] = useState<Overlay>(null);

  useEffect(() => { if (settings) warmUp(); }, [!!settings]);

  if (settings === undefined || items === undefined) return null;
  if (settings === null) return <Onboarding onDone={save} />;

  const openItem = overlay?.kind === 'item' ? items.find((i) => i.id === overlay.id) : undefined;
  const close = () => setOverlay(null);
  const add = () => setOverlay({ kind: 'add' });
  const shop = () => setOverlay({ kind: 'shop' });

  return (
    <div className="app">
      {tab === 'today' && <Today items={items} settings={settings} weather={weather} save={save}
        onSettings={() => setOverlay({ kind: 'settings' })} onAdd={add} onShop={shop} />}
      {tab === 'closet' && <Closet items={items} onAdd={add} onOpen={(id) => setOverlay({ kind: 'item', id })} />}

      <nav className="tabs" aria-label="Разделы">
        <button className="tab" aria-current={tab === 'today' ? 'page' : undefined} onClick={() => setTab('today')}>Образ</button>
        <button className="tab-add" onClick={add} aria-label="Добавить вещи"><PlusIcon /></button>
        <button className="tab" aria-current={tab === 'closet' ? 'page' : undefined} onClick={() => setTab('closet')}>Шкаф</button>
      </nav>

      {overlay?.kind === 'add' && <AddItems gender={settings.gender} onClose={close} onCheck={shop} />}
      {overlay?.kind === 'settings' && <SettingsScreen settings={settings} save={save} onClose={close} />}
      {overlay?.kind === 'shop' && <Shop items={items} settings={settings} save={save} onClose={close} />}
      {openItem && <ItemDetail item={openItem} items={items} gender={settings.gender} hfToken={settings.hfToken} onClose={close} />}
    </div>
  );
}
