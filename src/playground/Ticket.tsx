import { useReducer } from 'react';
import { DemoHeader } from './Demo';
import { boxOffice, capacity, opening, waitlistLimit } from './boxOffice';

export function Ticket() {
  const [show, send] = useReducer(boxOffice, opening);
  const { guests, selected } = show;
  const guest = guests.find(g => g.id === selected)!;
  const inside = guests.filter(g => g.status === 'Inside').length;
  const waitlist = guests.filter(g => g.status === 'Waiting');
  const booked = guests.length - waitlist.length;
  const closed = inside === capacity;
  const listFull = waitlist.length === waitlistLimit;
  const onList = guest.status === 'Waiting';
  const checkedIn = guest.status === 'Inside';

  return (
    <>
      <DemoHeader name="Car show" onReset={() => send('reset')} />
      <div className="batch-progress">
        <strong>{booked} of {capacity} booked</strong>
        <span>{inside} inside · {waitlist.length} waiting</span>
      </div>
      <div className="box-office">
        <div className="event-ticket" key={guest.id} aria-hidden="true">
          <img src="/playground/ticket.svg" alt="" />
          <span key={guest.status} data-status={guest.status}>{guest.status}</span>
          <strong>{guest.name} · {onList ? `Waitlist #${waitlist.indexOf(guest) + 1}` : `#${String(guest.id + 1).padStart(3, '0')}`}</strong>
        </div>
        <div className="guest-list" role="group" aria-label="Select a guest">
          {guests.map(g => (
            <button type="button" key={g.id} aria-pressed={selected === g.id}
              onClick={() => send({ select: g.id })}>
              <strong>{g.name}</strong>
              <span>{g.status}</span>
            </button>
          ))}
        </div>
      </div>
      <p role="status" className="demo-result">
        {show.message || (closed ? 'The venue is full. Reset to run another show.'
          : onList ? 'Cancel a reservation to move the waitlist forward.'
          : checkedIn ? 'Scan again to test a duplicate entry.' : 'Scan this ticket or cancel to release the spot.')}
      </p>
      <div className="actions">
        <button type="button" className="secondary" onClick={() => send('sell')} disabled={closed || listFull}>
          {closed ? 'Show full' : listFull ? 'Waitlist full' : booked === capacity ? 'Join waitlist' : 'Sell ticket'}
        </button>
        <button type="button" onClick={() => send('scan')} disabled={onList}>
          {checkedIn ? 'Scan again' : 'Scan ticket'}
        </button>
        <button type="button" className="quiet" disabled={onList} onClick={() => send('replay')}>Replay payment</button>
        <button type="button" className="quiet" disabled={checkedIn} onClick={() => send('cancel')}>
          {onList ? 'Leave waitlist' : 'Cancel ticket'}
        </button>
      </div>
    </>
  );
}
