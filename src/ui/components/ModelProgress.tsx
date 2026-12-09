import { useEffect, useState } from 'react';
import { onModelProgress } from '../../ml/client';

export function ModelProgress({ active }: { active: boolean }) {
  const [pct, setPct] = useState<number | undefined>();
  useEffect(() => onModelProgress(setPct), []);
  if (!active || pct === undefined || pct >= 100) return null;
  return (
    <div className="banner" role="status">
      <span>Скачиваю нейросети для распознавания, это нужно один раз.</span>
      <span className="pct">{pct}%</span>
    </div>
  );
}
