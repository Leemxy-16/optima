/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  AcademicResource, 
  AccessibilitySettings, 
  ResourceType, 
  NavigationTab 
} from './types';
import { INITIAL_RESOURCES } from './data/initialData';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { LowBandwidthBanner } from './components/LowBandwidthBanner';
import { Feed } from './components/AcademicHub/Feed';
import { ResourceModal } from './components/AcademicHub/ResourceModal';
import { UploadResourceModal } from './components/AcademicHub/UploadResourceModal';
import { StudySyncMatcher } from './components/StudySync/StudySyncMatcher';
import { CurriculumModernizerView } from './components/CurriculumModernizer/CurriculumModernizerView';
import { AIAssistantView } from './components/AIAssistant/AIAssistantView';
import { DiagramAccessibilityInspector } from './components/AccessibilityStudio/DiagramAccessibilityInspector';

export default function App() {
  // Navigation & View State
  const [activeTab, setActiveTab] = useState<NavigationTab>('academic_hub');

  // Accessibility State
  const [accessibility, setAccessibility] = useState<AccessibilitySettings>({
    highContrast: false,
    dataSaverMode: false,
    reducedMotion: false,
    fontSize: 'normal',
  });

  // Resources State
  const [resources, setResources] = useState<AcademicResource[]>(INITIAL_RESOURCES);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCourse, setSelectedCourse] = useState<string | null>(null);
  const [selectedType, setSelectedType] = useState<ResourceType | 'all'>('all');

  // Modals & Context Transfer State
  const [selectedResource, setSelectedResource] = useState<AcademicResource | null>(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [assistantQueryPrompt, setAssistantQueryPrompt] = useState<string>('');
  const [inspectorDiagram, setInspectorDiagram] = useState<any>(null);
  const [inspectorTitle, setInspectorTitle] = useState<string>('');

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
        id: 'usr-current',
        name: 'You (Student)',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        university: 'Stanford / Optima Academic Network',
        year: 'Senior',
        major: 'Computer Science',
        reputationPoints: 450,
        verifiedBadgesCount: 4,
        primarySkills: ['TypeScript', 'Algorithms'],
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
  };

  const handleAddResource = (newResData: Partial<AcademicResource>) => {
    const newResource: AcademicResource = {
      id: 'res-' + Date.now(),
      title: newResData.title || 'Untitled Resource',
      courseCode: newResData.courseCode || 'CS301',
      courseTitle: newResData.courseTitle || 'Computer Science Course',
      university: newResData.university || 'University Academic Hub',
      department: newResData.department || 'Computer Science & Engineering',
      resourceType: newResData.resourceType || 'notes',
      academicYear: newResData.academicYear || '2026',
      semester: newResData.semester || 'Current Term',
      difficultyLevel: newResData.difficultyLevel || 'Intermediate',
      summary: newResData.summary || '',
      content: newResData.content || '',
      tags: newResData.tags || ['Study Material'],
      author: {
        id: 'usr-contributor',
        name: 'You (Contributor)',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        university: 'University Network',
        year: 'Senior',
        major: 'Computer Science',
        reputationPoints: 520,
        verifiedBadgesCount: 6,
        primarySkills: ['Distributed Systems', 'Python'],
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
    };

    setResources(prev => [newResource, ...prev]);
    setSelectedResource(newResource);
  };

  // Cross-view deep linking handlers
  const handleInspectDiagram = (diagram: any, title: string) => {
    setInspectorDiagram(diagram);
    setInspectorTitle(title);
    setActiveTab('diagram_accessibility');
  };

  const handleAskAIAboutResource = (resource: AcademicResource) => {
    const query = `Can you explain the core concepts of "${resource.title}" (${resource.courseCode}) and connect them to modern software engineering practices?`;
    setAssistantQueryPrompt(query);
    setActiveTab('ai_assistant');
  };

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-150 ${
      accessibility.highContrast 
        ? 'bg-black text-white' 
        : 'bg-slate-100/70 text-slate-900 dark:bg-slate-950 dark:text-slate-100'
    }`}>
      {/* Low-Bandwidth / Accessibility Status Banner */}
      <LowBandwidthBanner
        accessibility={accessibility}
        onToggleDataSaver={() => setAccessibility(prev => ({ ...prev, dataSaverMode: !prev.dataSaverMode }))}
      />

      {/* Main Top Header Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        accessibility={accessibility}
        setAccessibility={setAccessibility}
        onOpenUploadModal={() => setIsUploadModalOpen(true)}
      />

      {/* Responsive Main Layout Container */}
      <div className="max-w-7xl mx-auto w-full px-3 sm:px-6 py-6 flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Interactive Sidebar Filter & Navigation */}
        <aside className="lg:col-span-3">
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
        <main className="lg:col-span-9 space-y-6" id="main-content-region">
          
          {activeTab === 'academic_hub' && (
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
            />
          )}

          {activeTab === 'study_sync' && (
            <StudySyncMatcher accessibility={accessibility} />
          )}

          {activeTab === 'curriculum_modernizer' && (
            <CurriculumModernizerView accessibility={accessibility} />
          )}

          {activeTab === 'ai_assistant' && (
            <AIAssistantView
              accessibility={accessibility}
              initialQuery={assistantQueryPrompt}
            />
          )}

          {activeTab === 'diagram_accessibility' && (
            <DiagramAccessibilityInspector
              accessibility={accessibility}
              preloadedDiagram={inspectorDiagram}
              preloadedTitle={inspectorTitle}
            />
          )}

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

    </div>
  );
}
