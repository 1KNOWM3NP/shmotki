import { useEffect, useState } from 'react';
import { onModelProgress } from '../../ml/client';

export function ModelProgress({ active }: { active: boolean }) {
  const [pct, setPct] = useState<number | undefined>();
  useEffect(() => onModelProgress(setPct), []);
  if (!active || pct === undefined || pct >= 100) return null;
  return (
    <div className="banner" role="status">
      <span>Скачиваю нейросети для распознавания. Это один раз, дальше будет работать без интернета.</span>
      <span className="pct">{pct}%</span>
    </div>
  );
}
