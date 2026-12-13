import test from 'node:test';
import assert from 'node:assert/strict';
import { gateway, initialInbox } from '../src/playground/gateway.ts';
import { newBatch, scheduler, slots } from '../src/playground/scheduler.ts';
import { boxOffice, opening } from '../src/playground/boxOffice.ts';

test('a rephrased question uses a saved answer even during an outage', () => {
  const inbox = ['ask', 'outage', 'rephrase', 'ask'].reduce(gateway, initialInbox);
  assert.deepEqual(inbox.counts, { main: 1, saved: 1, backup: 1 });
  assert.equal(inbox.tokens, 4000 - 800 - 10 - 800);
  assert.equal(initialInbox.saved.size, 0);
});

test('a burst reserves the whole estimate and retries only the unanswered questions', () => {
  const rush = gateway(initialInbox, 'rush');
  assert.equal(rush.last.main, 5);
  assert.equal(rush.last.held, 5);
  assert.equal(rush.tokens, 0);
  const retry = ['refill', 'retry'].reduce(gateway, rush);
  assert.equal(retry.last.main, 1);
  assert.equal(retry.last.held, 4);
  assert.equal(retry.tokens, 200);
  const done = ['refill', 'refill', 'refill', 'retry'].reduce(gateway, retry);
  assert.equal(done.last.held, 0);
  assert.deepEqual(done.counts, { main: 6, saved: 4, backup: 0 });
  assert.equal(done.tokens, 3160);
  assert.equal(gateway(done, 'refill').tokens, 4000);
});

test('a blocked cache hit needs a full reservation before it can release unused tokens', () => {
  const blocked = ['ask', 'ask', 'ask', 'ask', 'ask', 'rephrase'].reduce(gateway, initialInbox);
  assert.equal(blocked.last.held, 1);
  assert.equal(blocked.tokens, 0);
  const retry = ['refill', 'retry'].reduce(gateway, blocked);
  assert.equal(retry.topic, blocked.topic);
  assert.equal(retry.phrasing, blocked.phrasing);
  assert.equal(retry.last.saved, 1);
  assert.equal(retry.tokens, 990);
});

function finish(batch) {
  for (let i = 0; i < 100; i++) {
    batch.online.forEach((online, worker) => {
      const assigned = batch.jobs.filter(job => job.worker === worker);
      assert.ok(assigned.length <= (online ? slots : 0));
    });
    if (batch.jobs.every(job => job.status === 'done' || job.status === 'failed')) return batch.jobs;
    batch = scheduler(batch, 'tick');
  }
  assert.fail('Batch stalled');
}

test('Apollo pauses with no servers, then recovers all interrupted photos on one server', () => {
  const stopped = ['play', 'tick', { worker: 0 }, { worker: 1 }, { worker: 2 }].reduce(scheduler, newBatch());
  assert.equal(scheduler(stopped, 'tick'), stopped);
  const resumed = scheduler(stopped, { worker: 1 });
  const paused = scheduler(resumed, 'play');
  assert.equal(scheduler(paused, 'tick'), paused);
  const jobs = finish(scheduler(paused, 'play'));
  assert.equal(jobs.filter(j => j.status === 'done').length, 24);
  assert.equal(jobs.filter(j => j.attempts === 2).length, 6);
});

test('disabling retries loses only the photos on the failed server', () => {
  const jobs = finish(['play', 'retry', { worker: 0 }].reduce(scheduler, newBatch()));
  assert.equal(jobs.filter(j => j.status === 'failed').length, 2);
  assert.equal(jobs.filter(j => j.status === 'done').length, 22);
});

test('an interrupted export stops after its third attempt', () => {
  const toggle = { worker: 0 };
  const jobs = finish(['play', toggle, toggle, toggle, toggle, toggle].reduce(scheduler, newBatch()));
  assert.equal(jobs[0].attempts, 3);
  assert.equal(jobs[0].status, 'failed');
});

test('the car show promotes guests in order without overselling', () => {
  const full = ['sell', 'sell', 'sell'].reduce(boxOffice, opening);
  assert.equal(boxOffice(full, 'sell'), full);
  assert.equal(boxOffice(full, 'scan'), full);
  assert.equal(boxOffice(full, 'replay'), full);
  const first = [{ select: 1 }, 'cancel'].reduce(boxOffice, full);
  assert.equal(first.selected, 3);
  assert.deepEqual(first.guests.map(g => g.status), ['Inside', 'Reserved', 'Reserved', 'Waiting']);
  const second = [{ select: 2 }, 'cancel'].reduce(boxOffice, first);
  assert.equal(second.selected, 4);
  assert.deepEqual(second.guests.map(g => g.status), ['Inside', 'Reserved', 'Reserved']);
});

test('duplicate confirmations and scans keep a single ticket, even after entry', () => {
  const show = ['sell', 'replay', 'scan', 'replay', 'scan', 'cancel'].reduce(boxOffice, opening);
  assert.equal(show.guests.length, 3);
  assert.equal(show.guests[2].confirmations, 3);
  assert.equal(show.guests[2].status, 'Inside');
  assert.match(show.message, /declined/);
  const closed = [{ select: 1 }, 'scan'].reduce(boxOffice, show);
  assert.equal(boxOffice(closed, 'sell'), closed);
  assert.deepEqual(boxOffice(closed, 'reset'), opening);
});
