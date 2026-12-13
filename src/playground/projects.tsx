import { PROFILE } from '../data/portfolio';
import { TokenBudget } from './TokenBudget';
import { WorkerLoss } from './WorkerLoss';
import { Ticket } from './Ticket';

const { links } = PROFILE;

// Each entry gets a static page at /playground/<slug>/ and a preview.png in the same folder.
export const projects = [
  {
    slug: 'edge-ai-gateway',
    name: 'Edge AI Gateway',
    url: links.gateway,
    sourceLabel: 'Source code',
    summary: 'limits how many tokens each customer can use and reuses cached answers for similar prompts.',
    action: 'Route questions',
    illustration: '/playground/token.svg',
    question: 'Can a help desk stay on budget when its main AI goes offline?',
    Demo: TokenBudget,
    decision: 'AI services measure usage in tokens, small pieces of text. A short question and a whole document can cost very different amounts. To account for the difference in cost, I gave each customer a token budget in a Cloudflare Durable Object.',
    implementation: 'The gateway reserves the estimated cost before calling the model. When the model replies, the gateway adjusts the balance to reflect actual usage. A failed call gets a full refund.',
    evidence: <>In a <a href={`${links.gateway}/blob/main/test/rate-limiter.test.ts`}>concurrency test</a>, ten requests each asked for 800 tokens at once. Five got through. The other five received a retry time.</>,
    takeaways: [
      'Waiting for the bill would let simultaneous requests spend the same tokens. Reserving up front closes that gap, though a high estimate can briefly hold up another request.',
      'A cache hit still needs a reservation. Once the gateway finds a matching answer, it keeps just 10 tokens and releases the rest.',
    ],
  },
  {
    slug: 'apollo',
    name: 'Apollo',
    url: links.apollo,
    sourceLabel: 'Source code',
    summary: 'schedules jobs across Kubernetes workers. In a local benchmark, it processed 204 jobs per second with one worker and 668 with four.',
    action: 'Drop a server',
    illustration: '/playground/worker.svg',
    question: 'Can you finish all 24 photo exports if a server goes offline?',
    Demo: WorkerLoss,
    decision: 'In this example the jobs are photo exports. In Apollo, a Go scheduler hands jobs to Python workers over gRPC. Each worker sends a heartbeat every second. After three seconds of silence, the scheduler can give unfinished jobs to another worker.',
    implementation: 'A missing heartbeat can also mean a slow connection. Each assignment gets a new attempt ID so a late reply from the original worker can’t overwrite the new result.',
    evidence: <>I deleted a worker two seconds into each of two <a href={`${links.apollo}/blob/main/docs/benchmarks/latest.md`}>local Kubernetes runs</a>. With one attempt per job, four jobs failed. With up to three attempts, all four recovered.</>,
    takeaways: [
      'The scheduler can reject a stale result, but the original worker may still have run the job. A task that sends an email, for example, needs its own way to prevent a second send.',
      'Recovery depends on which process fails. The scheduler keeps its queue in memory, so restarting the scheduler itself loses the jobs.',
    ],
  },
  {
    slug: 'nova-north-shore',
    name: 'Nova North Shore',
    url: links.novaNorthshore,
    sourceLabel: 'Visit site',
    summary: 'handled car show applications, tickets and check-in. It processed over CAD $10,300 across 333 Stripe transactions.',
    action: 'Run a car show',
    illustration: '/playground/ticket.svg',
    question: 'Three spots, five guests. Can you fill the show without selling the same spot twice?',
    Demo: Ticket,
    decision: 'I built the ticketing and check-in flow for a car show. The guest list had to stay accurate all the way from online checkout to the entrance.',
    implementation: 'Stripe sends a message called a webhook when a payment succeeds. I made the reservation requests idempotent, so handling that message twice leaves the guest with one spot.',
    evidence: 'The platform processed 333 Stripe transactions and 202 vehicle showcase applications. I automated reservations, the overflow queue and check-in for more than 100 attendees.',
    takeaways: [
      'A single duplicate on the guest list could cost someone in the overflow queue a spot. That makes replaying a successful payment message a useful test case.',
      'A payment tells you who bought a ticket. Only check-in tells you who actually arrived. Those counts answer different questions for the organizers.',
    ],
  },
];

export type Project = typeof projects[number];

export function projectPath(project: Project) {
  return `/playground/${project.slug}/`;
}
