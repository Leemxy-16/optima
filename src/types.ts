export type NavigationTab = 
  | 'academic_hub'
  | 'academic_repository'
  | 'academic_reels'
  | 'university_network'
  | 'study_chat'
  | 'study_sync' 
  | 'curriculum_modernizer' 
  | 'ai_assistant' 
  | 'diagram_accessibility'
  | 'interactive_sandbox'
  | 'admin';

export type ResourceType = 
  | 'notes' 
  | 'exam_question' 
  | 'cheatsheet' 
  | 'lab_solution' 
  | 'summary'
  | 'video_lecture'
  | 'open_courseware';

export interface Author {
  id: string;
  /** Public unique Optima ID, e.g. OPT-7K4QX2. Snapshot at post time. */
  optimaId?: string;
  role?: UserRole;
  name: string;
  avatar: string;
  university: string;
  major: string;
  year: string;
  reputationPoints: number;
  verifiedBadgesCount: number;
  primarySkills: string[];
}

export type UserRole = 'student' | 'admin' | 'super_admin';
export type AccountStatus = 'active' | 'suspended';

export interface UserProfile {
  uid: string;
  /** Platform role. Defaults to 'student'. Only a super_admin (or the
   *  Firestore console bootstrap) may grant admin/super_admin. */
  role?: UserRole;
  /** Unique public ID (OPT-XXXXXX), claimed once via the optimaIds
   *  registry; cannot be changed or taken by another user. */
  optimaId?: string;
  accountStatus?: AccountStatus;
  email: string | null;
  phoneNumber?: string | null;
  isPhoneVerified?: boolean;
  name: string;
  avatar: string;
  university: string;
  collegeOrFaculty?: string;
  department: string;
  major: string;
  academicYear: string;
  bio: string;
  reputationPoints: number;
  reputationTier?: 'Bronze Scholar' | 'Silver Scholar' | 'Gold Contributor' | 'Emerald Fellow' | 'Diamond Mentor';
  authenticityStatus?: 'unverified' | 'pending' | 'verified' | 'rejected';
  matricNumber?: string;
  studentIdDocumentUrl?: string;
  studentIdDocumentName?: string;
  authenticityVerificationDate?: string;
  authenticityAiConfidenceScore?: number;
  verifiedContributionsCount: number;
  solvedDoubtsCount: number;
  studyStreakDays: number;
  primarySkills: string[];
  interestedTopics: string[];
  contactEmail?: string;
  githubOrPortfolio?: string;
  isOnline?: boolean;
  createdAt: string;
  updatedAt?: string;
  lastActiveAt?: string;
}

export interface VerificationResult {
  qualityScore: number;
  clarityScore: number;
  rigorScore: number;
  verificationBadge: string;
  isSpam: boolean;
  summary: string;
  strengths: string[];
  suggestions: string[];
  verifiedAt?: string;
}

export interface DiagramData {
  imageUrl: string;
  altText: string;
  detailedDescription?: string;
  detectedEntities?: string[];
  asciiStructure?: string;
  wcagContrastCompliance?: string;
}

export interface Comment {
  id: string;
  author: Author;
  content: string;
  timestamp: string;
  upvotes: number;
}

export interface AcademicResource {
  id: string;
  title: string;
  courseCode: string;
  courseTitle: string;
  university: string;
  department: string;
  resourceType: ResourceType;
  academicYear: string;
  semester: string;
  author: Author;
  summary: string;
  content: string;
  tags: string[];
  diagrams?: DiagramData[];
  verification: VerificationResult;
  upvotes: number;
  views: number;
  downloads: number;
  comments: Comment[];
  createdAt: string;
  isBookmarked?: boolean;
  hasUpvoted?: boolean;
  difficultyLevel: 'Introductory' | 'Intermediate' | 'Advanced' | 'Rigorous Proof';
  modernIndustryLink?: {
    topic: string;
    modernEquivalent: string;
  };
  videoUrl?: string;
  /** Uploaded material (Firebase Storage) for phone-posted resources. */
  authorId?: string;
  mediaKind?: 'document' | 'video' | 'image' | 'text';
  fileUrl?: string;
  fileName?: string;
  fileSize?: number;
  fileMimeType?: string;
  storagePath?: string;
  createdAtMs?: number;
  /** Set when the author (or an admin) edits the post after posting. */
  editedAtMs?: number;
  editedById?: string;
  videoDuration?: string;
  videoPlatform?: 'youtube' | 'vimeo' | 'mit_ocw' | 'harvard_online' | 'direct';
  videoTimestamps?: { time: string; seconds: number; title: string; summary?: string }[];
  isInstitutionalOER?: boolean;
  institutionalSource?: {
    name: string;
    badge: string;
    instructor?: string;
    officialUrl?: string;
    license?: string;
  };
}

export interface PeerProfile {
  id: string;
  name: string;
  avatar: string;
  university: string;
  department: string;
  year: string;
  bio: string;
  technicalSkills: {
    name: string;
    level: 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert';
    category: 'Frontend' | 'Backend' | 'Database' | 'DevOps' | 'AI/ML' | 'Theory/Math' | 'Hardware/Embedded';
  }[];
  coursesEnrolled: string[];
  seeking: 'Study Group' | 'Capstone Partner' | 'Exam Prep Buddy' | 'Hackathon Team';
  timeCommitment: string;
  timezone: string;
  synergyScore?: number;
  synergyRationale?: string;
  suggestedCollaborationTopics?: string[];
  recommendedTeamRoleSplit?: {
    userA: string;
    userB: string;
  };
}

export interface ModernizationMapping {
  legacyTopic: string;
  modernEquivalent: string;
  industryRelevance: string;
  keyConceptsToMaster: string[];
  practicalProject: string;
  recommendedResources: {
    title: string;
    type: string;
    url: string;
  }[];
}

export interface ModernizationPlan {
  id: string;
  courseCode: string;
  courseTitle: string;
  department: string;
  modernizationOverview: string;
  mappings: ModernizationMapping[];
  transitionRoadmap: string[];
  targetField: string;
  createdAt: string;
}

export interface AIAssistantMessage {
  id: string;
  sender: 'user' | 'assistant';
  timestamp: string;
  content: string;
  structuredBreakdown?: {
    mentalModel: string;
    stepByStepBreakdown: {
      stepTitle: string;
      explanation: string;
      formulaOrSnippet?: string;
    }[];
    practicalApplication: string;
    codeExample?: string;
    commonExamTraps?: string[];
    selfTestQuiz?: {
      question: string;
      hint: string;
      solution: string;
    }[];
  };
}

export interface AccessibilitySettings {
  highContrast: boolean;
  dataSaverMode: boolean; // Low-bandwidth text-first mode
  fontSize: 'normal' | 'large' | 'extra-large';
  reduceMotion?: boolean;
  reducedMotion?: boolean;
  screenReaderOptimized?: boolean;
}

// Opitam Chat & University Network Types
export interface ChatMessage {
  id: string;
  chatId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  senderUniversity: string;
  senderReputation: number;
  content: string;
  timestamp: string;
  topicTag?: string;
  codeSnippet?: string;
  formulaLatex?: string;
  reactions?: Record<string, number>;
  clarityHelpScore?: number;
}

export interface ChatChannel {
  id: string;
  name: string;
  description: string;
  type: 'group' | 'direct' | 'university_room';
  universityScope?: 'my_university' | 'global_inter_university' | string;
  topicCategory: 'Algorithms & Data Structures' | 'Systems & Operating Systems' | 'AI, ML & Data Science' | 'Mathematics & Proofs' | 'Physics & Engineering' | 'Exam Prep & Problem Clarifications' | 'General Academics';
  participantsCount: number;
  participantIds?: string[];
  directPeer?: {
    id: string;
    name: string;
    avatar: string;
    university: string;
    major: string;
    points: number;
  };
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount?: number;
}

export interface UniversityHubInfo {
  id: string;
  name: string;
  shortCode: string;
  country: string;
  city?: string;
  studentCount: number;
  verifiedNotesCount: number;
  topCourses: string[];
  activeDiscussionsCount: number;
  colors?: {
    primary: string;
    badgeBg: string;
    badgeText: string;
  };
}

/** A follow relationship. Document id is `${followerId}_${followingId}`.
 *  Counts are computed from this collection, never stored on the profile,
 *  so nobody can forge their own follower count. */
export interface Follow {
  followerId: string;
  followingId: string;
  createdAtMs: number;
}

/** A comment under a student post: resources/{resourceId}/comments/{id}.
 *  Counts are computed from this subcollection, never stored. */
export interface PostComment {
  id: string;
  resourceId: string;
  authorId: string;
  authorName: string;
  authorOptimaId: string;
  authorRole: UserRole;
  content: string;
  createdAtMs: number;
  editedAtMs?: number;
}
