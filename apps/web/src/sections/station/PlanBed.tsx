import { BED } from './layouts';

/** A bed in plan, head up (towards the corridor), drawn at `scale` units per metre. */
export function PlanBed({ width, scale }: { width: number; scale: number }) {
  const m = (metres: number) => metres * scale;
  const w = m(width);
  const h = m(BED.length);
  const pillows = width > 1.2 ? [-w / 4, w / 4] : [0];
  return (
    <>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx="8" />
      {pillows.map((cx) => (
        <rect
          key={cx}
          x={cx - m(0.32)}
          y={-h / 2 + 10}
          width={m(0.64)}
          height={m(0.26)}
          rx="8"
          className="stroke-haze"
        />
      ))}
      <path d={`M ${-w / 2} ${-h / 2 + m(0.62)} H ${w / 2}`} className="stroke-haze" />
    </>
  );
}
