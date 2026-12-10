export type PieceCategory = 'EXPERIENCE' | 'PROJECT' | 'ABOUT' | 'EDUCATION' | 'SKILLS' | 'RESUME' | 'CONTACT';

export interface PortfolioLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface PortfolioPieceData {
  id: string;
  row: number;
  col: number;
  indexNumber: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  category: PieceCategory;
  period?: string;
  location?: string;
  summary: string;
  bullets?: string[];
  /** Optional full verbatim bullets preserved for Print / PDF resume export */
  resumeBullets?: string[];
  tags?: string[];
  links?: PortfolioLink[];
  /** Hover rotation angle in degrees for subtle organic lift */
  hoverTilt: number;
}

export const PROFILE = {
  name: 'Tallal Mohar',
  role: 'Software Engineer',
  tagline: 'Systems, AI Infrastructure & Cloud Engineering',
  citizenship: 'US Citizen · Canadian Permanent Resident',
  phone: '604-442-0741',
  email: 'tallalmoohar@gmail.com',
  locations: 'Vancouver, BC · Austin, TX',
  links: {
    github: 'https://github.com/tm1944',
    gateway: 'https://github.com/tm1944/Edge-AI-Gateway-Semantic-Rate-Limiter',
    apollo: 'https://github.com/tm1944/Apollo-v2',
    kvStore: 'https://github.com/tm1944/Concurrent-Key-Value-Database',
    linkedin: 'https://www.linkedin.com/in/tallalmohar/',
    novaNorthshore: 'https://novanorthshore.com',
    resumePdf: '/Tallal_Mohar_Resume.pdf',
  },
  education: {
    school: 'Simon Fraser University',
    degree: 'B.Sc. Computer Science (Artificial Intelligence)',
    expected: 'Expected Dec 2027',
    coursework: [
      'Operating Systems',
      'Distributed Systems',
      'Computer Networks',
      'Systems Programming',
      'Databases',
      'Data Structures & Algorithms',
    ],
  },
  skills: [
    {
      group: 'Languages',
      items: ['Python', 'Go (Golang)', 'C++', 'C', 'SQL', 'Bash'],
    },
    {
      group: 'AI & Applications',
      items: [
        'LangGraph',
        'LLM Agents',
        'MCP Tools',
        'Evaluation Harnesses',
        'Structured Outputs',
        'React',
        'REST APIs',
        'Webhooks',
      ],
    },
    {
      group: 'Cloud & DevOps',
      items: [
        'AWS (EKS, Lambda, API Gateway, DynamoDB, S3, Glue, Athena, Bedrock, CloudWatch)',
        'Kubernetes',
        'Docker',
        'Terraform',
        'GitHub Actions',
        'Git',
        'CI/CD',
      ],
    },
    {
      group: 'Systems & Data',
      items: [
        'Linux',
        'TCP/IP',
        'gRPC',
        'Protocol Buffers',
        'PostgreSQL',
        'DuckDB',
        'Prometheus',
        'Grafana',
        'Multithreading',
      ],
    },
  ],
};

export const PORTFOLIO_PIECES: PortfolioPieceData[] = [
  {
    id: 'ibm',
    row: 0,
    col: 3,
    indexNumber: '01',
    shortTitle: 'IBM',
    title: 'IBM',
    subtitle: 'Incoming Software Engineering Intern',
    category: 'EXPERIENCE',
    period: 'Jan 2027 – May 2027',
    location: 'Austin, TX',
    summary: '',
    bullets: [
      'Joining the **Cloud Infrastructure Team**.',
      'Focusing on **distributed cloud systems** and **infrastructure reliability**.',
    ],
    hoverTilt: -1.1,
  },
  {
    id: 'about',
    row: 1,
    col: 2,
    indexNumber: '02',
    shortTitle: 'Tallal Mohar',
    title: 'Tallal Mohar',
    subtitle: '',
    category: 'ABOUT',
    summary: '',
    bullets: [
      '**Computer Science (AI)** student at **Simon Fraser University** focused on systems and cloud infrastructure.',
      'Software Engineering Intern at **Planview Inc.** and incoming intern at **IBM**.',
      'Building **distributed systems**, **AI tooling**, and live web platforms like **Nova Northshore**.',
    ],
    links: [
      { label: 'Email Tallal', href: `mailto:${PROFILE.email}` },
      { label: 'GitHub', href: PROFILE.links.github, external: true },
      { label: 'LinkedIn', href: PROFILE.links.linkedin, external: true },
    ],
    hoverTilt: 0.9,
  },
  {
    id: 'planview',
    row: 2,
    col: 0,
    indexNumber: '03',
    shortTitle: 'Planview Inc.',
    title: 'Planview Inc.',
    subtitle: 'Software Engineering Intern',
    category: 'EXPERIENCE',
    period: 'May 2026 – Present',
    location: 'Vancouver, BC',
    summary: '',
    bullets: [
      'Built **automated AI review systems** for cloud infrastructure policy audits and pull requests.',
      'Designed an **evaluation harness and CI gates** to keep LLM review behavior reliable across releases.',
      'Engineered a **cloud cost-reporting pipeline** with automated budget monitoring and alerts.',
    ],
    resumeBullets: [
      'Cut LLM review costs by 98% while maintaining evaluation accuracy through confidence-based escalation to larger models.',
      'Reduced first-pass Jira review time from 14 days to under 1 minute (p95 under 40s) by building an LLM policy agent auditing AWS changes against 45 policies and 88 clauses.',
      'Improved LLM review precision from 69.6% to 87% and recall from 77.5% to 86% across 87 real change requests with an evaluation harness and CI gates that caught six regressions.',
      'Expanded AI PR reviews to 66 repositories across 3 GitHub organizations using reusable GitHub Actions, changed-line filtering, and fail-closed validation.',
      'Deployed an event-driven review service with API Gateway, Lambda, DynamoDB, Bedrock, and Terraform, validating idempotent webhooks with 281 automated tests.',
      'Engineered an AWS cost-reporting pipeline on EKS (Python, DuckDB, S3, Glue, Athena) with LangGraph and MCP verifier agents plus automated Kubernetes CronJobs (S3 locks, CloudWatch alarms, deduplicated Slack alerts) tracking product-line budgets across 2 AWS organizations.',
    ],
    hoverTilt: -0.8,
  },
  {
    id: 'education',
    row: 2,
    col: 4,
    indexNumber: '04',
    shortTitle: 'Simon Fraser University',
    title: 'Simon Fraser University',
    subtitle: 'B.Sc. Computer Science (AI)',
    category: 'EDUCATION',
    summary: '',
    bullets: [
      'Pursuing a **B.Sc. in Computer Science** with a concentration in **Artificial Intelligence**.',
      'Focused on **Operating Systems**, **Distributed Systems**, **Computer Networks**, **Systems Programming**, **Databases**, and **Algorithms**.',
    ],
    hoverTilt: 1.0,
  },
  {
    id: 'apollo',
    row: 3,
    col: 1,
    indexNumber: '05',
    shortTitle: 'Apollo',
    title: 'Apollo',
    subtitle: 'Distributed Job Orchestration Platform',
    category: 'PROJECT',
    period: 'Jul 2026 – Aug 2026',
    summary: '',
    bullets: [
      'Built a **distributed job orchestration platform** for scheduling and coordinating concurrent cluster workloads.',
      'Added **health checks, retries, and automatic job reassignment** so tasks recover cleanly from node failures.',
    ],
    resumeBullets: [
      'Sustained 100+ jobs/sec under simulated load with a Go and gRPC distributed job scheduler coordinating concurrent Kubernetes workers.',
      'Reduced failed jobs by 50% in node-failure tests and improved throughput by 30% by adding health checks, retries, job reassignment, and Prometheus/Grafana monitoring.',
    ],
    links: [{ label: 'View on GitHub', href: PROFILE.links.apollo, external: true }],
    hoverTilt: -1.0,
  },
  {
    id: 'kv-store',
    row: 3,
    col: 2,
    indexNumber: '06',
    shortTitle: 'Concurrent Key-Value Store',
    title: 'Concurrent Key-Value Store',
    subtitle: 'Multithreaded C++17 TCP Server & WAL',
    category: 'PROJECT',
    period: 'Sep 2026',
    summary: '',
    bullets: [
      'Built a **multithreaded networked key-value server** from scratch with a custom thread pool.',
      'Implemented an **append-only write-ahead log** for durable, crash-safe concurrent writes.',
    ],
    resumeBullets: [
      'Achieved 13.3K GET ops/sec (66 µs p50, 170 µs p99) with a multithreaded C++17 TCP key-value server using a custom thread pool and append-only write-ahead log.',
      'Verified zero missing or duplicate records across eight simultaneous clients and 200 concurrent log writes with 23 automated tests.',
    ],
    links: [{ label: 'View on GitHub', href: PROFILE.links.kvStore, external: true }],
    hoverTilt: 0.85,
  },
  {
    id: 'nova-northshore',
    row: 4,
    col: 0,
    indexNumber: '07',
    shortTitle: 'Nova Northshore',
    title: 'Nova Northshore',
    subtitle: 'Event Platform',
    category: 'PROJECT',
    period: 'Jan 2026 – Present',
    summary: '',
    bullets: [
      'Built and deployed a **live event and ticketing platform** handling online checkout and showcase applications.',
      'Automated **attendee reservations and an overflow queue** for smooth on-site check-in.',
    ],
    resumeBullets: [
      'Processed CAD $10.3K+ across 333 Stripe transactions and 202 showcase applications by building and deploying a React event platform with REST APIs and webhooks.',
      'Automated event reservations and an overflow queue supporting more than 100 on-site attendees.',
    ],
    links: [{ label: 'Visit Website', href: PROFILE.links.novaNorthshore, external: true }],
    hoverTilt: -0.75,
  },
  {
    id: 'skills',
    row: 4,
    col: 3,
    indexNumber: '08',
    shortTitle: 'Technical Stack',
    title: 'Technical Stack',
    subtitle: '',
    category: 'SKILLS',
    summary: '',
    hoverTilt: 1.1,
  },
  {
    id: 'resume',
    row: 5,
    col: 0,
    indexNumber: '09',
    shortTitle: 'Resume',
    title: 'Resume',
    subtitle: '',
    category: 'RESUME',
    summary: '',
    hoverTilt: -0.95,
  },
  {
    id: 'contact',
    row: 6,
    col: 1,
    indexNumber: '10',
    shortTitle: 'Contact',
    title: 'Contact',
    subtitle: '',
    category: 'CONTACT',
    summary: '',
    links: [
      { label: 'tallalmoohar@gmail.com', href: `mailto:${PROFILE.email}` },
      { label: '604-442-0741', href: 'tel:604-442-0741' },
      { label: 'GitHub', href: PROFILE.links.github, external: true },
      { label: 'LinkedIn', href: PROFILE.links.linkedin, external: true },
    ],
    hoverTilt: 0.9,
  },
];

export const PIECE_BY_COORD = new Map<string, PortfolioPieceData>(
  PORTFOLIO_PIECES.map((piece) => [`${piece.row}-${piece.col}`, piece])
);

export const PIECE_BY_ID = new Map<string, PortfolioPieceData>(
  PORTFOLIO_PIECES.map((piece) => [piece.id, piece])
);
