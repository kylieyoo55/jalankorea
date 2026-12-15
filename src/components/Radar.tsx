export default function Radar({ values, labels }: { values: number[]; labels: string[] }) {
  const n = values.length, R = 70, cx = 110, cy = 100;
  const pt = (i: number, r: number) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const; };
  const ring = (k: number) => Array.from({ length: n }, (_, i) => pt(i, (R * k) / 4).map((v) => v.toFixed(1)).join(',')).join(' ');
  const poly = values.map((v, i) => pt(i, R * Math.max(v, 4) / 100).map((x) => x.toFixed(1)).join(',')).join(' ');
  return (
    <svg viewBox="0 0 220 200" role="img" aria-label="Radar" className="mx-auto w-full max-w-xs text-slate-700">
      {[1, 2, 3, 4].map((k) => <polygon key={k} points={ring(k)} fill="none" stroke="currentColor" strokeOpacity=".18" />)}
      {values.map((_, i) => { const [x, y] = pt(i, R); return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="currentColor" strokeOpacity=".18" />; })}
      <polygon points={poly} fill="#7c5cf0" fillOpacity=".28" stroke="#7c5cf0" strokeWidth="2" />
      {values.map((v, i) => { const [x, y] = pt(i, R + 16); return <text key={i} x={x} y={y + 4} fontSize="10" textAnchor="middle" fill="currentColor">{labels[i]} {v}%</text>; })}
    </svg>
  );
}
