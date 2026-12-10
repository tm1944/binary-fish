// Group all of the fine needles into a single etched path.
const sprays: string[] = [];
const needles: string[] = [];
for (let i = 0; i < 22; i++) {
  const width = 7 + 2.05 * i + 4 * Math.sin(i * 2.15);
  for (const side of [-1, 1]) {
    const y = 10 + i * 5.45 + side * 1.1;
    const w = width * (1 + .09 * side * Math.sin(i * 4));
    const drop = 5 + w * .36;
    sprays.push(`M70 ${y} q${side*w*.48} ${drop} ${side*w} ${drop*.85}`);
    for (let j = 0; j * 3 < w; j++) {
      const t = j * 3 / w;
      const h = drop * t * (2 - 1.15*t);
      needles.push(`M${70+side*w*t} ${y+h} l${side*5} -3 m${-side*5} 3 l${side*(3+t*3)} ${5+3*Math.sin(i+j)}`);
    }
  }
}

const compact = (paths: string[]) => paths.join(' ').replace(/\d+\.\d+/g, n => Number(n).toFixed(2));
const branches = compact(sprays);
const tips = compact(needles);

export function Pine() {
  return (
    <g fill="none" stroke="currentColor"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M70 6 67 156 73 156Z" fill="currentColor"/>
      <path d={branches} strokeWidth="1.7"/>
      <path d={tips} strokeWidth="1.1"/>
      <path d="M41 156h58M53 161h34" strokeWidth="1.3"/>
    </g>
  );
}
