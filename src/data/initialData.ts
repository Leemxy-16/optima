import { AcademicResource, PeerProfile, ModernizationPlan } from '../types';

export const INITIAL_RESOURCES: AcademicResource[] = [
  {
    id: 'res-1',
    title: 'Distributed Consensus & Raft Leader Election Algorithm with Rust Simulation',
    courseCode: 'CS440',
    courseTitle: 'Distributed Systems & Cloud Computing',
    university: 'Stanford University / Open University Consortium',
    department: 'Computer Science',
    resourceType: 'notes',
    academicYear: 'Senior / Year 4',
    semester: 'Fall Semester',
    difficultyLevel: 'Advanced',
    author: {
      id: 'usr-alex',
      name: 'Alex Rivera',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      university: 'Stanford University',
      major: 'Computer Systems Engineering',
      year: 'Senior (4th Year)',
      reputationPoints: 1840,
      verifiedBadgesCount: 14,
      primarySkills: ['Rust', 'Distributed Systems', 'Raft/Paxos', 'Linux Kernel'],
    },
    summary: 'Comprehensive peer-verified breakdown of Raft Consensus states (Follower, Candidate, Leader), term numbering, split-vote mitigation with randomized timers, and log replication safety invariants.',
    content: `## 1. Raft Consensus Protocol Architecture

Raft breaks consensus into three cleanly decoupled subproblems:
1. **Leader Election**: Electing a single authoritative leader upon startup or heartbeat failure.
2. **Log Replication**: The leader accepts log entries from clients and orders all follower replicas to append them.
3. **Safety**: If any server has applied a log entry at a given index to its state machine, no other server will ever apply a different log entry for the same index.

### State Transitions & Election Invariant
Servers transition between three roles:
- **Follower**: Passive listener. Responds to RPCs from candidates and leaders.
- **Candidate**: Used to elect a new leader when election timeout expires ($T_{election} \\in [150ms, 300ms]$).
- **Leader**: Handles client requests and dispatches periodic \`AppendEntries\` heartbeats ($T_{heartbeat} \\approx 50ms$).

$$\\text{Majority Quorum} = \\lfloor N/2 \\rfloor + 1$$

### Log Matching Invariant
If two logs contain an entry with the same index and term:
- Then the logs are identical in all entries up through the given index.

### Modern Industry Connection
In real-world cloud infrastructure, Raft powers key primitives such as **etcd** (the heart of Kubernetes state), **CockroachDB**, and **TiKV**. While legacy syllabi often focus only on theoretical 2-Phase Commit (which blocks on single-node failure), Raft guarantees fault-tolerance across $f$ failures given $2f + 1$ nodes.`,
    tags: ['Distributed Systems', 'Raft', 'Consensus', 'Rust', 'Kubernetes / etcd', 'Fault Tolerance'],
    diagrams: [
      {
        imageUrl: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&auto=format&fit=crop&q=80',
        altText: 'Raft consensus state transition diagram showing Follower node timing out to Candidate, requesting votes, transitioning to Leader upon majority quorum, and stepping down to Follower on discovering higher term.',
        detailedDescription: 'Finite state machine flowchart representing Raft consensus. Nodes begin as Followers. If heartbeat is missed within randomized election timeout (150ms-300ms), Follower increments currentTerm and transitions to Candidate. Candidate sends RequestVote RPCs to all peers. If majority quorum votes granted, transitions to Leader and broadcasts heartbeats. If a higher term is discovered, Leader/Candidate demotes back to Follower.',
        detectedEntities: ['Follower State', 'Candidate State', 'Leader State', 'RequestVote RPC', 'AppendEntries Heartbeat', 'Term Invariant'],
        asciiStructure: `[Follower] --(Election Timeout)--> [Candidate]\n     ^                                   |\n     |                                   | (Receives Majority Votes)\n     |                                   v\n     +---(Discovers Higher Term)--- [Leader]`,
        wcagContrastCompliance: 'WCAG 2.2 AAA Compliant high-contrast semantic flowchart.'
      }
    ],
    verification: {
      qualityScore: 98,
      clarityScore: 96,
      rigorScore: 100,
      verificationBadge: 'Optima Gold Peer-Verified',
      isSpam: false,
      summary: 'Exceptional academic accuracy with formal state invariants, mathematical bounds, and modern production cloud mapping.',
      strengths: [
        'Precise formal proofs of the Log Matching Property.',
        'Randomized timer implementation avoids split-vote deadlocks.',
        'Includes working Rust simulation code snippet.'
      ],
      suggestions: [
        'Add brief note on joint consensus configuration changes.'
      ],
      verifiedAt: '2026-08-15'
    },
    upvotes: 342,
    views: 1980,
    downloads: 412,
    createdAt: '2026-08-15T14:30:00Z',
    isBookmarked: true,
    hasUpvoted: true,
    modernIndustryLink: {
      topic: 'Classical 2-Phase Commit & Centralized Locking',
      modernEquivalent: 'Raft/Paxos Distributed State Machines (etcd, Kafka KRaft, CockroachDB)'
    },
    comments: [
      {
        id: 'c-1',
        author: {
          id: 'usr-maya',
          name: 'Maya Chen',
          avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
          university: 'MIT',
          major: 'Computer Science',
          year: 'Junior (3rd Year)',
          reputationPoints: 1210,
          verifiedBadgesCount: 8,
          primarySkills: ['Go', 'Distributed Databases', 'PostgreSQL'],
        },
        content: 'This note saved my CS440 midterm! The explanation of why randomized election timeouts prevent split-vote livelocks is so much clearer than the standard textbook.',
        timestamp: '2 days ago',
        upvotes: 45
      }
    ]
  },
  {
    id: 'res-2',
    title: 'MATH220 Real Analysis: Epsilon-Delta Limits, Cauchy Sequences & Field Axioms Cheat Sheet',
    courseCode: 'MATH220',
    courseTitle: 'Introduction to Real Analysis & Pure Mathematics',
    university: 'University of Cambridge / Global Open Syllabus',
    department: 'Mathematics & Statistics',
    resourceType: 'cheatsheet',
    academicYear: 'Sophomore / Year 2',
    semester: 'Spring Semester',
    difficultyLevel: 'Rigorous Proof',
    author: {
      id: 'usr-sarah',
      name: 'Sarah Al-Mansoor',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
      university: 'Oxford University',
      major: 'Pure Mathematics',
      year: 'Senior (4th Year)',
      reputationPoints: 2150,
      verifiedBadgesCount: 22,
      primarySkills: ['Real Analysis', 'Topology', 'Linear Algebra', 'Proof Writing'],
    },
    summary: 'A clean, high-contrast visual proof guide mapping abstract epsilon-delta definitions to intuitive geometric error margins, Cauchy sequence completeness in R, and Field Axiom cheat-sheets.',
    content: `## 1. The Epsilon-Delta Limit Definition ($(\\varepsilon, \\delta)$)

### Formal Definition
Let $f: D \\to \\mathbb{R}$ and let $c$ be an accumulation point of $D$. We say $\\lim_{x \\to c} f(x) = L$ if:
$$\\forall \\varepsilon > 0, \\; \\exists \\delta > 0 \\; \\text{such that} \\; 0 < |x - c| < \\delta \\implies |f(x) - L| < \\varepsilon$$

### The Intuitive Mental Model
- Think of $\\varepsilon$ as a **tolerance margin** set by a skeptical opponent.
- $\\delta$ is your **controllable input window**.
- No matter how tiny the required error $\\varepsilon$ is, you can always guarantee output within that error band by restricting the input $x$ to within distance $\\delta$ of $c$.

### 2. Cauchy Sequences & Completeness of $\\mathbb{R}$
A sequence $(x_n)_{n=1}^\\infty$ is a **Cauchy sequence** if:
$$\\forall \\varepsilon > 0, \\; \\exists N \\in \\mathbb{N} \\; \\text{such that} \\; \\forall n, m \\ge N, \\; |x_n - x_m| < \\varepsilon$$

**Theorem (Completeness of $\\mathbb{R}$)**: Every Cauchy sequence of real numbers converges to a limit in $\\mathbb{R}$. (Note: In $\\mathbb{Q}$, this fails: the sequence approximating $\\sqrt{2}$ has rational terms but no limit in $\\mathbb{Q}$).

### 3. Field Axioms Summary
A field $(\\mathbb{F}, +, \\cdot)$ satisfies:
1. **Closure**: $a+b \\in \\mathbb{F}$ and $a \\cdot b \\in \\mathbb{F}$.
2. **Associativity**: $(a+b)+c = a+(b+c)$ and $(a \\cdot b) \\cdot c = a \\cdot (b \\cdot c)$.
3. **Commutativity**: $a+b = b+a$ and $a \\cdot b = b \\cdot a$.
4. **Distributivity**: $a \\cdot (b+c) = a \\cdot b + a \\cdot c$.
5. **Identities**: Additive identity $0$, Multiplicative identity $1 \\neq 0$.
6. **Inverses**: Additive inverse $-a$, Multiplicative inverse $a^{-1}$ for $a \\neq 0$.`,
    tags: ['Real Analysis', 'Limits', 'Cauchy Sequences', 'Field Axioms', 'Proof Techniques', 'Pure Math'],
    diagrams: [
      {
        imageUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=800&auto=format&fit=crop&q=80',
        altText: 'Geometric illustration of epsilon-delta limit on a continuous curve showing horizontal target band L plus or minus epsilon mapping down to vertical input domain c plus or minus delta.',
        detailedDescription: 'Coordinate plot with curve y = f(x). Horizontal dashed lines indicate upper bound L + epsilon and lower bound L - epsilon on y-axis. Vertical dashed lines drop to x-axis at c - delta and c + delta. The rectangular intersection shows that any x within delta of c produces a functional value trapped strictly inside the epsilon neighborhood.',
        detectedEntities: ['Function Curve f(x)', 'Limit Point L', 'Input Point c', 'Epsilon Tolerance Band', 'Delta Input Domain'],
        asciiStructure: `  y-axis\n    ^\nL+e |--------------+............+\n  L |             /             |\nL-e |------------+..............+\n    |            |              |\n----+------------+-------+------+----> x-axis\n    0           c-d      c     c+d`,
        wcagContrastCompliance: 'WCAG 2.2 AA Compliant high-contrast geometric graph.'
      }
    ],
    verification: {
      qualityScore: 99,
      clarityScore: 98,
      rigorScore: 100,
      verificationBadge: 'Optima Gold Peer-Verified',
      isSpam: false,
      summary: 'Flawless mathematical rigor paired with exceptional intuitive analogies and LaTeX derivations.',
      strengths: [
        'Clear visual translation of epsilon-delta games.',
        'Distinction between Cauchy convergence in Q versus R clearly explained.'
      ],
      suggestions: [
        'Could include a brief epsilon-delta proof template for quadratic functions.'
      ],
      verifiedAt: '2026-08-18'
    },
    upvotes: 489,
    views: 3100,
    downloads: 820,
    createdAt: '2026-08-18T09:15:00Z',
    isBookmarked: true,
    hasUpvoted: false,
    modernIndustryLink: {
      topic: 'Abstract Classical Analysis',
      modernEquivalent: 'Numerical Stability & Floating-Point Error Bounds in ML and Graphics Engines'
    },
    comments: []
  },
  {
    id: 'res-3',
    title: 'CS301 Algorithms Midterm Past Exam: Dynamic Programming & Bellman-Ford Negative Cycle Detection',
    courseCode: 'CS301',
    courseTitle: 'Design and Analysis of Algorithms',
    university: 'UC Berkeley / Global CS Network',
    department: 'Computer Science & Engineering',
    resourceType: 'exam_question',
    academicYear: 'Junior / Year 3',
    semester: 'Fall Semester',
    difficultyLevel: 'Intermediate',
    author: {
      id: 'usr-jordan',
      name: 'Jordan Taylor',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      university: 'UC Berkeley',
      major: 'Computer Science',
      year: 'Senior (4th Year)',
      reputationPoints: 1430,
      verifiedBadgesCount: 11,
      primarySkills: ['Algorithms', 'Python', 'Competitive Programming', 'Graph Theory'],
    },
    summary: 'Past exam problem set with complete verified step-by-step solutions for 0/1 Knapsack space optimization, Bellman-Ford negative cycle relaxation, and Master Theorem recurrence analysis.',
    content: `## Question 1: Bellman-Ford Dynamic Programming Proof
**Problem**: Given a directed weighted graph $G = (V, E)$ with $|V| = n$ vertices and $|E| = m$ edges:
1. Explain why Bellman-Ford requires at most $n - 1$ iterations to find shortest paths if no negative cycles exist.
2. Prove that if an edge relaxation succeeds on iteration $n$, the graph contains at least one negative-weight cycle reachable from source $s$.

### Step-by-Step Verified Solution
- **Part 1**: Any simple path in a graph with $n$ vertices contains at most $n - 1$ edges. At iteration $k$, the algorithm computes shortest paths using at most $k$ edges. Therefore, by iteration $n - 1$, all shortest simple paths are guaranteed to be discovered.
- **Part 2**: If an edge $(u, v)$ can still be relaxed at iteration $n$ ($dist[v] > dist[u] + w(u, v)$), the path contains at least $n$ edges, meaning at least one vertex is visited twice (Pigeonhole Principle). This repeated vertex forms a directed cycle whose total weight must be negative to decrease the distance.

$$\\mathcal{O}(|V| \\cdot |E|) \\text{ Time Complexity}, \\quad \\mathcal{O}(|V|) \\text{ Space Complexity}$$`,
    tags: ['Algorithms', 'Dynamic Programming', 'Graph Algorithms', 'Bellman-Ford', 'Past Exam', 'Verified Solution'],
    verification: {
      qualityScore: 95,
      clarityScore: 94,
      rigorScore: 97,
      verificationBadge: 'Verified Exam Solution',
      isSpam: false,
      summary: 'Verified solution tested against standard algorithmic benchmarks with accurate complexity annotations.',
      strengths: ['Pigeonhole principle proof clearly articulated', 'Includes edge-case analysis'],
      suggestions: ['Add pseudocode representation'],
      verifiedAt: '2026-08-10'
    },
    upvotes: 275,
    views: 1420,
    downloads: 310,
    createdAt: '2026-08-10T16:00:00Z',
    isBookmarked: false,
    hasUpvoted: false,
    modernIndustryLink: {
      topic: 'Classical Shortest Path Proofs',
      modernEquivalent: 'Routing Protocols in BGP, Network Mesh Topologies, and Arbitrage Detection in Quant Finance'
    },
    comments: []
  },
  {
    id: 'res-4',
    title: 'SE350 Modern Full-Stack Architecture: Replacing Legacy Django Templates with React/Next.js & REST APIs',
    courseCode: 'SE350',
    courseTitle: 'Software Engineering & Web Architecture',
    university: 'Carnegie Mellon University',
    department: 'Software Engineering',
    resourceType: 'lab_solution',
    academicYear: 'Junior / Year 3',
    semester: 'Spring Semester',
    difficultyLevel: 'Intermediate',
    author: {
      id: 'usr-elena',
      name: 'Elena Rostova',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
      university: 'Carnegie Mellon University',
      major: 'Software Engineering',
      year: 'Junior (3rd Year)',
      reputationPoints: 1690,
      verifiedBadgesCount: 16,
      primarySkills: ['Django REST', 'React', 'TypeScript', 'Docker', 'PostgreSQL'],
    },
    summary: 'A modern lab solution demonstrating how to transition legacy server-rendered Django monolithic templates to a decoupled architecture with Django REST framework + React client, JWT auth, and Docker Compose.',
    content: `## Decoupled Architecture Lab: Django + React

### 1. The Problem with Legacy Monolithic Templates
Traditional university web courses teach server-side HTML string interpolation (e.g. Django DTL / PHP / JSP). In modern industry:
- Frontend teams need independent release cycles and rich client-side interactivity.
- APIs must be consumed simultaneously by Web, Mobile (iOS/Android), and third-party integrations.

### 2. Architecture Contract
\`\`\`
[React / TypeScript SPA] <---(JSON over REST / JWT)---> [Django REST Framework] <---> [PostgreSQL]
\`\`\`

### 3. Key Implementation Steps
1. Configure \`djangorestframework\` serializers and permissions.
2. Implement CORS whitelist for client origin.
3. Build responsive React hooks with TypeScript interfaces for type safety.`,
    tags: ['Full Stack', 'Django', 'React', 'TypeScript', 'REST API', 'Decoupled Architecture'],
    verification: {
      qualityScore: 97,
      clarityScore: 96,
      rigorScore: 95,
      verificationBadge: 'Optima Gold Peer-Verified',
      isSpam: false,
      summary: 'High-utility modern engineering blueprint bridging academic Django logic to industry-standard React clients.',
      strengths: ['Clear architectural contracts', 'Production-ready JWT auth practices'],
      suggestions: ['Mention GraphQL alternative as an optional comparison'],
      verifiedAt: '2026-08-19'
    },
    upvotes: 398,
    views: 2240,
    downloads: 512,
    createdAt: '2026-08-19T11:20:00Z',
    isBookmarked: true,
    hasUpvoted: true,
    modernIndustryLink: {
      topic: 'Legacy Server-Side Template Rendering (JSP/Django DTL)',
      modernEquivalent: 'Modern Decoupled Frontend (React/Next.js) + Headless API Microservices'
    },
    comments: []
  }
];

export const PEER_PROFILES: PeerProfile[] = [
  {
    id: 'peer-1',
    name: 'Marcus Vance',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    university: 'University of Michigan',
    department: 'Computer Science',
    year: 'Senior (Year 4)',
    bio: 'Backend specialist passionate about Python (Django/FastAPI), PostgreSQL optimization, and high-concurrency event streams. Looking for a React/Next.js frontend partner for our final year capstone project!',
    technicalSkills: [
      { name: 'Python / Django', level: 'Expert', category: 'Backend' },
      { name: 'PostgreSQL', level: 'Advanced', category: 'Database' },
      { name: 'Docker / Linux', level: 'Advanced', category: 'DevOps' },
      { name: 'Redis', level: 'Intermediate', category: 'Backend' },
    ],
    coursesEnrolled: ['CS440', 'SE350', 'CS301'],
    seeking: 'Capstone Partner',
    timeCommitment: '15-20 hrs/week',
    timezone: 'EST (UTC-5)',
    synergyScore: 96,
    synergyRationale: 'Ideal complementary pairing: Marcus brings deep Django & relational database expertise, perfectly matching frontend React/TypeScript skills.',
    suggestedCollaborationTopics: [
      'Capstone Distributed Task Queue System',
      'API Contract Design & OpenAPI Schema Gen',
      'CS440 Distributed Systems Exam Prep'
    ],
    recommendedTeamRoleSplit: {
      userA: 'Backend Architecture, API Endpoints, DB Schema & Docker deployment',
      userB: 'Client-side UI/UX, State Management, Accessible Components, Motion animations'
    }
  },
  {
    id: 'peer-2',
    name: 'Amina Diallo',
    avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=150&auto=format&fit=crop&q=80',
    university: 'Georgia Tech',
    department: 'Computational Science & Math',
    year: 'Junior (Year 3)',
    bio: 'Theoretical math and algorithms nerd. Strong at rigorous proofs, dynamic programming, and complexity bounds. Looking for someone with hands-on systems or ML application skills to pair up for project labs.',
    technicalSkills: [
      { name: 'Real Analysis & Proofs', level: 'Expert', category: 'Theory/Math' },
      { name: 'Algorithms & Graph Theory', level: 'Advanced', category: 'Theory/Math' },
      { name: 'PyTorch', level: 'Intermediate', category: 'AI/ML' },
      { name: 'Python', level: 'Advanced', category: 'Backend' },
    ],
    coursesEnrolled: ['MATH220', 'CS301', 'CS440'],
    seeking: 'Study Group',
    timeCommitment: '10-12 hrs/week',
    timezone: 'EST (UTC-5)',
    synergyScore: 92,
    synergyRationale: 'Strong theoretical balance: Amina guarantees top-tier mathematical verification and algorithmic correctness for system benchmarks.',
    suggestedCollaborationTopics: [
      'MATH220 Real Analysis Problem Sets',
      'CS301 Dynamic Programming Optimization',
      'Graph Clustering & Embedding Models'
    ],
    recommendedTeamRoleSplit: {
      userA: 'Algorithmic proof verification, complexity bounds derivation',
      userB: 'Implementation, benchmarking, visualization & interactive dashboard'
    }
  },
  {
    id: 'peer-3',
    name: 'Liam O\'Connor',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
    university: 'University of Washington',
    department: 'Electrical & Computer Engineering',
    year: 'Senior (Year 4)',
    bio: 'Low-level systems and embedded developer (Rust, C++, RISC-V). Transitioning from legacy 8085 microprocessor coursework to modern ARM64 and WebAssembly.',
    technicalSkills: [
      { name: 'Rust', level: 'Advanced', category: 'Backend' },
      { name: 'C / C++', level: 'Expert', category: 'Backend' },
      { name: 'WebAssembly', level: 'Intermediate', category: 'Frontend' },
      { name: 'Embedded Systems', level: 'Advanced', category: 'Hardware/Embedded' },
    ],
    coursesEnrolled: ['EE210', 'CS440'],
    seeking: 'Hackathon Team',
    timeCommitment: '8-10 hrs/week',
    timezone: 'PST (UTC-8)',
    synergyScore: 88,
    synergyRationale: 'High technical synergy for high-performance computing, WebAssembly modules, and low-latency systems projects.',
    suggestedCollaborationTopics: [
      'Wasm-accelerated browser data engine',
      'Distributed telemetry & node monitor'
    ],
    recommendedTeamRoleSplit: {
      userA: 'High-performance Rust/Wasm core engine',
      userB: 'Full-stack UI, graph visualizer & user authentication'
    }
  }
];

export const INITIAL_MODERNIZATION_PLANS: ModernizationPlan[] = [
  {
    id: 'mod-1',
    courseCode: 'CS201',
    courseTitle: 'Legacy Software Engineering & Database Systems',
    department: 'Computer Science',
    targetField: 'Full-Stack Software Engineering & Cloud Native Architectures',
    createdAt: '2026-08-14',
    modernizationOverview: 'University syllabi often spend 8 weeks on Waterfall lifecycles, monolithic server-rendered Perl/CGI scripts, and unindexed single-node flat files. In industry, 95% of engineering velocity comes from Agile CI/CD pipelines, containerization (Docker/Kubernetes), and polyglot persistence (PostgreSQL + Redis + Vector DBs).',
    mappings: [
      {
        legacyTopic: 'Waterfall Model & Rigorous Formal Specification Phase (6-month cycles)',
        modernEquivalent: 'Agile/Scrum, CI/CD Automated Pipelines, and Trunk-Based GitOps',
        industryRelevance: 'Critical - Standard engineering practice at every modern tech firm.',
        keyConceptsToMaster: ['GitHub Actions / GitLab CI', 'Automated Integration Testing', 'Feature Flags & Canary Deployments'],
        practicalProject: 'Configure a zero-downtime GitHub Actions deployment pipeline for a containerized full-stack service.',
        recommendedResources: [
          { title: 'Continuous Delivery (Humble & Farley)', type: 'Standard Book', url: 'https://martinfowler.com/books/continuousDelivery.html' },
          { title: 'Trunk Based Development Guide', type: 'Industry Practice', url: 'https://trunkbaseddevelopment.com/' }
        ]
      },
      {
        legacyTopic: 'CGI Scripts, PHP 5.2 Server Pages & Monolithic Template Rendering',
        modernEquivalent: 'Decoupled Next.js/React Client + REST/GraphQL APIs (Django, Node.js, Go)',
        industryRelevance: 'Essential - Powers modern responsive web and mobile user experiences.',
        keyConceptsToMaster: ['RESTful API contracts', 'State hydration & client caching', 'JWT / OAuth2 authentication'],
        practicalProject: 'Build an API-driven Academic Resource Hub with instant search and optimistic updates.',
        recommendedResources: [
          { title: 'Full Stack Open (University of Helsinki)', type: 'Free Comprehensive Course', url: 'https://fullstackopen.com/en/' }
        ]
      },
      {
        legacyTopic: 'Unindexed Flat Files & Basic Single-User B-Trees',
        modernEquivalent: 'Relational Database Optimization (PostgreSQL, Indexing, Vector Search for AI)',
        industryRelevance: 'High - Understanding EXPLAIN ANALYZE and vector embeddings is mandatory.',
        keyConceptsToMaster: ['B-Tree, GIN, and HNSW indexes', 'Connection pooling (PgBouncer)', 'Vector embeddings with pgvector'],
        practicalProject: 'Implement an AI-powered semantic search engine on top of a PostgreSQL database with pgvector.',
        recommendedResources: [
          { title: 'Use The Index, Luke! (SQL Performance Guide)', type: 'Interactive Guide', url: 'https://use-the-index-luke.com/' }
        ]
      }
    ],
    transitionRoadmap: [
      'Weeks 1-2: Version control with Git, automated testing (Jest / PyTest), and Dockerizing applications.',
      'Weeks 3-4: Build REST APIs with Django/Express, connect to PostgreSQL, and write proper schema migrations.',
      'Weeks 5-6: Develop responsive React interfaces, integrate Tailwind CSS, and implement secure token authentication.',
      'Weeks 7-8: Deploy to modern cloud container runtimes (Cloud Run, Fly.io, or AWS ECS) with CI/CD.'
    ]
  },
  {
    id: 'mod-2',
    courseCode: 'EE102',
    courseTitle: 'Microprocessor Architecture & Assembly Programming',
    department: 'Electrical & Computer Engineering',
    targetField: 'Embedded Systems, IoT & Modern Edge Computing',
    createdAt: '2026-08-16',
    modernizationOverview: 'Syllabus teaches 1970s Intel 8085 8-bit assembly and manual wire-wrapping. Modern industry requires ARM Cortex-M, RISC-V open architecture, and memory-safe systems programming in Embedded Rust.',
    mappings: [
      {
        legacyTopic: 'Intel 8085 8-bit Assembly & Accumulator-only architecture',
        modernEquivalent: 'ARM64 & RISC-V 32/64-bit Architecture with Embedded Rust',
        industryRelevance: 'High - ARM and RISC-V dominate modern smartphones, automotive, and IoT chips.',
        keyConceptsToMaster: ['RISC vs CISC pipelines', 'Rust \`no_std\` embedded programming', 'DMA and hardware interrupts'],
        practicalProject: 'Program an STM32 or ESP32-C3 (RISC-V) microcontroller using Rust to stream sensor telemetry over BLE/WiFi.',
        recommendedResources: [
          { title: 'The Embedded Rust Book', type: 'Official Guide', url: 'https://docs.rust-embedded.org/book/' }
        ]
      }
    ],
    transitionRoadmap: [
      'Weeks 1-2: Transition from 8085 to RISC-V instruction set architecture.',
      'Weeks 3-4: Learn memory safety and zero-cost abstractions in Embedded Rust.',
      'Weeks 5-6: Interface real-world I2C, SPI, and UART peripherals with RTOS or async runtimes.'
    ]
  }
];

export const AVAILABLE_COURSES = [
  { code: 'CS301', title: 'Design & Analysis of Algorithms', dept: 'Computer Science', count: 18 },
  { code: 'CS440', title: 'Distributed Systems & Cloud Computing', dept: 'Computer Science', count: 24 },
  { code: 'MATH220', title: 'Real Analysis & Pure Mathematics', dept: 'Mathematics', count: 15 },
  { code: 'SE350', title: 'Software Engineering & Web Architecture', dept: 'Software Engineering', count: 29 },
  { code: 'EE210', title: 'Signals, Systems & Digital Processing', dept: 'Electrical Engineering', count: 12 },
  { code: 'AI402', title: 'Machine Learning & Neural Architectures', dept: 'Artificial Intelligence', count: 31 },
];
