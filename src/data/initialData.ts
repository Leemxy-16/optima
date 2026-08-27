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
    videoUrl: 'https://www.youtube.com/embed/YbZ3zDzDnrw',
    videoDuration: '1:18:40',
    videoPlatform: 'youtube',
    videoTimestamps: [
      { time: '00:00', seconds: 0, title: 'Consensus Problem & Split Brain Pitfalls', summary: 'Why 2-phase commit blocks on node failure.' },
      { time: '18:40', seconds: 1120, title: 'Raft Leader Election & Term Invariant', summary: 'Randomized timers for heartbeat timeouts.' },
      { time: '41:10', seconds: 2470, title: 'Log Replication & Majority Quorums', summary: 'Appending entries across replica majority.' },
      { time: '1:02:00', seconds: 3720, title: 'Safety Proofs & Election Restrictions', summary: 'Log completeness invariant for leader election.' }
    ],
    isInstitutionalOER: true,
    institutionalSource: {
      name: 'MIT 6.824 Distributed Systems',
      badge: 'Official MIT EECS OER',
      instructor: 'Prof. Robert Morris',
      officialUrl: 'https://pdos.csail.mit.edu/6.824/',
      license: 'CC BY-NC-SA 4.0'
    },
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
  },
  {
    id: 'res-mit-1806',
    title: 'MIT OCW 18.06: Linear Algebra, Eigenvalues, SVD & PCA Dimensionality Reduction',
    courseCode: 'MIT-18.06',
    courseTitle: 'Linear Algebra & Matrix Methods',
    university: 'MIT OpenCourseWare (Prof. Gilbert Strang)',
    department: 'Mathematics',
    resourceType: 'video_lecture',
    academicYear: 'Undergraduate / Global OER',
    semester: 'OpenCourseWare Archive',
    difficultyLevel: 'Intermediate',
    isInstitutionalOER: true,
    institutionalSource: {
      name: 'MIT OpenCourseWare',
      badge: 'Official MIT OCW OER',
      instructor: 'Prof. Gilbert Strang',
      officialUrl: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/',
      license: 'CC BY-NC-SA 4.0'
    },
    videoUrl: 'https://www.youtube.com/embed/7UJ4CFRGd-U',
    videoDuration: '48:30',
    videoPlatform: 'youtube',
    videoTimestamps: [
      { time: '00:00', seconds: 0, title: 'Geometry of Linear Equations & Row/Column Pictures', summary: 'Visualizing $A x = b$ as combinations of column vectors.' },
      { time: '12:45', seconds: 765, title: 'Matrix Elimination & Pivots ($A = LU$)', summary: 'Gaussian elimination transformed into lower and upper triangular matrix factors.' },
      { time: '26:10', seconds: 1570, title: 'The Four Fundamental Subspaces', summary: 'Column space $C(A)$, Nullspace $N(A)$, Row space $C(A^T)$, and Left Nullspace $N(A^T)$.' },
      { time: '38:20', seconds: 2300, title: 'Eigenvalues $\\det(A - \\lambda I) = 0$ & SVD', summary: 'Diagonalization $A = S \\Lambda S^{-1}$ and Singular Value Decomposition $A = U \\Sigma V^T$.' }
    ],
    author: {
      id: 'usr-mit-ocw',
      name: 'MIT OpenCourseWare Hub',
      avatar: 'https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?w=150&auto=format&fit=crop&q=80',
      university: 'Massachusetts Institute of Technology',
      major: 'Department of Mathematics',
      year: 'OER Faculty Archive',
      reputationPoints: 9850,
      verifiedBadgesCount: 50,
      primarySkills: ['Linear Algebra', 'Singular Value Decomposition', 'Matrix Calculus', 'PCA'],
    },
    summary: 'The world-famous MIT 18.06 linear algebra masterclass with Gilbert Strang. Covers column pictures, nullspaces, orthogonal projections, eigenvalues, and SVD decomposition for modern machine learning embeddings.',
    content: `## MIT OCW 18.06: Linear Algebra & The Four Fundamental Subspaces

### 1. The Column Picture of Matrix Multiplication
Rather than viewing $A x = b$ as dot products of rows, think of it as a **linear combination of the column vectors** of $A$:

$$A x = x_1 \\mathbf{a}_1 + x_2 \\mathbf{a}_2 + \\dots + x_n \\mathbf{a}_n = \\mathbf{b}$$

This makes it immediately obvious whether a solution exists: $A x = b$ has a solution if and only if $\\mathbf{b}$ lies in the **Column Space** $C(A)$.

### 2. The Fundamental Theorem of Linear Algebra (Part 1)
For any $m \\times n$ matrix $A$ with rank $r$:
1. $\\dim(C(A)) = r$ (Column Space in $\\mathbb{R}^m$)
2. $\\dim(N(A)) = n - r$ (Nullspace in $\\mathbb{R}^n$)
3. $\\dim(C(A^T)) = r$ (Row Space in $\\mathbb{R}^n$)
4. $\\dim(N(A^T)) = m - r$ (Left Nullspace in $\\mathbb{R}^m$)

**Orthogonality Invariant**:
$$N(A) = (C(A^T))^\\perp \\quad \\text{and} \\quad N(A^T) = (C(A))^\\perp$$

### 3. Singular Value Decomposition (SVD)
Every $m \\times n$ matrix $A$ factors into orthogonal singular vectors and scaling singular values:

$$A = U \\Sigma V^T = \\sum_{i=1}^r \\sigma_i \\mathbf{u}_i \\mathbf{v}_i^T$$

Where:
- $U$ contains orthonormal eigenvectors of $A A^T$.
- $V$ contains orthonormal eigenvectors of $A^T A$.
- $\\Sigma$ contains non-negative singular values $\\sigma_1 \\ge \\sigma_2 \\ge \\dots \\ge \\sigma_r > 0$.

### Modern AI & Industry Connection
SVD is the exact mathematical foundation behind **Principal Component Analysis (PCA)**, **Low-Rank Adaptation (LoRA)** for fine-tuning Large Language Models, and **Latent Semantic Analysis** in vector search!`,
    tags: ['MIT OCW', 'Linear Algebra', 'Gilbert Strang', 'SVD', 'Eigenvalues', 'PCA', 'Machine Learning Foundations'],
    diagrams: [
      {
        imageUrl: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=800&auto=format&fit=crop&q=80',
        altText: 'The Four Fundamental Subspaces diagram showing Row Space C(A^T) and Nullspace N(A) orthogonal in R^n mapping under matrix A to Column Space C(A) and Left Nullspace N(A^T) in R^m.',
        detailedDescription: 'Geometric schema of the Four Fundamental Subspaces. In R^n, the Row space of dimension r and Nullspace of dimension n-r form orthogonal complements. Multiplying by matrix A projects any vector x into the Column space of dimension r in R^m, while the Left Nullspace of dimension m-r forms the orthogonal complement.',
        detectedEntities: ['Row Space', 'Nullspace', 'Column Space', 'Left Nullspace', 'Orthogonal Complement'],
        asciiStructure: `[ R^n Input Space ]                     [ R^m Output Space ]\n+--------------------+                  +--------------------+\n| Row Space C(A^T)   | ----( A x )----> | Column Space C(A)  |\n| Dim = r            |                  | Dim = r            |\n+--------------------+                  +--------------------+\n| Nullspace N(A)     | ----( A x=0 )--> | Left Null N(A^T)   |\n| Dim = n - r        |                  | Dim = m - r        |\n+--------------------+                  +--------------------+`,
        wcagContrastCompliance: 'WCAG 2.2 AAA Compliant high-contrast geometric matrix schema.'
      }
    ],
    verification: {
      qualityScore: 100,
      clarityScore: 99,
      rigorScore: 100,
      verificationBadge: 'MIT OCW Verified Gold',
      isSpam: false,
      summary: 'Gold-standard open educational resource authored by MIT Department of Mathematics. Unmatched clarity on the geometry of linear spaces and SVD derivations.',
      strengths: [
        'World standard geometric intuition for matrix subspaces.',
        'Direct mathematical derivations with LaTeX and LoRA connection.',
        'High-definition video lectures with chapter markers.'
      ],
      suggestions: [
        'Check out MIT OCW 18.065 Matrix Methods for Data Analysis for deeper ML applications.'
      ],
      verifiedAt: '2026-08-20'
    },
    upvotes: 890,
    views: 6420,
    downloads: 1450,
    createdAt: '2026-08-20T08:00:00Z',
    isBookmarked: true,
    hasUpvoted: true,
    modernIndustryLink: {
      topic: 'Classical Matrix Inversion & Cramer\'s Rule',
      modernEquivalent: 'Singular Value Decomposition (SVD), LoRA LLM Weight Factorization & PCA'
    },
    comments: [
      {
        id: 'c-mit-1',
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
        content: 'Gilbert Strang\'s explanation of the 4 fundamental subspaces is timeless. Having this right inside the study platform alongside Raft and DP simulations is amazing!',
        timestamp: '1 day ago',
        upvotes: 62
      }
    ]
  },
  {
    id: 'res-harv-cs50',
    title: 'Harvard CS50: Memory Management, Pointers, Stack vs Heap & Valgrind Debugging',
    courseCode: 'HARV-CS50',
    courseTitle: 'Introduction to Computer Science (CS50x)',
    university: 'Harvard University / Harvard Online (Prof. David J. Malan)',
    department: 'Computer Science',
    resourceType: 'video_lecture',
    academicYear: 'Open Courseware / Worldwide',
    semester: 'Annual Open Curriculum',
    difficultyLevel: 'Introductory',
    isInstitutionalOER: true,
    institutionalSource: {
      name: 'Harvard University (CS50)',
      badge: 'Official Harvard OpenCourseWare',
      instructor: 'Prof. David J. Malan',
      officialUrl: 'https://cs50.harvard.edu/x/',
      license: 'CC BY-NC-SA 4.0 (Harvard Open Learning)'
    },
    videoUrl: 'https://www.youtube.com/watch?v=NKTfNv2T0FE',
    videoDuration: '2:41:24',
    videoPlatform: 'youtube',
    videoTimestamps: [
      { time: '00:00', seconds: 0, title: 'Introduction to Hexadecimal & Memory Addresses', summary: 'How byte addresses are structured in modern RAM.' },
      { time: '18:30', seconds: 1110, title: 'Pointers & Dereferencing (*p and &n)', summary: 'Declaring pointer variables, dereference operators, and memory safety.' },
      { time: '42:15', seconds: 2535, title: 'Dynamic Memory Allocation (malloc, free)', summary: 'Requesting heap memory and preventing memory leaks with Valgrind.' },
      { time: '1:12:00', seconds: 4320, title: 'Buffer Overflows & Stack Smashing', summary: 'Understanding security vulnerabilities in legacy unmanaged code.' }
    ],
    author: {
      id: 'usr-harvard-cs50',
      name: 'Harvard CS50 Team',
      avatar: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=150&auto=format&fit=crop&q=80',
      university: 'Harvard University',
      major: 'Division of Continuing Education',
      year: 'Open Faculty Archive',
      reputationPoints: 12400,
      verifiedBadgesCount: 65,
      primarySkills: ['C', 'Memory Safety', 'Pointers', 'Data Structures', 'Python', 'SQL'],
    },
    summary: 'The iconic Harvard CS50 lecture on memory, pointers, malloc, segmentation faults, and Valgrind memory leak inspection delivered by Prof. David J. Malan.',
    content: `## Harvard CS50: Memory, Pointers, and Dynamic Allocation

### 1. Hexadecimal & Memory Addresses
In computer memory, every byte has a unique physical address. We write addresses in hexadecimal ($0\\text{x}0$ through $0\\text{xF}$) because 1 hex digit represents exactly 4 bits (a nibble), and 2 hex digits represent 1 byte ($8$ bits, $0\\text{x}00$ to $0\\text{xFF}$).

\`\`\`c
int n = 50;
int *p = &n; // p stores the memory address of n
printf("%p\\n", p);  // e.g. 0x7ffd5e0a1234
printf("%i\\n", *p); // dereference: prints 50
\`\`\`

### 2. Memory Layout in a Process
When a program executes in virtual memory:
\`\`\`
+-----------------------+ High Memory Addresses (0xFFFFFFFFFFFFFFFF)
| Environment & Args    |
+-----------------------+
| Stack (Local Vars)    |  v (grows downward)
|                       |
|        [ Free Space ] |
|                       |
| Heap (malloc / free)  |  ^ (grows upward)
+-----------------------+
| BSS (Uninitialized)   |
+-----------------------+
| Data (Initialized)    |
+-----------------------+
| Text (Machine Code)   | Low Memory Addresses (0x0000000000000000)
+-----------------------+
\`\`\`

### 3. Dynamic Allocation Invariants & Leak Checking
- **malloc(size)** allocates contiguous memory on the Heap.
- **free(ptr)** releases it back to the OS allocator.
- Failing to call \`free\` causes a **Memory Leak**.
- Using memory after \`free\` causes a **Use-After-Free (UAF)** security exploit.

Inspect with Valgrind:
\`\`\`bash
valgrind --leak-check=full ./my_program
\`\`\`

### Modern Industry Connection
In modern systems, understanding raw memory layout is essential when writing high-performance code in **Rust** (which automates memory cleanup via the Borrow Checker without a garbage collector) or building zero-copy network buffers.`,
    tags: ['Harvard CS50', 'David Malan', 'C Programming', 'Pointers', 'Memory Management', 'Valgrind', 'Stack vs Heap'],
    diagrams: [
      {
        imageUrl: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80',
        altText: 'Process Virtual Memory Layout diagram showing Stack growing downward towards Heap growing upward, with Data and Text segment at the bottom.',
        detailedDescription: 'Architectural diagram of process address space. High addresses contain command-line arguments and environment variables. The Call Stack grows downward with each function frame. The Heap grows upward with each dynamic malloc call. The Data segment holds static variables, and Text holds compiled binary instructions.',
        detectedEntities: ['Stack Segment', 'Heap Segment', 'Data Segment', 'Text Segment', 'Pointers', 'Virtual Memory'],
        asciiStructure: `[ HIGH MEMORY ]\n| Arguments & Env |\n| Stack (Frames)  | v (grows down)\n|      ...        |\n| Heap (malloc)   | ^ (grows up)\n| Data & BSS      |\n| Text (Code)     |\n[ LOW MEMORY  ]`,
        wcagContrastCompliance: 'WCAG 2.2 AAA Compliant process memory schema.'
      }
    ],
    verification: {
      qualityScore: 100,
      clarityScore: 100,
      rigorScore: 98,
      verificationBadge: 'Harvard Open Verified',
      isSpam: false,
      summary: 'Pristine educational resource with world-renowned pedagogical clarity. Teaches low-level pointer arithmetic with clear ASCII memory visualizers.',
      strengths: ['Unrivaled visual analogies for pointers', 'Covers Valgrind automated memory profiling'],
      suggestions: ['Add comparison with Rust RAII ownership model'],
      verifiedAt: '2026-08-20'
    },
    upvotes: 1120,
    views: 8930,
    downloads: 2310,
    createdAt: '2026-08-20T10:00:00Z',
    isBookmarked: true,
    hasUpvoted: true,
    modernIndustryLink: {
      topic: 'Manual Pointer Arithmetic & Segmentation Faults',
      modernEquivalent: 'Rust Memory Safety, RAII Smart Pointers, and Zero-Copy WebAssembly Runtimes'
    },
    comments: []
  },
  {
    id: 'res-mit-6006',
    title: 'MIT OCW 6.006: Advanced Dynamic Programming, Bellman-Ford & Dijkstra Shortest Path Proofs',
    courseCode: 'MIT-6.006',
    courseTitle: 'Introduction to Algorithms',
    university: 'MIT OpenCourseWare (Prof. Erik Demaine & Srini Devadas)',
    department: 'Electrical Engineering & Computer Science',
    resourceType: 'open_courseware',
    academicYear: 'Undergraduate / Global OER',
    semester: 'OpenCourseWare Archive',
    difficultyLevel: 'Advanced',
    isInstitutionalOER: true,
    institutionalSource: {
      name: 'MIT OpenCourseWare',
      badge: 'Official MIT OCW OER',
      instructor: 'Prof. Erik Demaine',
      officialUrl: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/',
      license: 'CC BY-NC-SA 4.0'
    },
    videoUrl: 'https://www.youtube.com/embed/OQ5jsbhAv_M',
    videoDuration: '52:40',
    videoPlatform: 'youtube',
    videoTimestamps: [
      { time: '00:00', seconds: 0, title: 'Single-Source Shortest Paths & Edge Relaxation', summary: 'The triangle inequality $d[v] \\le d[u] + w(u, v)$ and relaxation step.' },
      { time: '14:20', seconds: 860, title: 'Dijkstra Algorithm with Min-Heap Priority Queues', summary: '$\\mathcal{O}((V + E) \\log V)$ non-negative weight shortest path derivation.' },
      { time: '29:50', seconds: 1790, title: 'Bellman-Ford & Negative Weight Cycles', summary: '$\\mathcal{O}(V \\cdot E)$ dynamic programming relaxation across $|V|-1$ passes.' },
      { time: '44:10', seconds: 2650, title: 'DAG Shortest Path with Topological Sort', summary: 'Linear time $\\mathcal{O}(V + E)$ shortest paths on Directed Acyclic Graphs.' }
    ],
    author: {
      id: 'usr-mit-eecs',
      name: 'MIT EECS Algorithms Group',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      university: 'MIT EECS',
      major: 'Computer Science',
      year: 'Faculty Courseware',
      reputationPoints: 8900,
      verifiedBadgesCount: 42,
      primarySkills: ['Graph Theory', 'Dynamic Programming', 'Complexity Proofs', 'Data Structures'],
    },
    summary: 'The landmark MIT 6.006 lecture on graph shortest paths, the 5-step Dynamic Programming framework (Subproblems, Guess, Recurrence, Topo-order, Original problem), and edge relaxation proofs.',
    content: `## MIT 6.006: Shortest Paths and Dynamic Programming

### 1. The 5-Step MIT Dynamic Programming Framework (SRTBOT)
1. **Subproblems**: Define the set of subproblems $\\text{DP}(i)$ and count them.
2. **Relate**: Formulate the recurrence relation $\\text{DP}(i) = \\min / \\max (\\dots)$.
3. **Topo-order**: Ensure subproblem dependencies form a Directed Acyclic Graph (DAG) to avoid infinite loops.
4. **Base Cases**: Identify trivial starting answers.
5. **Original Problem**: Solve the overarching query using the computed table.
6. **Time Analysis**: $(\\# \\text{ subproblems}) \\times (\\text{time per subproblem})$.

### 2. Edge Relaxation Invariant
\`\`\`python
def relax(u, v, w):
    if dist[v] > dist[u] + w:
        dist[v] = dist[u] + w
        parent[v] = u
\`\`\`

**Upper Bound Property**: For all vertices $v$, $dist[v] \\ge \\delta(s, v)$ throughout execution, and once $dist[v] = \\delta(s, v)$, it never increases.

### 3. Comparison of Shortest Path Algorithms
| Algorithm | Graph Constraints | Time Complexity | Strategy |
| :--- | :--- | :--- | :--- |
| **BFS** | Unweighted ($w = 1$) | $\\mathcal{O}(V + E)$ | Queue / FIFO |
| **DAG Shortest Path** | Acyclic (no cycles) | $\\mathcal{O}(V + E)$ | Topological Sort |
| **Dijkstra** | Non-negative weights ($w \\ge 0$) | $\\mathcal{O}((V + E) \\log V)$ | Greedy Min-Heap |
| **Bellman-Ford** | Any weights (detects neg cycles) | $\\mathcal{O}(V \\cdot E)$ | Dynamic Programming |
| **Floyd-Warshall** | All-Pairs Shortest Paths | $\\mathcal{O}(V^3)$ | 3D Matrix DP |`,
    tags: ['MIT OCW', '6.006', 'Algorithms', 'Erik Demaine', 'Dynamic Programming', 'Dijkstra', 'Bellman-Ford'],
    verification: {
      qualityScore: 99,
      clarityScore: 98,
      rigorScore: 100,
      verificationBadge: 'MIT OCW Verified Gold',
      isSpam: false,
      summary: 'The quintessential algorithm courseware. Masterful SRTBOT framework for dissecting any competitive programming or academic exam DP problem.',
      strengths: ['SRTBOT 5-step framework', 'Rigorous proofs of edge relaxation invariants'],
      suggestions: ['Pair with interactive Bellman-Ford step-through sandbox in our Simulation Lab'],
      verifiedAt: '2026-08-20'
    },
    upvotes: 780,
    views: 5210,
    downloads: 1230,
    createdAt: '2026-08-20T12:00:00Z',
    isBookmarked: false,
    hasUpvoted: true,
    modernIndustryLink: {
      topic: 'Basic Graph Matrix Traversals',
      modernEquivalent: 'Global BGP Routing Engines, Google Maps / OpenStreetMap Routing & Financial Arbitrage Loops'
    },
    comments: []
  },
  {
    id: 'res-harv-math21',
    title: 'Harvard Math 21a: Multivariable Calculus, Vector Fields, Stokes\' Theorem & Gradient Descent',
    courseCode: 'HARV-MATH21',
    courseTitle: 'Multivariable Calculus & Vector Analysis',
    university: 'Harvard University / Harvard Mathematics (Prof. Oliver Knill)',
    department: 'Mathematics',
    resourceType: 'open_courseware',
    academicYear: 'Undergraduate / Global OER',
    semester: 'Open Curriculum',
    difficultyLevel: 'Rigorous Proof',
    isInstitutionalOER: true,
    institutionalSource: {
      name: 'Harvard University Department of Mathematics',
      badge: 'Official Harvard Mathematics OER',
      instructor: 'Prof. Oliver Knill',
      officialUrl: 'https://people.math.harvard.edu/~knill/',
      license: 'CC BY-NC-SA 4.0'
    },
    videoUrl: 'https://www.youtube.com/watch?v=xdnKmzu9t6g',
    videoDuration: '21:11',
    videoPlatform: 'youtube',
    videoTimestamps: [
      { time: '00:00', seconds: 0, title: 'Gradient Vectors $\\nabla f$ & Directional Derivatives', summary: 'Why gradient points in the direction of maximum ascent.' },
      { time: '15:20', seconds: 920, title: 'Lagrange Multipliers for Constrained Optimization', summary: '$\\nabla f = \\lambda \\nabla g$ tangent level curve alignment.' },
      { time: '31:00', seconds: 1860, title: 'Green\'s Theorem & 2D Flux / Circulation', summary: '$\\oint_C (P dx + Q dy) = \\iint_D (\\frac{\\partial Q}{\\partial x} - \\frac{\\partial P}{\\partial y}) dA$.' },
      { time: '40:10', seconds: 2410, title: 'Stokes\' Theorem & Divergence Theorem in 3D', summary: 'Unifying fundamental theorems of calculus in higher dimensions.' }
    ],
    author: {
      id: 'usr-harvard-math',
      name: 'Harvard Math Department',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
      university: 'Harvard University',
      major: 'Department of Mathematics',
      year: 'Faculty Archive',
      reputationPoints: 7600,
      verifiedBadgesCount: 38,
      primarySkills: ['Multivariable Calculus', 'Stokes Theorem', 'Vector Fields', 'Differential Forms'],
    },
    summary: 'Comprehensive Harvard Math 21a curriculum notes and video lectures on partial derivatives, Lagrange multipliers, vector calculus, curl, divergence, and Stokes theorem.',
    content: `## Harvard Math 21a: Multivariable Calculus & Optimization

### 1. The Gradient Vector $\\nabla f$
For a scalar field $f(x, y, z): \\mathbb{R}^3 \\to \\mathbb{R}$, the gradient vector is:
$$\\nabla f = \\left\\langle \\frac{\\partial f}{\\partial x}, \\frac{\\partial f}{\\partial y}, \\frac{\\partial f}{\\partial z} \\right\\rangle$$

**Key Theorems**:
1. **Direction of Steepest Ascent**: The directional derivative $D_{\\mathbf{u}} f = \\nabla f \\cdot \\mathbf{u} = |\\nabla f| \\cos \\theta$ is maximized when $\\mathbf{u}$ is aligned with $\\nabla f$ ($\\|\\mathbf{u}\\| = 1$).
2. **Orthogonality to Level Sets**: At any point $\\mathbf{x}_0$, the gradient $\\nabla f(\\mathbf{x}_0)$ is strictly perpendicular to the tangent plane of the level surface $f(x, y, z) = k$.

### 2. Stokes' Theorem (The Master Formula)
Let $S$ be an oriented piecewise-smooth surface bounded by a simple, closed curve $C = \\partial S$:

$$\\oint_{\\partial S} \\mathbf{F} \\cdot d\\mathbf{r} = \\iint_S (\\nabla \\times \\mathbf{F}) \\cdot d\\mathbf{S}$$

The total macroscopic circulation along the boundary curve equals the flux of microscopic curl spinning across the enclosed surface.

### Modern AI & Neural Network Application
Gradient vectors $\\nabla_\\theta \\mathcal{L}(\\theta)$ form the foundational backbone of **Stochastic Gradient Descent (SGD)**, **Adam optimizer**, and backpropagation across deep neural network loss surfaces!`,
    tags: ['Harvard Math', 'Calculus', 'Stokes Theorem', 'Gradient Descent', 'Lagrange Multipliers', 'Vector Analysis'],
    verification: {
      qualityScore: 99,
      clarityScore: 97,
      rigorScore: 100,
      verificationBadge: 'Harvard Open Verified',
      isSpam: false,
      summary: 'Superb mathematical rigor paired with clear geometric diagrams and direct bridges to modern AI optimization.',
      strengths: ['Precise proof sketches for Green and Stokes theorems', 'Loss function gradient intuition'],
      suggestions: ['Include Hessian matrix second-order optimization guide'],
      verifiedAt: '2026-08-20'
    },
    upvotes: 640,
    views: 4120,
    downloads: 980,
    createdAt: '2026-08-20T14:30:00Z',
    isBookmarked: false,
    hasUpvoted: false,
    modernIndustryLink: {
      topic: 'Classical 3D Surface Integrals',
      modernEquivalent: 'Loss Surface Optimization in Deep Learning & Physics Engines'
    },
    comments: []
  },
  {
    id: 'res-stan-cs229',
    title: 'Stanford CS230: Deep Learning — Why It Took Off, The Modern AI Toolchain & Project Strategy',
    courseCode: 'STAN-CS230',
    courseTitle: 'Deep Learning',
    university: 'Stanford University (Prof. Andrew Ng)',
    department: 'Computer Science & AI',
    resourceType: 'video_lecture',
    academicYear: 'Graduate / Global Courseware',
    semester: 'Autumn Open Lecture Archive',
    difficultyLevel: 'Advanced',
    isInstitutionalOER: true,
    institutionalSource: {
      name: 'Stanford University / Stanford Online',
      badge: 'Official Stanford Open OER',
      instructor: 'Prof. Andrew Ng',
      officialUrl: 'https://cs230.stanford.edu/',
      license: 'CC BY-NC-SA 4.0'
    },
    videoUrl: 'https://www.youtube.com/watch?v=PySo_6S4ZAg',
    videoDuration: '1:07:52',
    videoPlatform: 'youtube',
    videoTimestamps: [
      { time: '00:00', seconds: 0, title: 'Introduction & what CS230 covers', summary: 'How the deep learning course is framed and who it is for.' },
      { time: '03:30', seconds: 210, title: 'Why deep learning is taking off', summary: 'Scale of data and compute as the driver, not new mathematics.' },
      { time: '08:55', seconds: 535, title: 'The tools of modern AI', summary: 'The practical stack an ML engineer actually works in.' },
      { time: '23:56', seconds: 1436, title: 'Machine learning vs deep learning vs AI', summary: 'Where the boundaries sit, and why the distinction matters when choosing a method.' },
      { time: '43:48', seconds: 2628, title: 'The most meaningful successes so far', summary: 'Case studies of deep learning delivering real outcomes.' }
    ],
    author: {
      id: 'usr-stanford-ai',
      name: 'Stanford AI Lab',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      university: 'Stanford University',
      major: 'Department of Computer Science',
      year: 'Faculty Archive',
      reputationPoints: 11500,
      verifiedBadgesCount: 58,
      primarySkills: ['Machine Learning', 'Convex Optimization', 'Backpropagation', 'Linear Algebra'],
    },
    summary: 'The classic Stanford CS229 machine learning course with Andrew Ng. Derives linear and logistic regression, maximum likelihood estimation, kernel SVMs, and neural network backpropagation from first principles.',
    content: `## Stanford CS229: Machine Learning & Mathematical Derivations

### 1. Linear Regression & The Normal Equations
Given design matrix $X \\in \\mathbb{R}^{m \\times n}$ and target vector $y \\in \\mathbb{R}^m$, the cost function is:

$$J(\\theta) = \\frac{1}{2} (X\\theta - y)^T (X\\theta - y)$$

Taking the matrix derivative $\\nabla_\\theta J(\\theta) = X^T X \\theta - X^T y = 0$ yields the exact closed-form analytical solution:

$$\\theta^* = (X^T X)^{-1} X^T y$$

### 2. Logistic Regression via Maximum Likelihood Estimation (MLE)
For binary classification with hypothesis $h_\\theta(x) = g(\\theta^T x) = \\frac{1}{1 + e^{-\\theta^T x}}$:

$$L(\\theta) = \\prod_{i=1}^m (h_\\theta(x^{(i)}))^{y^{(i)}} (1 - h_\\theta(x^{(i)}))^{1 - y^{(i)}}$$

Taking the negative log-likelihood gives the **Binary Cross-Entropy Loss**:

$$\\ell(\\theta) = - \\sum_{i=1}^m \\left[ y^{(i)} \\log h_\\theta(x^{(i)}) + (1 - y^{(i)}) \\log (1 - h_\\theta(x^{(i)})) \\right]$$

### 3. Gradient Update Rule
Remarkably, taking the gradient $\\nabla_\\theta \\ell(\\theta)$ yields the identical visual update form as linear regression:

$$\\theta_j := \\theta_j - \\alpha \\sum_{i=1}^m \\left( h_\\theta(x^{(i)}) - y^{(i)} \\right) x_j^{(i)}$$`,
    tags: ['Stanford CS229', 'Andrew Ng', 'Machine Learning', 'Logistic Regression', 'Gradient Descent', 'Convex Optimization'],
    verification: {
      qualityScore: 100,
      clarityScore: 99,
      rigorScore: 100,
      verificationBadge: 'Stanford Open Verified',
      isSpam: false,
      summary: 'The gold standard worldwide for machine learning foundations. Rigorous mathematical derivations with full probabilistic proofs.',
      strengths: ['First-principles derivation of Normal Equations and MLE', 'Clear matrix calculus step-throughs'],
      suggestions: ['Pair with modern Transformer attention matrix mechanics'],
      verifiedAt: '2026-08-20'
    },
    upvotes: 950,
    views: 7340,
    downloads: 1890,
    createdAt: '2026-08-20T16:00:00Z',
    isBookmarked: true,
    hasUpvoted: true,
    modernIndustryLink: {
      topic: 'Simple Black-box Scikit-Learn Scripts',
      modernEquivalent: 'Custom PyTorch Loss Functions, LLM Training Loops & Convex Optimization'
    },
    comments: []
  },
  {
    id: 'res-mit-801',
    title: 'MIT OCW 8.01: Conservation of Energy, Pendulum Physics & Newton\'s Gravitational Law',
    courseCode: 'MIT-8.01',
    courseTitle: 'Physics I: Classical Mechanics',
    university: 'MIT OpenCourseWare (Prof. Walter Lewin)',
    department: 'Physics',
    resourceType: 'video_lecture',
    academicYear: 'Undergraduate / Global OER',
    semester: 'OpenCourseWare Archive',
    difficultyLevel: 'Introductory',
    isInstitutionalOER: true,
    institutionalSource: {
      name: 'MIT Department of Physics',
      badge: 'Official MIT Physics OER',
      instructor: 'Prof. Walter Lewin',
      officialUrl: 'https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/',
      license: 'CC BY-NC-SA 4.0'
    },
    videoUrl: 'https://www.youtube.com/embed/wWnfJ0-xXRE',
    videoDuration: '49:15',
    videoPlatform: 'youtube',
    videoTimestamps: [
      { time: '00:00', seconds: 0, title: 'Work, Kinetic Energy & Gravitational Potential', summary: '$W = \\int \\vec{F} \\cdot d\\vec{r} = \\Delta K$.' },
      { time: '16:30', seconds: 990, title: 'Conservative Forces & Energy Conservation', summary: '$E_{total} = K + U = \\text{constant}$ invariant.' },
      { time: '32:15', seconds: 1935, title: 'The Famous Wrecking Ball Pendulum Demonstration', summary: 'Trusting physics with zero initial velocity release.' },
      { time: '42:00', seconds: 2520, title: 'Non-Conservative Friction & Thermal Losses', summary: 'Dissipative damping in physical oscillators.' }
    ],
    author: {
      id: 'usr-mit-physics',
      name: 'MIT Physics Department',
      avatar: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=150&auto=format&fit=crop&q=80',
      university: 'Massachusetts Institute of Technology',
      major: 'Department of Physics',
      year: 'Faculty Archive',
      reputationPoints: 10400,
      verifiedBadgesCount: 52,
      primarySkills: ['Classical Mechanics', 'Work & Energy', 'Gravitation', 'Harmonic Oscillators'],
    },
    summary: 'The iconic MIT physics lecture on the conservation of mechanical energy with Walter Lewin\'s world-famous pendulum experiment.',
    content: `## MIT 8.01: Conservation of Mechanical Energy

### 1. Work-Kinetic Energy Theorem
Work done by the net force equals change in kinetic energy:
$$W_{net} = \\int_{\\mathbf{r}_1}^{\\mathbf{r}_2} \\mathbf{F}_{net} \\cdot d\\mathbf{r} = \\frac{1}{2} m v_2^2 - \\frac{1}{2} m v_1^2 = \\Delta K$$

### 2. Conservative Forces & Potential Energy
For gravitational and spring forces where $\\nabla \\times \\mathbf{F} = 0$:
$$U(\\mathbf{r}) = - \\int_{\\mathbf{r}_0}^\\mathbf{r} \\mathbf{F} \\cdot d\\mathbf{r}$$
$$E = K + U = \\frac{1}{2} m v^2 + m g h = \\text{constant}$$

### 3. The Pendulum Demonstration
When released from rest at height $h_0$ with velocity $v_0 = 0$:
$$m g h_0 = \\frac{1}{2} m v(t)^2 + m g h(t)$$
The pendulum will never reach a height $h > h_0$. Prof. Lewin puts his chin on the line to prove the conservation of energy invariant!`,
    tags: ['MIT OCW', 'Physics', 'Walter Lewin', 'Energy Conservation', 'Classical Mechanics', 'Newtonian Physics'],
    verification: {
      qualityScore: 100,
      clarityScore: 100,
      rigorScore: 99,
      verificationBadge: 'MIT OCW Verified Gold',
      isSpam: false,
      summary: 'Timeless pedagogical demonstration of energy conservation and physical intuition.',
      strengths: ['Unrivaled experimental demonstration', 'Flawless mathematical formulation'],
      suggestions: ['Add Lagrangian mechanics formulation note for advanced students'],
      verifiedAt: '2026-08-20'
    },
    upvotes: 1420,
    views: 11200,
    downloads: 3100,
    createdAt: '2026-08-20T17:00:00Z',
    isBookmarked: true,
    hasUpvoted: true,
    modernIndustryLink: {
      topic: 'Simple Free-Fall Equations',
      modernEquivalent: 'Physics Engines in Game Development (Unreal/Unity PhysX) & Aerospace Trajectory Optimization'
    },
    comments: []
  },
  {
    id: 'res-harv-cs50-scratch',
    title: 'Harvard CS50x Lecture 0: Computational Thinking, Binary Representation & Algorithmic Problem Solving',
    courseCode: 'HARV-CS50-0',
    courseTitle: 'Introduction to Computer Science',
    university: 'Harvard University / Harvard Online (Prof. David J. Malan)',
    department: 'Computer Science',
    resourceType: 'video_lecture',
    academicYear: 'Open Courseware / Global',
    semester: 'Annual Open Curriculum',
    difficultyLevel: 'Introductory',
    isInstitutionalOER: true,
    institutionalSource: {
      name: 'Harvard University (CS50)',
      badge: 'Official Harvard OpenCourseWare',
      instructor: 'Prof. David J. Malan',
      officialUrl: 'https://cs50.harvard.edu/x/2026/weeks/0/',
      license: 'CC BY-NC-SA 4.0'
    },
    videoUrl: 'https://www.youtube.com/watch?v=IDDmrzzB14M',
    videoDuration: '2:09:29',
    videoPlatform: 'youtube',
    videoTimestamps: [
      { time: '00:00', seconds: 0, title: 'What is Computer Science? Inputs, Outputs & Black Box', summary: 'Defining algorithms as step-by-step instructions for solving problems.' },
      { time: '14:20', seconds: 860, title: 'Binary Representation (Bits, Bytes & ASCII/Unicode)', summary: 'How transistors represent numbers, letters, emojis, and colors.' },
      { time: '38:40', seconds: 2320, title: 'Searching Algorithms & Logarithmic Complexity $\\mathcal{O}(\\log n)$', summary: 'Tearing the phone book in half to find a name.' },
      { time: '1:05:00', seconds: 3900, title: 'Building Interactive Loops & Threads in Scratch', summary: 'Variables, conditionals, loops, and visual event-driven programming.' }
    ],
    author: {
      id: 'usr-harvard-cs50',
      name: 'Harvard CS50 Team',
      avatar: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=150&auto=format&fit=crop&q=80',
      university: 'Harvard University',
      major: 'Division of Continuing Education',
      year: 'Open Faculty Archive',
      reputationPoints: 12400,
      verifiedBadgesCount: 65,
      primarySkills: ['C', 'Memory Safety', 'Pointers', 'Data Structures', 'Python', 'SQL'],
    },
    summary: 'The electric opening lecture of Harvard CS50 with David J. Malan. Covers binary representation, ASCII encoding, divide-and-conquer binary search, and algorithmic thinking.',
    content: `## Harvard CS50: Lecture 0 Computational Thinking

### 1. The Representation of Information
Computers operate on electrical voltages mapped to binary digits ($0$ or $1$):
- **Base 10 (Decimal)**: $123 = 1 \\cdot 10^2 + 2 \\cdot 10^1 + 3 \\cdot 10^0$
- **Base 2 (Binary)**: $0111_2 = 0 \\cdot 8 + 1 \\cdot 4 + 1 \\cdot 2 + 1 \\cdot 1 = 7_{10}$

### 2. Binary Search & Time Complexity
To find an item in an alphabetized list of size $n$:
- **Linear Search**: Checks $1, 2, \\dots, n$. Worst-case time $\\mathcal{O}(n)$.
- **Binary Search**: Splits list in half each step. Worst-case time $\\mathcal{O}(\\log_2 n)$.

For $4,000,000,000$ items ($4$ billion), linear search takes $4$ billion steps; binary search takes only **32 steps**!`,
    tags: ['Harvard CS50', 'David Malan', 'Computational Thinking', 'Binary Search', 'Scratch', 'Algorithms 101'],
    verification: {
      qualityScore: 100,
      clarityScore: 100,
      rigorScore: 98,
      verificationBadge: 'Harvard Open Verified',
      isSpam: false,
      summary: 'Electrifying introduction to computer science. The phone book tearing demonstration makes O(log n) unforgettable.',
      strengths: ['Unbeatable pedagogical pacing', 'Engaging visual props and live audience participation'],
      suggestions: ['Proceed to Harvard CS50 Week 1 for C memory and compilation'],
      verifiedAt: '2026-08-20'
    },
    upvotes: 1850,
    views: 14500,
    downloads: 4200,
    createdAt: '2026-08-20T18:30:00Z',
    isBookmarked: true,
    hasUpvoted: true,
    modernIndustryLink: {
      topic: 'Basic Math & Counting',
      modernEquivalent: 'Distributed B-Trees, Database Indexing & Scalable System Architecture'
    },
    comments: []
  },
  {
    id: 'res-mit-60001',
    title: 'MIT OCW 6.0001: Introduction to Computer Science and Python Programming',
    courseCode: 'MIT-6.0001',
    courseTitle: 'Introduction to Computer Science and Programming in Python',
    university: 'MIT OpenCourseWare (Prof. John Guttag & Dr. Ana Bell)',
    department: 'Electrical Engineering & Computer Science',
    resourceType: 'video_lecture',
    academicYear: 'Undergraduate / Global OER',
    semester: 'OpenCourseWare Archive',
    difficultyLevel: 'Introductory',
    isInstitutionalOER: true,
    institutionalSource: {
      name: 'MIT OpenCourseWare',
      badge: 'Official MIT OCW OER',
      instructor: 'Prof. John Guttag & Dr. Ana Bell',
      officialUrl: 'https://ocw.mit.edu/courses/6-0001-introduction-to-computer-science-and-programming-in-python-fall-2016/',
      license: 'CC BY-NC-SA 4.0'
    },
    videoUrl: 'https://www.youtube.com/embed/nykOeWgQcHM',
    videoDuration: '50:20',
    videoPlatform: 'youtube',
    videoTimestamps: [
      { time: '00:00', seconds: 0, title: 'What is Computation & Knowledge (Declarative vs Imperative)', summary: 'Difference between what is true vs recipe for computing it.' },
      { time: '12:15', seconds: 735, title: 'Python Objects, Types & Memory Bindings', summary: 'Integers, floats, booleans, and variable pointer binding.' },
      { time: '28:30', seconds: 1710, title: 'Control Flow: Branching (if/elif/else) & Truthiness', summary: 'Conditional execution paths and short-circuit evaluation.' },
      { time: '41:00', seconds: 2460, title: 'Iteration: While & For Loops with Loop Invariants', summary: 'Termination conditions and decrementing functions.' }
    ],
    author: {
      id: 'usr-mit-eecs',
      name: 'MIT EECS Department',
      avatar: 'https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?w=150&auto=format&fit=crop&q=80',
      university: 'Massachusetts Institute of Technology',
      major: 'Electrical Engineering & Computer Science',
      year: 'Faculty Archive',
      reputationPoints: 9400,
      verifiedBadgesCount: 48,
      primarySkills: ['Python', 'Computation', 'Algorithms', 'Scientific Computing'],
    },
    summary: 'The flagship MIT introduction to computation, object-oriented concepts, and Python programming with John Guttag and Ana Bell.',
    content: `## MIT 6.0001: Introduction to Computation and Python

### 1. Declarative vs Imperative Knowledge
- **Declarative Knowledge**: Statements of fact ($y = \\sqrt{x}$ such that $y \\times y = x$ and $y \\ge 0$). Doesn't tell you *how* to find $y$.
- **Imperative Knowledge**: A recipe or sequence of mechanical steps for deduction (e.g. Newton-Raphson approximation $g_{new} = \\frac{g + x/g}{2}$).

### 2. Python Variable Binding Invariant
In Python, variables do not "contain" values in memory like in C; they are **pointers/bindings** pointing to immutable or mutable objects on the heap.

\`\`\`python
a = [1, 2, 3]
b = a  # b points to the exact same list object in memory!
b.append(4)
print(a)  # Outputs [1, 2, 3, 4]
\`\`\`

### 3. Loop Termination Proof
Every \`while\` loop must have a **decrementing function** that maps the state to non-negative integers that strictly decreases on every iteration. When it reaches 0, the loop terminates.`,
    tags: ['MIT OCW', 'Python', 'John Guttag', 'Ana Bell', 'Intro to CS', 'Loop Invariants'],
    verification: {
      qualityScore: 99,
      clarityScore: 99,
      rigorScore: 98,
      verificationBadge: 'MIT OCW Verified Gold',
      isSpam: false,
      summary: 'Essential foundation for any programmer. Teaches algorithmic rigor and pythonic mental models from lecture one.',
      strengths: ['Clear distinction between declarative and imperative computation', 'Memory binding visual models'],
      suggestions: ['Proceed to 6.0002 for data structures and simulation algorithms'],
      verifiedAt: '2026-08-20'
    },
    upvotes: 1180,
    views: 8640,
    downloads: 2450,
    createdAt: '2026-08-20T19:00:00Z',
    isBookmarked: true,
    hasUpvoted: false,
    modernIndustryLink: {
      topic: 'Manual Procedural Scripts',
      modernEquivalent: 'Python Data Science Ecosystem (NumPy, PyTorch, Pandas, FastAPI)'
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
  { code: 'MIT-6.006', title: 'Introduction to Algorithms (MIT OCW)', dept: 'Computer Science', count: 42 },
  { code: 'HARV-CS50', title: 'Intro to Computer Science (Harvard CS50x)', dept: 'Computer Science', count: 48 },
  { code: 'MIT-18.06', title: 'Linear Algebra & Matrix Methods (MIT OCW)', dept: 'Mathematics', count: 35 },
  { code: 'HARV-MATH21', title: 'Multivariable Calculus & Analysis (Harvard)', dept: 'Mathematics', count: 26 },
  { code: 'CSC301', title: 'Object Oriented Analysis & Algorithms (UNILAG/UI)', dept: 'Computer Science', count: 38 },
  { code: 'MAT201', title: 'Real Analysis & Calculus II (Nigerian Curricula)', dept: 'Mathematics', count: 29 },
  { code: 'CPE305', title: 'Digital Logic & Microprocessors (OAU/FUTA)', dept: 'Computer Engineering', count: 22 },
  { code: 'CS440', title: 'Distributed Systems & Cloud Computing', dept: 'Computer Science', count: 24 },
  { code: 'SE350', title: 'Software Engineering & Web Architecture', dept: 'Software Engineering', count: 29 },
  { code: 'EE210', title: 'Signals, Systems & Circuit Theory', dept: 'Electrical Engineering', count: 19 },
  { code: 'AI402', title: 'Machine Learning & Neural Architectures', dept: 'Artificial Intelligence', count: 31 },
];
