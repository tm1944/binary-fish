export function DemoHeader({ name, onReset }: { name: string; onReset: () => void }) {
  return (
    <div className="demo-header">
      <span>Simulation · {name}</span>
      <button type="button" className="quiet" onClick={onReset}>
        <svg aria-hidden="true" width="15" height="15" viewBox="0 0 20 20" fill="none"
          stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 3v5h5M3 8a7 7 0 1 1 .7 6" />
        </svg>
        Reset
      </button>
    </div>
  );
}

export function Meter({ value, max }: { value: number; max: number }) {
  return (
    <span className="meter" aria-hidden="true">
      <span style={{ transform: `scaleX(${value / max})` }} />
    </span>
  );
}
