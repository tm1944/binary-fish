// Two phrasings share one intent. No prompts or credentials leave the page.
export const topics = [
  ['When do the gates open?', 'How early can I get in?', 'The gates open at 9 am.'],
  ['Where can I park?', 'Is there parking nearby?', 'Free parking is available in lot B.'],
  ['Can I bring my dog?', 'Are pets allowed?', 'Only service animals can enter.'],
  ['Do I need a printed ticket?', 'Can I use my phone?', 'A ticket on your phone works.'],
  ['Where do I check in?', 'Which entrance should I use?', 'Check in at the north gate.'],
  ['Is there food?', 'Can I buy lunch there?', 'Food trucks open at noon.'],
];

export const capacity = 4000;
export const estimate = 800;
export const savedCost = 10;
export const refill = 1000;

export const initialInbox = {
  tokens: capacity,
  topic: 0,
  phrasing: 0,
  saved: new Set<number>(),
  counts: { saved: 0, main: 0, backup: 0 },
  offline: false,
  sent: 0,
  last: { size: 0, held: 0, saved: 0, main: 0, backup: 0, spent: 0 },
};

type Action = 'ask' | 'rephrase' | 'rush' | 'retry' | 'refill' | 'outage' | 'reset';

export function gateway(state: typeof initialInbox, action: Action): typeof initialInbox {
  if (action === 'reset') return initialInbox;
  if (action === 'outage') return { ...state, offline: !state.offline };
  if (action === 'refill') return { ...state, tokens: Math.min(capacity, state.tokens + refill) };
  if (action === 'retry' && !state.last.held) return state;
  if (action === 'rephrase' && (state.last.size !== 1 || state.last.held)) return state;

  // The rejected questions are the tail of the previous group. A retry starts there.
  const size = action === 'rush' ? 10 : action === 'retry' ? state.last.held : 1;
  const offset = action === 'rephrase' ? 0 : state.last.size - (action === 'retry' ? size : 0);
  const topic = (state.topic + offset) % topics.length;
  const phrasing = action === 'rephrase' ? 1 - state.phrasing
    : action === 'retry' && state.last.size === 1 ? state.phrasing : 0;

  // The entire burst must reserve its estimates before any call can return unused tokens.
  const admitted = Math.min(size, Math.floor(state.tokens / estimate));
  const saved = new Set(state.saved);
  const last = { size, held: size - admitted, saved: 0, main: 0, backup: 0, spent: 0 };
  for (let i = 0; i < admitted; i++) {
    const intent = (topic + i) % topics.length;
    if (state.saved.has(intent)) {
      last.saved++;
      last.spent += savedCost;
    } else {
      last[state.offline ? 'backup' : 'main']++;
      last.spent += estimate;
      saved.add(intent);
    }
  }
  return {
    ...state, topic, phrasing, saved, last,
    tokens: state.tokens - last.spent,
    sent: state.sent + size,
    counts: {
      saved: state.counts.saved + last.saved,
      main: state.counts.main + last.main,
      backup: state.counts.backup + last.backup,
    },
  };
}
