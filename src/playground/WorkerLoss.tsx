import { useEffect, useReducer } from 'react';
import { DemoHeader, Meter } from './Demo';
import { machines, newBatch, scheduler, slots } from './scheduler';

export function WorkerLoss() {
  const [batch, send] = useReducer(scheduler, undefined, newBatch);
  const { jobs, online, phase } = batch;
  const playing = phase === 'playing';
  const done = jobs.filter(j => j.status === 'done');
  const failed = jobs.filter(j => j.status === 'failed').length;
  const waiting = jobs.filter(j => j.status === 'waiting').length;
  const recovered = done.filter(j => j.attempts > 1).length;
  const finished = done.length + failed === jobs.length;
  const stopped = !online.some(Boolean);
  const ticking = playing && !finished && !stopped;

  useEffect(() => {
    if (!ticking) return;
    const timer = window.setInterval(() => send('tick'), 750);
    return () => window.clearInterval(timer);
  }, [ticking]);

  return (
    <>
      <DemoHeader name="Photo exports" onReset={() => send('reset')} />
      <div className="batch-progress">
        <strong>{done.length} of {jobs.length} exported</strong>
        <span>{waiting} waiting · {failed} failed</span>
      </div>
      <Meter value={done.length} max={jobs.length} />
      <div className="servers">
        {machines.map((name, i) => {
          const assigned = jobs.filter(job => job.worker === i);
          return (
            <button type="button" key={name} className="server" aria-pressed={online[i]}
              title={online[i] ? `Take server ${name} offline` : `Bring server ${name} online`}
              aria-label={`Server ${name} online`} disabled={finished} onClick={() => send({ worker: i })}>
              <span className="slots" aria-hidden="true">
                {Array.from({ length: slots }, (_, slot) => {
                  const job = assigned[slot];
                  return job ? (
                    <span key={job.id} className="file" data-retry={job.attempts > 1}>
                      <span style={{ transform: `scaleY(${1 - job.remaining / job.duration})` }} />
                      {String(job.id + 1).padStart(2, '0')}
                    </span>
                  ) : <span key={`idle-${slot}`} className="file empty" />;
                })}
              </span>
              <img src="/playground/worker.svg" alt="" />
              <span className="server-label">{name} · {online[i] ? 'Online' : 'Offline'}</span>
            </button>
          );
        })}
      </div>
      <p className="demo-result" role="status">
        {finished ? `Finished. ${done.length} exported, ${recovered} recovered by retry, ${failed} failed.`
          : stopped ? 'All servers are offline. Bring one back to continue.' : batch.message}
      </p>
      <div className="demo-controls">
        <label><input type="checkbox" checked={batch.retry} disabled={finished}
          onChange={() => send('retry')} /> Retry jobs</label>
        <button type="button" disabled={stopped && !playing && !finished} onClick={() => {
          if (finished) send('reset');
          send('play');
        }}>{finished ? 'Run again' : playing ? 'Pause' : phase === 'paused' ? 'Resume' : 'Start batch'}</button>
      </div>
      <figcaption>Each server exports two photos at a time. An amber number marks a retry.</figcaption>
    </>
  );
}
