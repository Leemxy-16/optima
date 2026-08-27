/**
 * Curated catalogue of free, openly-licensed educational video courses.
 *
 * The point of this file is that EduReels and the video feed should never be
 * empty just because nobody has uploaded anything yet. Every entry is a real
 * YouTube video from an institution or channel that publishes its teaching for
 * free — MIT OpenCourseWare, Harvard CS50, freeCodeCamp, 3Blue1Brown, Khan
 * Academy, Crash Course, Stanford Engineering.
 *
 * Every `videoId` below was checked against YouTube's public oEmbed endpoint
 * (https://www.youtube.com/oembed?url=…) and returned 200 with the channel and
 * title recorded in `channel` / `title`. If you add an entry, verify it the
 * same way rather than trusting a remembered id — a wrong id renders as a
 * broken player, and roughly half the ids people recall from memory are wrong.
 *
 *   curl -s -o /dev/null -w "%{http_code}" \
 *     "https://www.youtube.com/oembed?url=https%3A//www.youtube.com/watch%3Fv%3DVIDEO_ID&format=json"
 *
 * Records are deliberately compact: src/lib/youtubeService.ts expands them into
 * full AcademicResource objects. Adding a course should cost ten lines, not a
 * hundred, or the catalogue stops growing.
 */

import { AcademicResource } from '../types';

export type CourseProvider =
  | 'mit_ocw'
  | 'cs50'
  | 'stanford'
  | 'freecodecamp'
  | '3blue1brown'
  | 'khan_academy'
  | 'crash_course'
  | 'independent';

export interface ProviderInfo {
  /** Display name used as the resource's "university". */
  name: string;
  /** Short badge text shown on the card. */
  badge: string;
  license: string;
  homepage: string;
  avatar: string;
  /** Standing of the source, used for the synthetic verification badge. */
  tier: 'institutional' | 'community';
}

export const PROVIDERS: Record<CourseProvider, ProviderInfo> = {
  mit_ocw: {
    name: 'MIT OpenCourseWare',
    badge: 'Official MIT OCW OER',
    license: 'CC BY-NC-SA 4.0',
    homepage: 'https://ocw.mit.edu/',
    avatar: 'https://images.unsplash.com/photo-1541829070764-84a7d30dd3f3?w=150&auto=format&fit=crop&q=80',
    tier: 'institutional',
  },
  cs50: {
    name: "Harvard CS50 (David J. Malan)",
    badge: 'Harvard Open Learning',
    license: 'CC BY-NC-SA 4.0',
    homepage: 'https://cs50.harvard.edu/x/',
    avatar: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=150&auto=format&fit=crop&q=80',
    tier: 'institutional',
  },
  stanford: {
    name: 'Stanford University School of Engineering',
    badge: 'Stanford Online OER',
    license: 'Stanford Online — free to view',
    homepage: 'https://online.stanford.edu/',
    avatar: 'https://images.unsplash.com/photo-1562774053-701939374585?w=150&auto=format&fit=crop&q=80',
    tier: 'institutional',
  },
  freecodecamp: {
    name: 'freeCodeCamp.org',
    badge: 'Open Curriculum',
    license: 'CC BY-SA / free to view',
    homepage: 'https://www.freecodecamp.org/',
    avatar: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=150&auto=format&fit=crop&q=80',
    tier: 'community',
  },
  '3blue1brown': {
    name: '3Blue1Brown (Grant Sanderson)',
    badge: 'Visual Mathematics',
    license: 'Free to view',
    homepage: 'https://www.3blue1brown.com/',
    avatar: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=150&auto=format&fit=crop&q=80',
    tier: 'community',
  },
  khan_academy: {
    name: 'Khan Academy',
    badge: 'Non-profit Open Learning',
    license: 'CC BY-NC-SA 3.0',
    homepage: 'https://www.khanacademy.org/',
    avatar: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=150&auto=format&fit=crop&q=80',
    tier: 'community',
  },
  crash_course: {
    name: 'Crash Course (Complexly)',
    badge: 'Open Educational Series',
    license: 'Free to view',
    homepage: 'https://thecrashcourse.com/',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
    tier: 'community',
  },
  independent: {
    name: 'Independent Open Lecture',
    badge: 'Open Lecture',
    license: 'Free to view',
    homepage: 'https://www.youtube.com/',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    tier: 'community',
  },
};

export interface CuratedCourse {
  /** Verified 11-character YouTube video id. */
  videoId: string;
  /** Title as published on YouTube, so the card never misrepresents the video. */
  title: string;
  /** YouTube channel name, straight from oEmbed. */
  channel: string;
  provider: CourseProvider;
  courseCode: string;
  courseTitle: string;
  /** Matched against a student's department to personalise the feed. */
  department: string;
  difficulty: AcademicResource['difficultyLevel'];
  /** Approximate runtime, for the card. */
  duration: string;
  summary: string;
  tags: string[];
  instructor?: string;
  officialUrl?: string;
  /** Jump points. Seconds must match the label — they drive real seeks. */
  chapters?: { time: string; seconds: number; title: string }[];
}

export const CURATED_COURSES: CuratedCourse[] = [
  /* ------------------------------ Mathematics ------------------------------ */
  {
    videoId: 'ZK3O402wf1c',
    title: 'Lec 1 | MIT 18.06 Linear Algebra — The Geometry of Linear Equations',
    channel: 'MIT OpenCourseWare',
    provider: 'mit_ocw',
    courseCode: 'MIT-18.06',
    courseTitle: 'Linear Algebra',
    department: 'Mathematics',
    difficulty: 'Intermediate',
    duration: '39:49',
    instructor: 'Prof. Gilbert Strang',
    officialUrl: 'https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/',
    summary:
      'Strang opens the course with the row picture, the column picture and the matrix picture of a linear system — the mental model the whole of 18.06 is built on.',
    tags: ['Linear Algebra', 'MIT OCW', 'Gilbert Strang', 'Matrices', 'Vector Spaces'],
    chapters: [
      { time: '00:00', seconds: 0, title: 'Course overview and the fundamental problem Ax = b' },
      { time: '04:20', seconds: 260, title: 'The row picture: intersecting lines' },
      { time: '11:00', seconds: 660, title: 'The column picture: linear combinations' },
      { time: '25:30', seconds: 1530, title: 'Matrix form and when solving fails' },
    ],
  },
  {
    videoId: '7K1sB05pE0A',
    title: 'Lec 1 | MIT 18.01 Single Variable Calculus — Derivatives and Rates of Change',
    channel: 'MIT OpenCourseWare',
    provider: 'mit_ocw',
    courseCode: 'MIT-18.01',
    courseTitle: 'Single Variable Calculus',
    department: 'Mathematics',
    difficulty: 'Introductory',
    duration: '51:34',
    instructor: 'Prof. David Jerison',
    officialUrl: 'https://ocw.mit.edu/courses/18-01-single-variable-calculus-fall-2006/',
    summary:
      'Derivatives built from the geometric definition of a tangent line, then turned into the limit of a difference quotient. The cleanest first lecture in calculus available for free.',
    tags: ['Calculus', 'Derivatives', 'Limits', 'MIT OCW', 'Tangent Lines'],
  },
  {
    videoId: 'fNk_zzaMoSs',
    title: 'Vectors | Chapter 1, Essence of Linear Algebra',
    channel: '3Blue1Brown',
    provider: '3blue1brown',
    courseCode: 'ELA-01',
    courseTitle: 'Essence of Linear Algebra',
    department: 'Mathematics',
    difficulty: 'Introductory',
    duration: '09:52',
    instructor: 'Grant Sanderson',
    officialUrl: 'https://www.3blue1brown.com/topics/linear-algebra',
    summary:
      'Three ways of seeing a vector — the physics arrow, the computer-science list, and the mathematician\'s abstraction — and why the third is the one that generalises.',
    tags: ['Linear Algebra', 'Vectors', 'Visual Intuition', '3Blue1Brown'],
  },
  {
    videoId: 'rHLEWRxRGiM',
    title: 'Three-dimensional Linear Transformations | Chapter 5, Essence of Linear Algebra',
    channel: '3Blue1Brown',
    provider: '3blue1brown',
    courseCode: 'ELA-05',
    courseTitle: 'Essence of Linear Algebra',
    department: 'Mathematics',
    difficulty: 'Intermediate',
    duration: '04:47',
    instructor: 'Grant Sanderson',
    summary:
      'Matrix multiplication in 3D as a composition of space transformations, which is what makes 3×3 matrices legible instead of arithmetic drudgery.',
    tags: ['Linear Algebra', 'Linear Transformations', '3D Geometry', '3Blue1Brown'],
  },
  {
    videoId: 'WUvTyaaNkzM',
    title: 'The Essence of Calculus',
    channel: '3Blue1Brown',
    provider: '3blue1brown',
    courseCode: 'EOC-01',
    courseTitle: 'Essence of Calculus',
    department: 'Mathematics',
    difficulty: 'Introductory',
    duration: '17:04',
    instructor: 'Grant Sanderson',
    summary:
      'Derives the area of a circle from scratch and lets the fundamental theorem of calculus fall out of it — the "why" that most first courses skip.',
    tags: ['Calculus', 'Integration', 'Fundamental Theorem', 'Visual Intuition'],
  },
  {
    videoId: 'riXcZT2ICjA',
    title: 'Introduction to Limits',
    channel: 'Khan Academy',
    provider: 'khan_academy',
    courseCode: 'KA-CALC-01',
    courseTitle: 'Differential Calculus',
    department: 'Mathematics',
    difficulty: 'Introductory',
    duration: '07:34',
    summary:
      'A short, patient walk through what a limit actually claims, including the case where the function is undefined at the point of interest.',
    tags: ['Limits', 'Calculus', 'Khan Academy', 'Exam Prep'],
  },
  {
    videoId: 'spUNpyF58BY',
    title: 'But What Is the Fourier Transform? A Visual Introduction',
    channel: '3Blue1Brown',
    provider: '3blue1brown',
    courseCode: 'FT-01',
    courseTitle: 'Signals & Transforms',
    department: 'Electrical & Electronic Engineering',
    difficulty: 'Advanced',
    duration: '20:57',
    instructor: 'Grant Sanderson',
    summary:
      'Builds the Fourier transform as a winding machine that detects frequencies — the intuition that makes the integral definition readable rather than arbitrary.',
    tags: ['Fourier Transform', 'Signals & Systems', 'Frequency Domain', 'DSP'],
  },
  {
    videoId: 'j9WZyLZCBzs',
    title: '1. Probability Models and Axioms',
    channel: 'MIT OpenCourseWare',
    provider: 'mit_ocw',
    courseCode: 'MIT-6.041',
    courseTitle: 'Probabilistic Systems Analysis',
    department: 'Mathematics',
    difficulty: 'Rigorous Proof',
    duration: '51:29',
    instructor: 'Prof. John Tsitsiklis',
    officialUrl: 'https://ocw.mit.edu/courses/6-041-probabilistic-systems-analysis-and-applied-probability-fall-2010/',
    summary:
      'The axiomatic foundation of probability — sample spaces, events, and the three axioms — done properly, before any distribution is named.',
    tags: ['Probability', 'Axioms', 'Sample Space', 'MIT OCW', 'Statistics'],
  },
  {
    videoId: 'zouPoc49xbk',
    title: 'Crash Course Statistics Preview',
    channel: 'CrashCourse',
    provider: 'crash_course',
    courseCode: 'CC-STAT-00',
    courseTitle: 'Crash Course Statistics',
    department: 'Statistics',
    difficulty: 'Introductory',
    duration: '02:15',
    summary:
      'Two-minute orientation to the Crash Course statistics series: what statistical reasoning is for, and why it is the most transferable skill in any degree.',
    tags: ['Statistics', 'Data Literacy', 'Crash Course'],
  },

  /* --------------------------- Computer Science --------------------------- */
  {
    videoId: 'nykOeWgQcHM',
    title: '1. What Is Computation?',
    channel: 'MIT OpenCourseWare',
    provider: 'mit_ocw',
    courseCode: 'MIT-6.0001',
    courseTitle: 'Introduction to Computer Science and Programming in Python',
    department: 'Computer Science',
    difficulty: 'Introductory',
    duration: '39:37',
    instructor: 'Dr. Ana Bell',
    officialUrl: 'https://ocw.mit.edu/courses/6-0001-introduction-to-computer-science-and-programming-in-python-fall-2016/',
    summary:
      'Declarative versus imperative knowledge, what makes a machine Turing-complete, and where Python fits. The right first lecture for anyone starting CS.',
    tags: ['Computer Science', 'Python', 'Computation', 'MIT OCW', 'Algorithms'],
  },
  {
    videoId: 'HtSuA80QTyo',
    title: 'Lecture 1: Algorithmic Thinking, Peak Finding',
    channel: 'MIT OpenCourseWare',
    provider: 'mit_ocw',
    courseCode: 'MIT-6.006',
    courseTitle: 'Introduction to Algorithms',
    department: 'Computer Science',
    difficulty: 'Intermediate',
    duration: '53:23',
    instructor: 'Prof. Erik Demaine / Prof. Srini Devadas',
    officialUrl: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/',
    summary:
      'Peak finding in one and two dimensions, used to teach the habit of proving an algorithm correct and then bounding its cost — divide and conquer done honestly.',
    tags: ['Algorithms', 'Divide and Conquer', 'Complexity', 'MIT OCW', 'Peak Finding'],
    chapters: [
      { time: '00:00', seconds: 0, title: 'What the course is about' },
      { time: '08:30', seconds: 510, title: '1D peak finding: brute force' },
      { time: '17:00', seconds: 1020, title: 'Divide and conquer and its recurrence' },
      { time: '30:00', seconds: 1800, title: '2D peak finding, and why the greedy climb fails' },
    ],
  },
  {
    videoId: 'OQ5jsbhAv_M',
    title: 'Lecture 19: Dynamic Programming I — Fibonacci, Shortest Paths',
    channel: 'MIT OpenCourseWare',
    provider: 'mit_ocw',
    courseCode: 'MIT-6.006',
    courseTitle: 'Introduction to Algorithms',
    department: 'Computer Science',
    difficulty: 'Advanced',
    duration: '51:47',
    instructor: 'Prof. Erik Demaine',
    officialUrl: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/',
    summary:
      'Dynamic programming introduced as "careful brute force": memoised recursion, then bottom-up tables, then shortest paths on a DAG.',
    tags: ['Dynamic Programming', 'Memoization', 'Shortest Paths', 'Algorithms', 'MIT OCW'],
  },
  {
    videoId: 'IDDmrzzB14M',
    title: 'CS50x — Lecture 0: Scratch',
    channel: 'CS50',
    provider: 'cs50',
    courseCode: 'CS50X-L0',
    courseTitle: "Harvard CS50: Introduction to Computer Science",
    department: 'Computer Science',
    difficulty: 'Introductory',
    duration: '1:53:14',
    instructor: 'Prof. David J. Malan',
    officialUrl: 'https://cs50.harvard.edu/x/',
    summary:
      'Binary, abstraction, algorithms and pseudocode taught before a single line of C — the lecture that has started more CS degrees than any other on the internet.',
    tags: ['CS50', 'Harvard', 'Binary', 'Algorithms', 'Scratch', 'Abstraction'],
  },
  {
    videoId: '8mAITcNt710',
    title: 'Harvard CS50 — Full Computer Science University Course',
    channel: 'freeCodeCamp.org',
    provider: 'freecodecamp',
    courseCode: 'CS50X-FULL',
    courseTitle: "Harvard CS50: Introduction to Computer Science",
    department: 'Computer Science',
    difficulty: 'Intermediate',
    duration: '23:47:36',
    instructor: 'Prof. David J. Malan',
    officialUrl: 'https://cs50.harvard.edu/x/',
    summary:
      'The entire CS50 course in one sitting: C, arrays, algorithms, memory, data structures, Python, SQL and web programming. Bookmark it and work through a chapter a week.',
    tags: ['CS50', 'C', 'Python', 'SQL', 'Data Structures', 'Memory', 'Full Course'],
  },
  {
    videoId: '8hly31xKli0',
    title: 'Algorithms and Data Structures Tutorial — Full Course for Beginners',
    channel: 'freeCodeCamp.org',
    provider: 'freecodecamp',
    courseCode: 'FCC-DSA',
    courseTitle: 'Data Structures & Algorithms',
    department: 'Computer Science',
    difficulty: 'Intermediate',
    duration: '5:22:09',
    officialUrl: 'https://www.freecodecamp.org/learn',
    summary:
      'Arrays, linked lists, stacks, queues, trees, hash tables and graph traversal, each implemented rather than only described. Good preparation for a DSA exam or an interview.',
    tags: ['Data Structures', 'Algorithms', 'Linked Lists', 'Trees', 'Hash Tables', 'Graphs'],
  },
  {
    videoId: 'rfscVS0vtbw',
    title: 'Learn Python — Full Course for Beginners',
    channel: 'freeCodeCamp.org',
    provider: 'freecodecamp',
    courseCode: 'FCC-PY-101',
    courseTitle: 'Python Programming',
    department: 'Computer Science',
    difficulty: 'Introductory',
    duration: '4:26:52',
    officialUrl: 'https://www.freecodecamp.org/learn/scientific-computing-with-python/',
    summary:
      'A complete first Python course: syntax, control flow, functions, collections, files, classes, and small projects to close each section.',
    tags: ['Python', 'Programming', 'Beginner', 'Functions', 'OOP'],
  },
  {
    videoId: 'PkZNo7MFNFg',
    title: 'Learn JavaScript — Full Course for Beginners',
    channel: 'freeCodeCamp.org',
    provider: 'freecodecamp',
    courseCode: 'FCC-JS-101',
    courseTitle: 'JavaScript Programming',
    department: 'Computer Science',
    difficulty: 'Introductory',
    duration: '3:26:43',
    officialUrl: 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/',
    summary:
      'JavaScript from variables to DOM manipulation, with the language quirks that trip students up handled explicitly rather than glossed over.',
    tags: ['JavaScript', 'Web Development', 'DOM', 'Beginner'],
  },
  {
    videoId: 'KJgsSFOSQv0',
    title: 'C Programming Tutorial for Beginners',
    channel: 'freeCodeCamp.org',
    provider: 'freecodecamp',
    courseCode: 'FCC-C-101',
    courseTitle: 'C Programming',
    department: 'Computer Science',
    difficulty: 'Introductory',
    duration: '3:46:13',
    summary:
      'The language most Nigerian CS and engineering departments still teach first: types, pointers, arrays, structs and manual memory management.',
    tags: ['C', 'Pointers', 'Memory Management', 'Systems Programming'],
  },
  {
    videoId: 'A74TOX803D0',
    title: 'Java Programming for Beginners — Full Course',
    channel: 'freeCodeCamp.org',
    provider: 'freecodecamp',
    courseCode: 'FCC-JAVA-101',
    courseTitle: 'Object Oriented Programming with Java',
    department: 'Computer Science',
    difficulty: 'Introductory',
    duration: '4:39:06',
    summary:
      'Java syntax through to classes, inheritance and interfaces — the standard OOP syllabus, with each concept compiled and run on screen.',
    tags: ['Java', 'OOP', 'Inheritance', 'Interfaces', 'JVM'],
  },
  {
    videoId: 'bMknfKXIFA8',
    title: "React Course — Beginner's Tutorial for React JavaScript Library",
    channel: 'freeCodeCamp.org',
    provider: 'freecodecamp',
    courseCode: 'FCC-REACT',
    courseTitle: 'Modern Frontend Engineering',
    department: 'Software Engineering',
    difficulty: 'Intermediate',
    duration: '11:55:27',
    summary:
      'Components, props, state, hooks and side effects, built up through projects. Directly relevant if you are taking a web engineering course or building a final-year project.',
    tags: ['React', 'Hooks', 'Frontend', 'JSX', 'State Management'],
  },
  {
    videoId: 'HXV3zeQKqGY',
    title: 'SQL Tutorial — Full Database Course for Beginners',
    channel: 'freeCodeCamp.org',
    provider: 'freecodecamp',
    courseCode: 'FCC-SQL',
    courseTitle: 'Database Management Systems',
    department: 'Computer Science',
    difficulty: 'Introductory',
    duration: '4:20:39',
    summary:
      'ER modelling, normalisation, then the SQL to implement it — joins, aggregation, nested queries and constraints. Maps closely onto a standard DBMS course.',
    tags: ['SQL', 'Databases', 'Normalization', 'ER Diagrams', 'Joins'],
  },
  {
    videoId: 'RGOj5yH7evk',
    title: 'Git and GitHub for Beginners — Crash Course',
    channel: 'freeCodeCamp.org',
    provider: 'freecodecamp',
    courseCode: 'FCC-GIT',
    courseTitle: 'Software Engineering Practice',
    department: 'Software Engineering',
    difficulty: 'Introductory',
    duration: '1:08:29',
    summary:
      'Version control from first commit to pull request. The single highest-leverage hour for a student about to start a group project.',
    tags: ['Git', 'GitHub', 'Version Control', 'Collaboration', 'Branching'],
  },
  {
    videoId: 'ZtqBQ68cfJc',
    title: 'The 50 Most Popular Linux & Terminal Commands — Full Course',
    channel: 'freeCodeCamp.org',
    provider: 'freecodecamp',
    courseCode: 'FCC-LINUX',
    courseTitle: 'Operating Systems Practical',
    department: 'Computer Science',
    difficulty: 'Introductory',
    duration: '5:15:53',
    summary:
      'The shell commands every systems lab assumes you already know — navigation, permissions, pipes, processes, package management.',
    tags: ['Linux', 'Shell', 'Terminal', 'Permissions', 'Operating Systems'],
  },
  {
    videoId: '26QPDBe-NB8',
    title: 'Operating Systems — Crash Course Computer Science #18',
    channel: 'CrashCourse',
    provider: 'crash_course',
    courseCode: 'CC-CS-18',
    courseTitle: 'Crash Course Computer Science',
    department: 'Computer Science',
    difficulty: 'Introductory',
    duration: '12:38',
    summary:
      'Batch processing, device drivers, multitasking, virtual memory and protected memory in twelve minutes — a fast revision pass before an OS exam.',
    tags: ['Operating Systems', 'Multitasking', 'Virtual Memory', 'Crash Course'],
  },
  {
    videoId: 'tpIctyqH29Q',
    title: 'Crash Course Computer Science Preview',
    channel: 'CrashCourse',
    provider: 'crash_course',
    courseCode: 'CC-CS-00',
    courseTitle: 'Crash Course Computer Science',
    department: 'Computer Science',
    difficulty: 'Introductory',
    duration: '03:15',
    summary:
      'Overview of the 40-episode Crash Course CS series, from relays and transistors up to machine learning and cybersecurity.',
    tags: ['Computer Science', 'Overview', 'Crash Course'],
  },
  {
    videoId: 'qiQR5rTSshw',
    title: 'Computer Networking Course — Network Engineering',
    channel: 'freeCodeCamp.org',
    provider: 'freecodecamp',
    courseCode: 'FCC-NET',
    courseTitle: 'Computer Networks',
    department: 'Computer Science',
    difficulty: 'Intermediate',
    duration: '9:04:48',
    summary:
      'The OSI and TCP/IP models, addressing and subnetting, routing, switching and network security — enough to carry a networks course and a CompTIA Network+ attempt.',
    tags: ['Computer Networks', 'TCP/IP', 'OSI Model', 'Subnetting', 'Routing'],
  },
  {
    videoId: 'cQP8WApzIQQ',
    title: 'Lecture 1: Introduction — MIT 6.824 Distributed Systems',
    channel: 'MIT 6.824: Distributed Systems',
    provider: 'mit_ocw',
    courseCode: 'MIT-6.824',
    courseTitle: 'Distributed Systems',
    department: 'Computer Science',
    difficulty: 'Rigorous Proof',
    duration: '1:19:31',
    instructor: 'Prof. Robert Morris',
    officialUrl: 'https://pdos.csail.mit.edu/6.824/',
    summary:
      'Why distributed systems are hard: partial failure, concurrency and performance. Sets up the fault-tolerance and consistency work the rest of 6.824 builds.',
    tags: ['Distributed Systems', 'Fault Tolerance', 'Consistency', 'MapReduce', 'MIT'],
  },
  {
    videoId: 'YbZ3zDzDnrw',
    title: 'The Raft Consensus Algorithm — Lecture',
    channel: 'Diego Ongaro',
    provider: 'independent',
    courseCode: 'RAFT-01',
    courseTitle: 'Consensus & Replication',
    department: 'Computer Science',
    difficulty: 'Advanced',
    duration: '1:00:26',
    instructor: 'Diego Ongaro',
    officialUrl: 'https://raft.github.io/',
    summary:
      'Raft explained by its author: leader election, log replication and safety, designed explicitly to be more understandable than Paxos.',
    tags: ['Raft', 'Consensus', 'Distributed Systems', 'Replication', 'Leader Election'],
  },

  /* ------------------------------ AI & Data ------------------------------- */
  {
    videoId: 'aircAruvnKk',
    title: 'But What Is a Neural Network? | Deep Learning Chapter 1',
    channel: '3Blue1Brown',
    provider: '3blue1brown',
    courseCode: 'DL-01',
    courseTitle: 'Neural Networks',
    department: 'Artificial Intelligence',
    difficulty: 'Intermediate',
    duration: '18:40',
    instructor: 'Grant Sanderson',
    officialUrl: 'https://www.3blue1brown.com/topics/neural-networks',
    summary:
      'A neural network built from scratch for digit recognition, with weights, biases and activation functions introduced where they are actually needed.',
    tags: ['Neural Networks', 'Deep Learning', 'Machine Learning', 'MNIST', 'Activation Functions'],
    chapters: [
      { time: '00:00', seconds: 0, title: 'What the network has to do' },
      { time: '03:30', seconds: 210, title: 'Neurons and layers' },
      { time: '08:40', seconds: 520, title: 'Weights, biases and the sigmoid' },
      { time: '13:00', seconds: 780, title: 'The whole thing as matrix multiplication' },
    ],
  },
  {
    videoId: 'vT1JzLTH4G4',
    title: 'Lecture 1 | Introduction to Convolutional Neural Networks for Visual Recognition',
    channel: 'Stanford University School of Engineering',
    provider: 'stanford',
    courseCode: 'CS231n-L1',
    courseTitle: 'Convolutional Neural Networks for Visual Recognition',
    department: 'Artificial Intelligence',
    difficulty: 'Advanced',
    duration: '58:11',
    instructor: 'Prof. Fei-Fei Li / Justin Johnson / Serena Yeung',
    officialUrl: 'http://cs231n.stanford.edu/',
    summary:
      'Stanford CS231n opens with the history of computer vision from Hubel and Wiesel to ImageNet, and frames image classification as the course\'s core problem.',
    tags: ['Computer Vision', 'CNN', 'Deep Learning', 'ImageNet', 'Stanford'],
  },
  {
    videoId: 'i_LwzRVP7bg',
    title: 'Machine Learning for Everybody — Full Course',
    channel: 'freeCodeCamp.org',
    provider: 'freecodecamp',
    courseCode: 'FCC-ML',
    courseTitle: 'Machine Learning Foundations',
    department: 'Artificial Intelligence',
    difficulty: 'Intermediate',
    duration: '3:53:53',
    summary:
      'Supervised and unsupervised learning worked end to end in Python: KNN, naive Bayes, regression, SVM and neural networks, each on a real dataset.',
    tags: ['Machine Learning', 'Supervised Learning', 'Classification', 'Regression', 'Python'],
  },
  {
    videoId: 'r-uOLxNrNk8',
    title: 'Data Analysis with Python — Full Course for Beginners',
    channel: 'freeCodeCamp.org',
    provider: 'freecodecamp',
    courseCode: 'FCC-DATA',
    courseTitle: 'Data Analysis & Visualisation',
    department: 'Data Science',
    difficulty: 'Introductory',
    duration: '4:22:13',
    summary:
      'NumPy, Pandas and Matplotlib for real analysis work — loading messy data, cleaning it, and producing figures you could defend in a project report.',
    tags: ['Data Analysis', 'NumPy', 'Pandas', 'Matplotlib', 'Python'],
  },

  /* ------------------------- Physics & Life Sciences ---------------------- */
  {
    videoId: 'wWnfJ0-xXRE',
    title: '8.01x Lecture 1 — Powers of Ten, Units, Dimensional Analysis',
    channel: 'Lectures by Walter Lewin',
    provider: 'mit_ocw',
    courseCode: 'MIT-8.01',
    courseTitle: 'Classical Mechanics',
    department: 'Physics',
    difficulty: 'Introductory',
    duration: '51:24',
    instructor: 'Prof. Walter Lewin',
    officialUrl: 'https://ocw.mit.edu/courses/8-01sc-classical-mechanics-fall-2016/',
    summary:
      'Lewin\'s celebrated opening lecture: scale, units, and dimensional analysis used to predict a falling time before measuring it — physics as a testable claim.',
    tags: ['Physics', 'Classical Mechanics', 'Dimensional Analysis', 'Units', 'MIT'],
  },
  {
    videoId: 'QnQe0xW_JY4',
    title: 'Carbon... SO SIMPLE: Crash Course Biology #1',
    channel: 'CrashCourse',
    provider: 'crash_course',
    courseCode: 'CC-BIO-01',
    courseTitle: 'Crash Course Biology',
    department: 'Biological Sciences',
    difficulty: 'Introductory',
    duration: '12:33',
    summary:
      'Why carbon\'s bonding behaviour underpins every biological molecule — the organic chemistry a first-year biology course assumes.',
    tags: ['Biology', 'Organic Chemistry', 'Carbon', 'Macromolecules', 'Crash Course'],
  },
];

/** Distinct departments present in the catalogue, for filter chips. */
export const CURATED_DEPARTMENTS: string[] = Array.from(
  new Set(CURATED_COURSES.map((course) => course.department))
).sort();
