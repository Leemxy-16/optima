/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { lazy, Suspense, useEffect, useState } from 'react';
import { 
  AcademicResource, 
  AccessibilitySettings, 
  ResourceType, 
  NavigationTab 
} from './types';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { LowBandwidthBanner } from './components/LowBandwidthBanner';
import { Feed } from './components/AcademicHub/Feed';
import { SocialFeed } from './components/AcademicHub/SocialFeed';
import { ResourceModal } from './components/AcademicHub/ResourceModal';
import { UploadResourceModal } from './components/AcademicHub/UploadResourceModal';
import { EditProfileModal } from './components/Profile/EditProfileModal';
import { UserProfileDrawer } from './components/Profile/UserProfileDrawer';
import { AuthModal } from './components/Auth/AuthModal';
import { OnboardingFlow, ONBOARDING_STORAGE_KEY } from './components/Onboarding/OnboardingFlow';
import { useAuth } from './lib/AuthContext';
import { getCuratedVideoResourcesFor } from './lib/youtubeService';

const AcademicReelsFeed = lazy(async () => ({
  default: (await import('./components/Reels/AcademicReelsFeed')).AcademicReelsFeed,
}));
const StudySyncMatcher = lazy(async () => ({
  default: (await import('./components/StudySync/StudySyncMatcher')).StudySyncMatcher,
}));
const CurriculumModernizerView = lazy(async () => ({
  default: (await import('./components/CurriculumModernizer/CurriculumModernizerView')).CurriculumModernizerView,
}));
const AIAssistantView = lazy(async () => ({
  default: (await import('./components/AIAssistant/AIAssistantView')).AIAssistantView,
}));
const DiagramAccessibilityInspector = lazy(async () => ({
  default: (await import('./components/AccessibilityStudio/DiagramAccessibilityInspector')).DiagramAccessibilityInspector,
}));
const SimulationPlayground = lazy(async () => ({
  default: (await import('./components/InteractiveSandbox/SimulationPlayground')).SimulationPlayground,
}));
const UniversityNetwork = lazy(async () => ({
  default: (await import('./components/UniversityNetwork/UniversityNetwork')).UniversityNetwork,
}));
const AdminDashboard = lazy(async () => ({
  default: (await import('./components/Admin/AdminDashboard')).AdminDashboard,
}));
const StudyChatHub = lazy(async () => ({
  default: (await import('./components/Chat/StudyChatHub')).StudyChatHub,
}));

export default function App() {
  const { 
    profile, 
    addReputationPoints, 
    isEditProfileOpen, 
    setIsEditProfileOpen,
    isAuthModalOpen,
    setIsAuthModalOpen,
    isAdmin
  } = useAuth();

  // Navigation & View State
  const [activeTab, setActiveTab] = useState<NavigationTab>('academic_hub');

  // First-run onboarding. Shown once per device, then recorded in localStorage
  // so returning students land straight on the feed.
  const [showOnboarding, setShowOnboarding] = useState<boolean>(() => {
    try {
      return localStorage.getItem(ONBOARDING_STORAGE_KEY) !== 'true';
    } catch {
      return false;
    }
  });

  // Accessibility State
  // Low-data first: data saver defaults ON when the student saved it, or
  // when the browser reports a slow / metered connection (2G/3G/save-data).
  const [accessibility, setAccessibility] = useState<AccessibilitySettings>(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem('optima_data_saver'); } catch { /* ignore */ }
    const conn = (navigator as any).connection;
    const slow = Boolean(conn?.saveData || ['slow-2g', '2g', '3g'].includes(conn?.effectiveType));
    return {
      highContrast: false,
      dataSaverMode: saved === null ? slow : saved === 'true',
      reducedMotion: false,
      fontSize: 'normal',
    };
  });
  useEffect(() => {
    try { localStorage.setItem('optima_data_saver', String(accessibility.dataSaverMode)); } catch { /* ignore */ }
  }, [accessibility.dataSaverMode]);

  // Resources State
  //
  // No seed/demo resources: the list starts with the curated
  // open-courseware catalogue only, ordered against the student's own
  // department so a Mechanical Engineering student does not open Reels to
  // a wall of React tutorials. Student uploads are added to this list as
  // they are created. See src/lib/youtubeService.ts.
  const [resources, setResources] = useState<AcademicResource[]>(() =>
    getCuratedVideoResourcesFor(profile.department),
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<ResourceType | 'all'>('all');

  // Modals & Context Transfer State
  const [selectedResource, setSelectedResource] = useState<AcademicResource | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [assistantQueryPrompt, setAssistantQueryPrompt] = useState<string>('');
  const [inspectorDiagram, setInspectorDiagram] = useState<any>(null);
  const [inspectorTitle, setInspectorTitle] = useState<string>('');
  const [chatTargetTopic, setChatTargetTopic] = useState<string | undefined>(undefined);

  // Handlers for Resource Interactions
  const handleToggleBookmark = (id: string) => {
    setResources(prev =>
      prev.map(r => r.id === id ? { ...r, isBookmarked: !r.isBookmarked } : r)
    );
    if (selectedResource && selectedResource.id === id) {
      setSelectedResource(prev => prev ? { ...prev, isBookmarked: !prev.isBookmarked } : null);
    }
  };

  const handleToggleUpvote = (id: string) => {
    setResources(prev =>
      prev.map(r => {
        if (r.id === id) {
          const hasUpvoted = !r.hasUpvoted;
          const upvotes = hasUpvoted ? r.upvotes + 1 : r.upvotes - 1;
          if (hasUpvoted) {
            addReputationPoints(5, 'Upvoted an academic resource');
          }
          return { ...r, hasUpvoted, upvotes };
        }
        return r;
      })
    );
    if (selectedResource && selectedResource.id === id) {
      setSelectedResource(prev => {
        if (!prev) return null;
        const hasUpvoted = !prev.hasUpvoted;
        const upvotes = hasUpvoted ? prev.upvotes + 1 : prev.upvotes - 1;
        return { ...prev, hasUpvoted, upvotes };
      });
    }
  };

  const handleAddComment = (resourceId: string, contentText: string) => {
    const newComment = {
      id: 'cmt-' + Date.now(),
      author: {
        id: profile.uid,
        name: profile.name,
        avatar: profile.avatar,
        university: profile.university,
        year: profile.academicYear,
        major: profile.major || 'Computer Science',
        reputationPoints: profile.reputationPoints,
        verifiedBadgesCount: profile.verifiedContributionsCount || 4,
        primarySkills: profile.primarySkills || ['Algorithms', 'Systems'],
      },
      content: contentText,
      timestamp: 'Just now',
      upvotes: 0,
    };

    setResources(prev =>
      prev.map(r => r.id === resourceId ? { ...r, comments: [...r.comments, newComment] } : r)
    );

    if (selectedResource && selectedResource.id === resourceId) {
      setSelectedResource(prev => prev ? { ...prev, comments: [...prev.comments, newComment] } : null);
    }

    addReputationPoints(15, 'Contributed comment / clarification to academic resource');
  };

  const handleAddResource = (newResData: Partial<AcademicResource>) => {
    const newResource: AcademicResource = {
      id: newResData.id || 'res-' + Date.now(),
      title: newResData.title || 'Untitled Resource',
      courseCode: newResData.courseCode || 'CS301',
      courseTitle: newResData.courseTitle || 'Computer Science Course',
      university: newResData.university || profile.university,
      department: newResData.department || profile.department || 'Computer Science',
      resourceType: newResData.resourceType || 'notes',
      academicYear: newResData.academicYear || '2026',
      semester: newResData.semester || 'Current Term',
      difficultyLevel: newResData.difficultyLevel || 'Intermediate',
      summary: newResData.summary || '',
      content: newResData.content || '',
      tags: newResData.tags || ['Study Material'],
      author: {
        id: profile.uid,
        name: profile.name,
        avatar: profile.avatar,
        university: profile.university,
        year: profile.academicYear,
        major: profile.major || 'Computer Science',
        reputationPoints: profile.reputationPoints,
        verifiedBadgesCount: profile.verifiedContributionsCount + 1,
        primarySkills: profile.primarySkills,
      },
      verification: newResData.verification || {
        qualityScore: 92,
        clarityScore: 90,
        rigorScore: 94,
        verificationBadge: 'Peer Verified (Tier A)',
        isSpam: false,
        summary: 'Newly uploaded verified academic study material.',
        strengths: ['Clear structure', 'Pedagogically sound'],
        suggestions: [],
        verifiedAt: 'Just now',
      },
      upvotes: 1,
      views: 1,
      downloads: 0,
      hasUpvoted: true,
      isBookmarked: false,
      comments: [],
      createdAt: 'Just now',
      modernIndustryLink: newResData.modernIndustryLink,
      diagrams: newResData.diagrams,
      videoUrl: newResData.videoUrl,
      videoDuration: newResData.videoDuration,
      videoPlatform: newResData.videoPlatform,
      videoTimestamps: newResData.videoTimestamps,
      isInstitutionalOER: newResData.isInstitutionalOER,
      institutionalSource: newResData.institutionalSource,
      authorId: newResData.authorId || profile.uid,
      mediaKind: newResData.mediaKind,
      fileUrl: newResData.fileUrl,
      fileName: newResData.fileName,
      fileSize: newResData.fileSize,
      fileMimeType: newResData.fileMimeType,
      storagePath: newResData.storagePath,
      createdAtMs: newResData.createdAtMs,
    };

    setResources(prev => [newResource, ...prev]);
    setSelectedResource(newResource);
    addReputationPoints(50, 'Contributed verified academic resource');
  };

  const handleInspectDiagram = (diagram: any, title: string) => {
    setInspectorDiagram(diagram);
    setInspectorTitle(title);
    setActiveTab('diagram_accessibility');
  };

  const handleAskAIAboutResource = (prompt: string) => {
    setAssistantQueryPrompt(prompt);
    setActiveTab('ai_assistant');
  };

  const handleNavigateToChat = (topicOrRoom?: string) => {
    setChatTargetTopic(topicOrRoom);
    setActiveTab('study_chat');
  };

  const handleFilterResourcesByUniversity = (universityName: string) => {
    setSearchQuery(universityName);
    setActiveTab('academic_hub');
  };

  return (
    <div 
      className={`min-h-screen flex flex-col font-sans transition-colors ${
        accessibility.highContrast 
          ? 'bg-black text-white' 
          : 'bg-slate-100/70 text-slate-900 dark:bg-slate-950 dark:text-slate-100'
      } ${
        accessibility.fontSize === 'large' ? 'text-lg' : accessibility.fontSize === 'extra-large' ? 'text-xl' : 'text-sm'
      }`}
    >
      {/* Low Bandwidth Network Banner (WCAG / Data Saver Mode) */}
      <LowBandwidthBanner
        dataSaverMode={accessibility.dataSaverMode}
        onDisable={() => setAccessibility(prev => ({ ...prev, dataSaverMode: false }))}
      />

      {/* Global Navigation Bar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCourse={selectedCourse}
        setSelectedCourse={setSelectedCourse}
        accessibility={accessibility}
        setAccessibility={setAccessibility}
        onOpenUploadModal={() => setIsUploadModalOpen(true)}
      />

      {/* Responsive Main Layout Container */}
      <div className={`max-w-[1600px] mx-auto w-full px-3 sm:px-5 py-5 flex-1 grid grid-cols-1 ${activeTab === 'academic_hub' ? '' : 'lg:grid-cols-12'} gap-5 items-start`}>

        {/* Left Interactive Sidebar Filter & Navigation */}
        <aside className={activeTab === 'academic_hub' ? 'hidden' : 'lg:col-span-3'}>
          <Sidebar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            selectedCourse={selectedCourse}
            setSelectedCourse={setSelectedCourse}
            selectedType={selectedType}
            setSelectedType={setSelectedType}
            onOpenUploadModal={() => setIsUploadModalOpen(true)}
            accessibility={accessibility}
          />
        </aside>

        {/* Center / Right Content Panel */}
        <main className={`${activeTab === 'academic_hub' ? 'w-full' : 'lg:col-span-9'} space-y-6`} id="main-content-region">
          <Suspense
            fallback={(
              <div className="min-h-48 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-500 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400" role="status">
                Loading academic workspace...
              </div>
            )}
          >
          
          {/* Opitam Academic EduReels */}
          {activeTab === 'academic_reels' && (
            <AcademicReelsFeed
              resources={resources}
              onOpenResource={(res) => setSelectedResource(res)}
              onToggleBookmark={handleToggleBookmark}
              onToggleUpvote={handleToggleUpvote}
              onAskAIAboutResource={handleAskAIAboutResource}
              accessibility={accessibility}
              onAddComment={handleAddComment}
              onSwitchToGridView={() => setActiveTab('academic_hub')}
            />
          )}

          {/* Clean Home social feed */}
          {activeTab === 'academic_hub' && (
            <SocialFeed
              accessibility={accessibility}
              onOpenUpload={() => setIsUploadModalOpen(true)}
            />
          )}

          {/* Isolated academic resource repository */}
          {activeTab === 'academic_repository' && (
            <Feed
              resources={resources}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              selectedCourse={selectedCourse}
              setSelectedCourse={setSelectedCourse}
              selectedType={selectedType}
              setSelectedType={setSelectedType}
              onOpenResource={(res) => setSelectedResource(res)}
              onToggleBookmark={handleToggleBookmark}
              onToggleUpvote={handleToggleUpvote}
              onInspectDiagram={handleInspectDiagram}
              onAskAIAboutResource={handleAskAIAboutResource}
              onOpenUpload={() => setIsUploadModalOpen(true)}
              accessibility={accessibility}
              onAddComment={handleAddComment}
            />
          )}

          {/* University & Inter-University Interaction Hub */}
          {activeTab === 'university_network' && (
            <UniversityNetwork
              onNavigateToChat={handleNavigateToChat}
              onFilterResourcesByUniversity={handleFilterResourcesByUniversity}
              accessibility={accessibility}
            />
          )}

          {/* Educational Group & 1-on-1 Topic Clarity Chat Hub */}
          {activeTab === 'study_chat' && (
            <StudyChatHub
              initialChatTarget={chatTargetTopic}
              accessibility={accessibility}
            />
          )}

          {/* Interactive Simulation Playground */}
          {activeTab === 'interactive_sandbox' && (
            <SimulationPlayground accessibility={accessibility} />
          )}

          {/* Study Sync Matcher */}
          {activeTab === 'study_sync' && (
            <StudySyncMatcher accessibility={accessibility} />
          )}

          {/* Curriculum Modernizer */}
          {activeTab === 'curriculum_modernizer' && (
            <CurriculumModernizerView accessibility={accessibility} />
          )}

          {/* Theory Tutor AI Assistant */}
          {activeTab === 'ai_assistant' && (
            <AIAssistantView
              accessibility={accessibility}
              initialQuery={assistantQueryPrompt}
            />
          )}

          {/* Admin dashboard: admins only. Non-admins who somehow set the tab
              get nothing; Firestore rules enforce the same boundary. */}
          {activeTab === 'admin' && isAdmin && (
            <AdminDashboard accessibility={accessibility} />
          )}
          {activeTab === 'admin' && !isAdmin && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200" role="alert">
              Admin access only.
            </div>
          )}

          {/* WCAG 2.2 Diagram Accessibility Studio */}
          {activeTab === 'diagram_accessibility' && (
            <DiagramAccessibilityInspector
              accessibility={accessibility}
              preloadedDiagram={inspectorDiagram}
              preloadedTitle={inspectorTitle}
            />
          )}
          </Suspense>

        </main>
      </div>

      {/* Detailed Resource Reading Modal */}
      <ResourceModal
        resource={selectedResource}
        onClose={() => setSelectedResource(null)}
        onToggleBookmark={handleToggleBookmark}
        onToggleUpvote={handleToggleUpvote}
        onInspectDiagram={handleInspectDiagram}
        onAskAIAboutResource={handleAskAIAboutResource}
        onAddComment={handleAddComment}
        accessibility={accessibility}
      />

      {/* Upload Resource & AI Verification Modal */}
      <UploadResourceModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onSubmit={handleAddResource}
        accessibility={accessibility}
      />

      {/* Edit Profile & University Affiliation Modal */}
      <EditProfileModal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
        accessibility={accessibility}
      />

      {/* Slide-over Sidebar User Profile Menu (Account, Display Name, Authenticity Portal) */}
      <UserProfileDrawer
        accessibility={accessibility}
      />

      {/* Frictionless Authentication (Google & Phone OTP) Modal */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        accessibility={accessibility}
      />

      {/* First-run Onboarding: access -> campus (university picker) -> focus */}
      <OnboardingFlow
        isOpen={showOnboarding}
        onComplete={() => setShowOnboarding(false)}
        accessibility={accessibility}
      />

    </div>
  );
}
