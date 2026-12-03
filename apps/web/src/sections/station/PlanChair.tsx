/** A chair in plan, seen from above, with its back drawn as a heavier line. */
export function PlanChair({ back, scale }: { back: 'left' | 'right'; scale: number }) {
  const half = 0.24 * scale;
  const x = back === 'left' ? -half : half;
  return (
    <>
      <rect x={-half} y={-half} width={half * 2} height={half * 2} rx="14" />
      <path d={`M ${x} ${-half + 8} V ${half - 8}`} strokeWidth="5" strokeLinecap="round" />
    </>
  );
}
