import { useReducer } from 'react';
import { DemoHeader, Meter } from './Demo';
import { capacity, estimate, gateway, initialInbox, refill, savedCost, topics } from './gateway';

const routes = [
  ['saved', 'Saved replies', 'M0 50H24C58 50 42 16.67 76 16.67H100'],
  ['main', 'Main AI', 'M0 50H100'],
  ['backup', 'Backup AI', 'M0 50H24C58 50 42 83.33 76 83.33H100'],
] as const;

const format = (tokens: number) => tokens.toLocaleString('en-US');

export function TokenBudget() {
  const [inbox, send] = useReducer(gateway, initialInbox);
  const { offline, counts, tokens, last, sent, topic, phrasing } = inbox;
  const burst = last.size > 1;
  const source = last.saved ? 'Saved reply' : last.backup ? 'Backup AI' : 'Main AI';
  const empty = tokens < estimate;
  const active = (route: keyof typeof counts) => last[route] > 0 && !(route === 'main' && offline);

  return (
    <>
      <DemoHeader name="AI help desk" onReset={() => send('reset')} />
      <div className="conversation" role="status">
        <strong>{burst ? `${last.size} people asked at once` : `“${topics[topic][phrasing]}”`}</strong>
        <p>{!sent ? 'Ask a question, then rephrase it to try a saved reply.'
          : burst ? `${last.size - last.held} answered · ${last.held} waiting · ${format(last.spent)} tokens used`
          : last.held ? (empty ? 'Over budget. Add 10 seconds to refill.' : 'You have enough tokens to retry this question.')
          : `${topics[topic][2]} · ${source} · ${last.spent} tokens`}</p>
      </div>
      <div className="routing">
        <img src="/playground/token.svg" width="100" height="70" alt="" />
        <svg key={sent} viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden="true">
          {routes.map(([key, , path]) => (
            <path key={key} d={path} pathLength="1" className={active(key) ? 'used' : ''} />
          ))}
        </svg>
        <div>
          {routes.map(([key, label]) => (
            <div key={key} className="route" data-used={active(key)}>
              <span>{key === 'main' && offline ? 'Main AI off' : label}</span>
              <strong>{counts[key]}</strong>
            </div>
          ))}
        </div>
      </div>
      <div className="balance">
        <div>
          <span>{format(tokens)} of {format(capacity)} tokens left</span>
          <Meter value={tokens} max={capacity} />
        </div>
        <button className="secondary" type="button" disabled={tokens === capacity} title="Advance the clock to refill the budget"
          onClick={() => send('refill')}>+10 sec</button>
      </div>
      <div className="demo-controls">
        <label><input type="checkbox" checked={offline} onChange={() => send('outage')} /> Main AI offline</label>
        <button type="button" className="quiet" onClick={() => send('rush')}>Send 10 at once</button>
      </div>
      <div className="actions">
        <button type="button" className="secondary" disabled={!sent || (last.held ? empty : burst)}
          onClick={() => send(last.held ? 'retry' : 'rephrase')}>
          {last.held ? (burst ? `Retry ${last.held}` : 'Retry') : 'Rephrase'}
        </button>
        <button type="button" onClick={() => send('ask')}>{sent ? 'Ask another' : 'Ask question'}</button>
      </div>
      <figcaption>
        {empty ? `Add 10 seconds to restore ${format(refill)} tokens.` :
          `Each question reserves ${estimate} tokens. A saved reply only uses ${savedCost}.`}
        {' '}Backup routing is a planned feature.
      </figcaption>
    </>
  );
}
