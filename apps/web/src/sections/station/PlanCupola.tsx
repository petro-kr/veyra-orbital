import { SUITE } from './layouts';

const CORNERS = Array.from({ length: 6 }, (_, i) => {
  const a = ((30 + i * 60) * Math.PI) / 180;
  return [Math.cos(a), Math.sin(a)] as const;
});

/** The seven-pane floor cupola in plan: a hexagon of six panes round a round one. */
export function PlanCupola({ scale }: { scale: number }) {
  const r = SUITE.cupola.radius * scale;
  const inner = SUITE.cupola.centre * scale;
  const outer = CORNERS.map(([x, y]) => `${(x * r).toFixed(1)} ${(y * r).toFixed(1)}`).join(' L ');
  return (
    <>
      <circle r={r + 10} className="stroke-hull" />
      <path d={`M ${outer} Z`} className="fill-ion/10 stroke-ion" />
      <circle r={inner} className="fill-ion/10 stroke-ion" />
      {CORNERS.map(([x, y]) => (
        <path
          key={`${x.toFixed(2)}${y.toFixed(2)}`}
          d={`M ${(x * inner).toFixed(1)} ${(y * inner).toFixed(1)} L ${(x * r).toFixed(1)} ${(y * r).toFixed(1)}`}
          className="stroke-ion"
        />
      ))}
    </>
  );
}
