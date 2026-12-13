export const capacity = 3;
export const waitlistLimit = 2;
const names = ['Mae', 'Alex', 'Noor', 'Jules', 'Sam', 'Ari', 'Rae', 'Kai'];

type Guest = { id: number; name: string; status: 'Reserved' | 'Inside' | 'Waiting'; confirmations: number };
type Show = { guests: Guest[]; next: number; selected: number; message: string };

export const opening: Show = {
  guests: [
    { id: 0, name: names[0], status: 'Inside', confirmations: 1 },
    { id: 1, name: names[1], status: 'Reserved', confirmations: 1 },
  ],
  selected: 1,
  next: 2,
  message: 'One spot left. Sell it, then add someone to the waitlist.',
};

type Action = 'sell' | 'scan' | 'cancel' | 'replay' | 'reset' | { select: number };

// The booking ID stays the same when another copy of a payment confirmation arrives.
function confirm(guest: Guest): Guest {
  if (guest.confirmations) return { ...guest, confirmations: guest.confirmations + 1 };
  return { ...guest, status: 'Reserved', confirmations: 1 };
}

export function boxOffice(show: Show, action: Action): Show {
  const { guests, selected, next } = show;
  if (action === 'reset') return opening;
  if (typeof action === 'object') {
    if (!guests.some(g => g.id === action.select)) return show;
    return { ...show, selected: action.select, message: '' };
  }
  if (action === 'sell') {
    if (guests.length >= capacity + waitlistLimit || guests.filter(g => g.status === 'Inside').length === capacity) return show;
    const full = guests.length >= capacity;
    const name = names.map((_, i) => names[(next + i) % names.length])
      .find(candidate => !guests.some(g => g.name === candidate))!;
    const guest: Guest = { id: next, name, status: 'Waiting', confirmations: 0 };
    return {
      guests: [...guests, full ? guest : confirm(guest)], selected: next, next: next + 1,
      message: full ? `${name} is waiting. Select a reserved ticket to free a spot.` : `${name} has a ticket.`,
    };
  }

  const guest = guests.find(g => g.id === selected);
  if (!guest) return show;
  const { name, status } = guest;
  if (action === 'cancel') {
    if (status === 'Inside') return show;
    const remaining = guests.filter(g => g.id !== selected);
    const promote = status === 'Reserved' && remaining.find(g => g.status === 'Waiting');
    if (promote) {
      return {
        ...show, guests: remaining.map(g => g === promote ? confirm(g) : g),
        selected: promote.id, message: `${name} canceled. ${promote.name} got the spot from the waitlist.`,
      };
    }
    return {
      ...show, guests: remaining, selected: (remaining.find(g => g.status === 'Reserved') ?? remaining[0]).id,
      message: status === 'Waiting' ? `${name} left the waitlist.` : `${name} canceled. A spot is open.`,
    };
  }

  if (status === 'Waiting') return show;
  if (action === 'replay') {
    const duplicate = confirm(guest);
    return {
      ...show, guests: guests.map(g => g === guest ? duplicate : g),
      message: `${duplicate.confirmations} payment confirmations, one ticket for ${name}.`,
    };
  }
  if (status === 'Inside') return { ...show, message: `${name} already checked in. Second scan declined.` };
  const full = guests.filter(g => g.status === 'Inside').length + 1 === capacity;
  return {
    ...show, guests: guests.map(g => g === guest ? { ...g, status: 'Inside' } : g),
    message: full ? 'All three guests are inside. No spot was sold twice.' : `${name} checked in. Scan again to test a duplicate.`,
  };
}
