export type NavigationTab = 'academic_hub' | 'study_sync' | 'curriculum_modernizer' | 'ai_assistant' | 'diagram_accessibility';

export type ResourceType = 'notes' | 'exam_question' | 'cheatsheet' | 'lab_solution' | 'summary';

export interface Author {
  id: string;
  name: string;
  avatar: string;
  university: string;
  major: string;
  year: string;
  reputationPoints: number;
  verifiedBadgesCount: number;
  primarySkills: string[];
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
