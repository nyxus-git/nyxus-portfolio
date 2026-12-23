// Self-assessed scores, drawn as a static chart.
const DATA: [string, number][] = [
  ["ML", 88], ["Deep learning", 78], ["Data eng.", 80], ["MLOps", 70], ["Backend", 85], ["Frontend", 78],
];

const point = (i: number, r: number) => {
  const a = (Math.PI * 2 * i) / DATA.length - Math.PI / 2;
  return [160 + Math.cos(a) * r, 130 + Math.sin(a) * r];
};
const ring = (r: (i: number) => number) => DATA.map((_, i) => point(i, r(i)).join(",")).join(" ");

export function SkillRadar() {
  return (
    <figure className="well p-4">
      <svg viewBox="0 0 320 260" className="w-full" role="img" aria-label={`Self-assessed scores: ${DATA.map(([n, v]) => `${n} ${v}`).join(", ")}`}>
        {[25, 50, 75, 100].map((s) => <polygon key={s} points={ring(() => s * 0.9)} fill="none" stroke="var(--rule)" />)}
        {DATA.map((_, i) => <line key={i} x1="160" y1="130" x2={point(i, 90)[0]} y2={point(i, 90)[1]} stroke="var(--rule)" />)}
        <polygon points={ring((i) => DATA[i][1] * 0.9)} fill="var(--ink)" fillOpacity="0.1" stroke="var(--ink)" strokeWidth="2" />
        {DATA.map(([name, v], i) => {
          const [x, y] = point(i, 108);
          return (
            <text key={name} x={x} y={y} textAnchor={x > 170 ? "start" : x < 150 ? "end" : "middle"} dominantBaseline="middle" fontSize="12" fill="var(--dim)" fontFamily="var(--font-mono)">
              {name} {v}
            </text>
          );
        })}
      </svg>
      <figcaption className="label">Self-assessed, out of 100.</figcaption>
    </figure>
  );
}
