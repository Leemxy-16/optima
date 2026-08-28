import React, { lazy, Suspense, useState, useMemo } from 'react';
import { 
  Filter, 
  SortAsc, 
  ShieldCheck, 
  BookOpen, 
  RotateCcw,
  Plus,
  Video,
  Layers,
  Sparkles,
  Play
} from 'lucide-react';
import { AcademicResource, AccessibilitySettings, ResourceType } from '../../types';
import { ResourceCard } from './ResourceCard';
import { useAuth } from '../../lib/AuthContext';

const AcademicReelsFeed = lazy(async () => ({
  default: (await import('../Reels/AcademicReelsFeed')).AcademicReelsFeed,
}));

interface FeedProps {
  resources: AcademicResource[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedCourse: string | null;
  setSelectedCourse: (course: string | null) => void;
  selectedType: ResourceType | 'all';
  setSelectedType: (type: ResourceType | 'all') => void;
  onOpenResource: (resource: AcademicResource) => void;
  onToggleBookmark: (id: string) => void;
  onToggleUpvote: (id: string) => void;
  onInspectDiagram: (diagram: any, title: string) => void;
  onAskAIAboutResource: (resource: AcademicResource) => void;
  onOpenUpload: () => void;
  accessibility: AccessibilitySettings;
  onAddComment?: (resourceId: string, content: string) => void;
  initialViewMode?: 'reels' | 'grid';
}

export const Feed: React.FC<FeedProps> = ({
  resources,
  searchQuery,
  setSearchQuery,
  selectedCourse,
  setSelectedCourse,
  selectedType,
  setSelectedType,
  onOpenResource,
  onToggleBookmark,
  onToggleUpvote,
  onInspectDiagram,
  onAskAIAboutResource,
  onOpenUpload,
  accessibility,
  onAddComment,
  initialViewMode = 'grid',
}) => {
  const { profile } = useAuth();
  const [viewMode, setViewMode] = useState<'reels' | 'grid'>(initialViewMode);
  const [focusedReelId, setFocusedReelId] = useState<string | undefined>(undefined);
  const [sortBy, setSortBy] = useState<'verified' | 'upvotes' | 'latest'>('verified');
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('all');

  // Count available video resources
  const videoCount = useMemo(() => {
    return resources.filter(r => r.videoUrl || r.resourceType === 'video_lecture' || r.isInstitutionalOER).length;
  }, [resources]);

  // Filter and sort resources for grid view
  const filteredResources = useMemo(() => {
    return resources
      .filter((res) => {
        // Course filter
        if (selectedCourse && res.courseCode.toLowerCase() !== selectedCourse.toLowerCase()) {
          return false;
        }
        // Type filter
        if (selectedType !== 'all' && res.resourceType !== selectedType) {
          return false;
        }
        // Verified filter
        if (onlyVerified && res.verification.qualityScore < 90) {
          return false;
        }
        // Difficulty filter
        if (selectedDifficulty !== 'all' && res.difficultyLevel !== selectedDifficulty) {
          return false;
        }
        // Search query
        if (searchQuery.trim() !== '') {
          const q = searchQuery.toLowerCase();
          const matchesTitle = res.title.toLowerCase().includes(q);
          const matchesCourse = res.courseCode.toLowerCase().includes(q) || res.courseTitle.toLowerCase().includes(q);
          const matchesSummary = res.summary.toLowerCase().includes(q);
          const matchesTags = res.tags.some(t => t.toLowerCase().includes(q));
          const matchesAuthor = res.author.name.toLowerCase().includes(q);
          if (!matchesTitle && !matchesCourse && !matchesSummary && !matchesTags && !matchesAuthor) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'verified') {
          return b.verification.qualityScore - a.verification.qualityScore;
        }
        if (sortBy === 'upvotes') {
          return b.upvotes - a.upvotes;
        }
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });
  }, [resources, selectedCourse, selectedType, onlyVerified, selectedDifficulty, searchQuery, sortBy]);

  return (
    <section 
      id="academic-hub-feed-container"
      className="space-y-4"
      aria-label="Academic Hub Resources Feed"
    >
      {/* Top View Mode Selector Pill Switcher */}
      <div className={`p-2 rounded-xl border flex flex-col sm:flex-row items-center justify-between gap-3 ${
        accessibility.highContrast 
          ? 'bg-black text-white border-2 border-white' 
          : 'bg-white border-slate-200 text-slate-900 shadow-xs dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100'
      }`}>
        {/* Switcher Buttons */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg w-full sm:w-auto">
          <button
            id="view-mode-reels-btn"
            onClick={() => {
              setViewMode('reels');
              setFocusedReelId(undefined);
            }}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-md text-xs font-bold transition-all ${
              viewMode === 'reels'
                ? 'bg-red-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Edu Reels Feed</span>
            <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
              viewMode === 'reels' ? 'bg-white/20 text-white' : 'bg-red-500/10 text-red-600 dark:text-red-400'
            }`}>
              {videoCount}
            </span>
          </button>

          <button
            id="view-mode-grid-btn"
            onClick={() => setViewMode('grid')}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-4 py-2 rounded-md text-xs font-bold transition-all ${
              viewMode === 'grid'
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Document Repository</span>
            <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
              {resources.length}
            </span>
          </button>
        </div>

        {/* Info callout */}
        <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2 pr-2">
          {viewMode === 'reels' ? (
            <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Real MIT & Harvard lectures with quizzes & AI theory
            </span>
          ) : (
            <span>Browse notes, exam solvers & verified proof sheets</span>
          )}
        </div>
      </div>

      {/* Render Reels View OR Document Grid View */}
      {viewMode === 'reels' ? (
        <Suspense fallback={<div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400" role="status">Loading EduReels...</div>}>
          <AcademicReelsFeed
            resources={resources}
            onOpenResource={onOpenResource}
            onToggleBookmark={onToggleBookmark}
            onToggleUpvote={onToggleUpvote}
            onAskAIAboutResource={onAskAIAboutResource}
            accessibility={accessibility}
            onAddComment={onAddComment}
            initialResourceId={focusedReelId}
            onSwitchToGridView={() => setViewMode('grid')}
          />
        </Suspense>
      ) : (
        <>
          {/* Social Academic Post & Resource Composer Card */}
          <div className={`p-4 rounded-xl border space-y-3 ${
            accessibility.highContrast 
              ? 'bg-black text-white border-2 border-white' 
              : 'bg-white border-slate-200 text-slate-900 shadow-xs dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100'
          }`}>
            <div className="flex items-center gap-3">
              <img
                src={profile.avatar}
                alt={profile.name}
                referrerPolicy="no-referrer"
                className="w-10 h-10 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
              />
              <button
                onClick={onOpenUpload}
                className="flex-1 text-left px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700/80 text-slate-500 dark:text-slate-400 text-xs font-medium border border-slate-200 dark:border-slate-700 transition-colors flex items-center justify-between"
              >
                <span>Share a lecture note, past paper solver, or syllabus breakdown...</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-600 text-white shadow-xs">
                  +50 pts
                </span>
              </button>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
              <div className="flex items-center gap-2 sm:gap-4 text-slate-600 dark:text-slate-300">
                <button 
                  onClick={onOpenUpload}
                  className="flex items-center gap-1.5 hover:text-indigo-600 dark:hover:text-indigo-400 font-semibold"
                >
                  <BookOpen className="w-3.5 h-3.5 text-indigo-500" />
                  <span className="hidden sm:inline">PDF Notes</span>
                </button>
                <button 
                  onClick={onOpenUpload}
                  className="flex items-center gap-1.5 hover:text-red-600 dark:hover:text-red-400 font-semibold"
                >
                  <Video className="w-3.5 h-3.5 text-red-500" />
                  <span className="hidden sm:inline">OER Video</span>
                </button>
                <button 
                  onClick={onOpenUpload}
                  className="flex items-center gap-1.5 hover:text-emerald-600 dark:hover:text-emerald-400 font-semibold"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span className="hidden sm:inline">Exam Solver</span>
                </button>
              </div>

              <div className="text-[11px] text-slate-400 flex items-center gap-1 font-mono">
                <span>Earn reputation • Unlock verified status</span>
              </div>
            </div>
          </div>

          {/* Feed Filter & Control Bar for Grid View */}
          <div className={`p-3 rounded-lg border flex flex-col md:flex-row items-start md:items-center justify-between gap-2.5 ${
            accessibility.highContrast 
              ? 'bg-black text-white border-2 border-white' 
              : 'bg-white border-slate-200 text-slate-900 shadow-xs dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100'
          }`}>
            <div className="flex flex-wrap items-center gap-2">
              {/* Active filter badges */}
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                <Filter className="w-3.5 h-3.5" />
                <span>Filter:</span>
              </div>

              {/* Verified Only Toggle Pill */}
              <button
                id="toggle-verified-only-filter-btn"
                onClick={() => setOnlyVerified(!onlyVerified)}
                className={`flex items-center gap-1 px-2 py-1 rounded text-xs font-medium border transition-colors ${
                  onlyVerified
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'
                }`}
                aria-pressed={onlyVerified}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified Only (90%+)</span>
              </button>

              {/* Difficulty Dropdown */}
              <select
                id="difficulty-filter-select"
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="text-xs font-medium px-2 py-1 rounded border border-slate-200 bg-slate-50 text-slate-800 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200 focus:outline-none"
                aria-label="Filter by difficulty level"
              >
                <option value="all">All Difficulty Levels</option>
                <option value="Introductory">Introductory</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Rigorous Proof">Rigorous Proof</option>
              </select>
            </div>

            {/* Sorting Buttons */}
            <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-end">
              <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <SortAsc className="w-3.5 h-3.5" />
                <span>Sort:</span>
              </span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setSortBy('verified')}
                  className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                    sortBy === 'verified'
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  Peer Score
                </button>
                <button
                  onClick={() => setSortBy('upvotes')}
                  className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                    sortBy === 'upvotes'
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  Upvotes
                </button>
                <button
                  onClick={() => setSortBy('latest')}
                  className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                    sortBy === 'latest'
                      ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300'
                  }`}
                >
                  Recent
                </button>
              </div>
            </div>
          </div>

          {/* Active Filter Summary Bar */}
          {(selectedCourse || selectedType !== 'all' || searchQuery.trim() !== '' || onlyVerified || selectedDifficulty !== 'all') && (
            <div className="flex flex-wrap items-center gap-2 px-1 text-xs text-slate-600 dark:text-slate-400">
              <span>Results: {filteredResources.length}</span>
              {selectedCourse && (
                <span className="px-2 py-0.2 rounded bg-slate-200 text-slate-800 font-mono font-bold dark:bg-slate-800 dark:text-slate-200">
                  {selectedCourse}
                </span>
              )}
              {selectedType !== 'all' && (
                <span className="px-2 py-0.2 rounded bg-slate-200 text-slate-800 font-medium dark:bg-slate-800 dark:text-slate-200">
                  {selectedType.replace('_', ' ')}
                </span>
              )}
              {searchQuery && (
                <span className="px-2 py-0.2 rounded bg-slate-200 text-slate-900 font-medium dark:bg-slate-800 dark:text-slate-200">
                  "{searchQuery}"
                </span>
              )}
              <button
                onClick={() => {
                  setSelectedCourse(null);
                  setSelectedType('all');
                  setSearchQuery('');
                  setOnlyVerified(false);
                  setSelectedDifficulty('all');
                }}
                className="flex items-center gap-1 text-slate-600 hover:underline ml-2 dark:text-slate-400"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Clear</span>
              </button>
            </div>
          )}

          {/* Resources List or Empty State */}
          {filteredResources.length > 0 ? (
            <div className="space-y-3.5">
              {filteredResources.map((resource) => (
                <ResourceCard
                  key={resource.id}
                  resource={resource}
                  onOpenResource={onOpenResource}
                  onToggleBookmark={onToggleBookmark}
                  onToggleUpvote={onToggleUpvote}
                  onInspectDiagram={onInspectDiagram}
                  onAskAIAboutResource={onAskAIAboutResource}
                  accessibility={accessibility}
                  onWatchReel={(res) => {
                    setFocusedReelId(res.id);
                    setViewMode('reels');
                  }}
                />
              ))}
            </div>
          ) : (
            <div className={`p-10 text-center rounded-lg border ${
              accessibility.highContrast 
                ? 'bg-black text-white border-2 border-white' 
                : 'bg-white border-slate-200 text-slate-800 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-200'
            }`}>
              <div className="w-10 h-10 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center mx-auto mb-2.5">
                <BookOpen className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                No academic resources matched the query
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1">
                Adjust search criteria or submit the first peer-verified note for this curriculum code.
              </p>
              <div className="mt-3.5 flex items-center justify-center gap-2">
                <button
                  onClick={() => {
                    setSelectedCourse(null);
                    setSelectedType('all');
                    setSearchQuery('');
                  }}
                  className="px-3 py-1.5 rounded border border-slate-300 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Reset Filters
                </button>
                <button
                  onClick={onOpenUpload}
                  className="px-3 py-1.5 rounded bg-slate-900 text-xs font-semibold text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Contribute Resource</span>
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
};
