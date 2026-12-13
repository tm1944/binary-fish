export const machines = ['A', 'B', 'C'];
export const slots = 2;
const maxAttempts = 3;

interface Job {
  id: number;
  duration: number;
  remaining: number;
  attempts: number;
  worker: number | null;
  status: 'waiting' | 'running' | 'done' | 'failed';
}

interface Batch {
  jobs: Job[];
  online: boolean[];
  retry: boolean;
  phase: 'ready' | 'playing' | 'paused';
  message: string;
}

// Keep partially occupied workers balanced. Interrupted jobs go back first.
function assign(batch: Batch): Batch {
  const load = batch.online.map((online, i) =>
    online ? batch.jobs.filter(job => job.worker === i).length : slots);
  const waiting = batch.jobs.filter(job => job.status === 'waiting')
    .sort((a, b) => b.attempts - a.attempts);
  const jobs = batch.jobs.slice();
  for (const job of waiting) {
    const least = Math.min(...load);
    if (least === slots) break;
    const worker = load.indexOf(least);
    load[worker]++;
    jobs[job.id] = { ...job, worker, attempts: job.attempts + 1, remaining: job.duration, status: 'running' };
  }
  return { ...batch, jobs };
}

export function newBatch(): Batch {
  return assign({
    jobs: Array.from({ length: 24 }, (_, id) => ({
      id, duration: 3 + (id * 3) % 4, remaining: 0, attempts: 0, worker: null, status: 'waiting',
    })),
    online: machines.map(() => true),
    retry: true,
    phase: 'ready',
    message: 'Select a server to take it offline, even mid-export.',
  });
}

type Event = 'tick' | 'play' | 'retry' | 'reset' | { worker: number };

export function scheduler(batch: Batch, event: Event): Batch {
  if (event === 'reset') return newBatch();
  if (event === 'play') return { ...batch, phase: batch.phase === 'playing' ? 'paused' : 'playing' };
  if (event === 'retry') return {
    ...batch, retry: !batch.retry,
    message: batch.retry ? 'Interrupted exports will fail.' : 'Each photo gets up to three attempts.',
  };
  if (event === 'tick') {
    if (batch.phase !== 'playing' || !batch.online.some(Boolean)) return batch;
    const jobs = batch.jobs.map((job): Job => {
      if (job.status !== 'running') return job;
      if (job.remaining > 1) return { ...job, remaining: job.remaining - 1 };
      return { ...job, remaining: 0, status: 'done', worker: null };
    });
    const updated = assign({ ...batch, jobs });
    const retrying = updated.jobs.filter(j => j.status === 'running' && j.attempts > 1);
    const recovered = updated.jobs.filter(j => j.status === 'done' && j.attempts > 1);
    if (retrying.length) {
      const ids = retrying.map(j => String(j.id + 1).padStart(2, '0'));
      updated.message = `Retrying ${ids.length === 1 ? 'photo' : 'photos'} ${ids.join(', ')}.`;
    } else if (recovered.length) {
      updated.message = `${recovered.length} interrupted ${recovered.length === 1 ? 'photo' : 'photos'} recovered.`;
    }
    return updated;
  }

  const { worker } = event;
  const online = batch.online.map((on, i) => i === worker ? !on : on);
  const name = 'Server ' + machines[worker];
  if (online[worker]) return assign({ ...batch, online, message: name + ' is back online.' });

  let retrying = 0;
  let failed = 0;
  const jobs = batch.jobs.map((job): Job => {
    if (job.worker !== worker) return job;
    const retry = batch.retry && job.attempts < maxAttempts;
    if (retry) retrying++;
    else failed++;
    return { ...job, status: retry ? 'waiting' : 'failed', worker: null };
  });
  const summary = [retrying && retrying + ' queued for retry', failed && failed + ' failed'].filter(Boolean);
  return assign({ ...batch, jobs, online, message: name + ' offline. ' + summary.join(', ') });
}
