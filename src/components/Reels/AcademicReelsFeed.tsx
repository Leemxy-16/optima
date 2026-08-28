import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Heart, 
  Bookmark, 
  MessageSquare, 
  Sparkles, 
  Share2, 
  FileText, 
  ChevronUp, 
  ChevronDown, 
  Volume2, 
  VolumeX, 
  Play, 
  Pause, 
  RotateCcw, 
  CheckCircle2, 
  HelpCircle, 
  Layers, 
  GraduationCap, 
  ExternalLink, 
  Cpu, 
  Search,
  Sparkle,
  SlidersHorizontal,
  Send,
  Zap,
  Info,
  Maximize2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AcademicResource, AccessibilitySettings, Comment } from '../../types';
import { YouTubePlayer, YouTubePlayerHandle } from '../Video/YouTubePlayer';
import { youTubeThumbnail } from '../../lib/youtube';

interface AcademicReelsFeedProps {
  resources: AcademicResource[];
  onOpenResource: (resource: AcademicResource) => void;
  onToggleBookmark: (id: string) => void;
  onToggleUpvote: (id: string) => void;
  onAskAIAboutResource: (resource: AcademicResource) => void;
  accessibility: AccessibilitySettings;
  onAddComment?: (resourceId: string, content: string) => void;
  initialResourceId?: string;
  onSwitchToGridView?: () => void;
}

export const AcademicReelsFeed: React.FC<AcademicReelsFeedProps> = ({
  resources,
  onOpenResource,
  onToggleBookmark,
  onToggleUpvote,
  onAskAIAboutResource,
  accessibility,
  onAddComment,
  initialResourceId,
  onSwitchToGridView,
}) => {
  // Filter for resources that have videos or institutional OER
  const videoResources = useMemo(() => {
    return resources.filter(
      r => r.videoUrl || r.resourceType === 'video_lecture' || r.resourceType === 'open_courseware' || r.isInstitutionalOER
    );
  }, [resources]);

  const [filterCategory, setFilterCategory] = useState<'all' | 'mit' | 'harvard' | 'stanford' | 'cs' | 'math' | 'physics'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredReels = useMemo(() => {
    return videoResources.filter(res => {
      if (filterCategory === 'mit' && !res.university.toLowerCase().includes('mit') && !res.tags.some(t => t.toLowerCase().includes('mit'))) {
        return false;
      }
      if (filterCategory === 'harvard' && !res.university.toLowerCase().includes('harvard') && !res.tags.some(t => t.toLowerCase().includes('harvard'))) {
        return false;
      }
      if (filterCategory === 'stanford' && !res.university.toLowerCase().includes('stanford') && !res.tags.some(t => t.toLowerCase().includes('stanford'))) {
        return false;
      }
      if (filterCategory === 'cs' && !res.department.toLowerCase().includes('computer') && !res.department.toLowerCase().includes('eecs')) {
        return false;
      }
      if (filterCategory === 'math' && !res.department.toLowerCase().includes('math')) {
        return false;
      }
      if (filterCategory === 'physics' && !res.department.toLowerCase().includes('physics')) {
        return false;
      }
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const matchTitle = res.title.toLowerCase().includes(q);
        const matchCourse = res.courseCode.toLowerCase().includes(q) || res.courseTitle.toLowerCase().includes(q);
        const matchTags = res.tags.some(t => t.toLowerCase().includes(q));
        const matchInstructor = res.institutionalSource?.instructor?.toLowerCase().includes(q) || res.author.name.toLowerCase().includes(q);
        if (!matchTitle && !matchCourse && !matchTags && !matchInstructor) return false;
      }
      return true;
    });
  }, [videoResources, filterCategory, searchQuery]);

  // Active Reel Index
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);
  const [selectedTimestampSec, setSelectedTimestampSec] = useState<number | null>(null);
  /** Commands the custom player without rebuilding its iframe. */
  const playerRef = useRef<YouTubePlayerHandle>(null);
  
  // Side drawers & interactive states
  const [activeSideDrawer, setActiveSideDrawer] = useState<'none' | 'comments' | 'ai_summary' | 'quiz'>('none');
  const [commentInput, setCommentInput] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [expandedSummary, setExpandedSummary] = useState(false);
  const [quizSelectedOption, setQuizSelectedOption] = useState<number | null>(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [doubleTapHeart, setDoubleTapHeart] = useState(false);

  // Set initial index if requested
  useEffect(() => {
    if (initialResourceId) {
      const idx = filteredReels.findIndex(r => r.id === initialResourceId);
      if (idx !== -1) setCurrentIndex(idx);
    }
  }, [initialResourceId, filteredReels]);

  // Keep index within bounds
  useEffect(() => {
    if (currentIndex >= filteredReels.length && filteredReels.length > 0) {
      setCurrentIndex(filteredReels.length - 1);
    }
  }, [filteredReels.length, currentIndex]);

  const currentReel = filteredReels[currentIndex] || videoResources[0];

  // Navigation handlers
  const handleNext = () => {
    if (currentIndex < filteredReels.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedTimestampSec(null);
      setActiveSideDrawer('none');
      setExpandedSummary(false);
      setQuizSelectedOption(null);
      setQuizSubmitted(false);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      setSelectedTimestampSec(null);
      setActiveSideDrawer('none');
      setExpandedSummary(false);
      setQuizSelectedOption(null);
      setQuizSubmitted(false);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept if user is typing in comment input or search
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      // The player handles its own transport keys when focused. Without this,
      // Space would toggle playback twice and cancel itself out.
      if (e.target instanceof HTMLElement && e.target.closest('[data-optima-player]')) {
        return;
      }
      if (e.key === 'ArrowDown' || e.key === 'j') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === ' ' || e.key === 'k') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key === 'm') {
        handleToggleMute();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, filteredReels.length, isMuted]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleShare = (reel: AcademicResource) => {
    const shareUrl = `${window.location.origin}/#reel-${reel.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl);
      showToast('📋 Direct Reel link copied to clipboard!');
    }
  };

  const handleDoubleTap = (reel: AcademicResource) => {
    setDoubleTapHeart(true);
    if (!reel.hasUpvoted) {
      onToggleUpvote(reel.id);
    }
    setTimeout(() => setDoubleTapHeart(false), 1000);
  };

  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim() || !currentReel) return;
    if (onAddComment) {
      onAddComment(currentReel.id, commentInput.trim());
      setCommentInput('');
      showToast('💬 Comment posted to this lecture reel!');
    }
  };

  /* Playback commands go through the player handle. The previous approach
     rebuilt the iframe src on every mute/pause/chapter change, which reloaded
     the video and lost the student's position. */
  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    playerRef.current?.setMuted(next);
  };

  const handleTogglePlay = () => {
    playerRef.current?.toggle();
  };

  const handleJumpToChapter = (seconds: number) => {
    setSelectedTimestampSec(seconds);
    playerRef.current?.seekTo(seconds);
  };

  // Concept Micro Quiz Generator for active reel
  const currentQuiz = useMemo(() => {
    if (!currentReel) return null;
    if (currentReel.id.includes('1806') || currentReel.courseCode.includes('18.06')) {
      return {
        question: 'In Gilbert Strang\'s 18.06 framework, when does the system A x = b have a valid solution?',
        options: [
          'Only when b is strictly equal to the zero vector 0',
          'If and only if vector b lies within the Column Space C(A)',
          'Only when the matrix A is strictly symmetric (A = A^T)',
          'Whenever the Nullspace N(A) has dimension zero'
        ],
        correctIndex: 1,
        explanation: 'Ax is a linear combination of the columns of A. Therefore, Ax = b is solvable if and only if b can be expressed as a combination of those columns—meaning b is in C(A).'
      };
    } else if (currentReel.id.includes('cs50') || currentReel.courseCode.includes('CS50')) {
      return {
        question: 'Why does David Malan emphasize calling free() after malloc() in C memory management?',
        options: [
          'To increase the CPU clock speed instantly',
          'To prevent memory leaks where allocated heap bytes are orphaned',
          'To automatically convert stack variables into heap pointers',
          'Because the compiler refuses to generate machine code without free()'
        ],
        correctIndex: 1,
        explanation: 'Dynamic memory allocated on the Heap via malloc() remains reserved until explicitly released with free(). Forgetting free() causes memory leaks detectable via Valgrind.'
      };
    } else if (currentReel.id.includes('6006') || currentReel.courseCode.includes('6.006')) {
      return {
        question: 'What is the primary condition required for Dijkstra\'s shortest path algorithm to guarantee correctness?',
        options: [
          'The graph must be a Directed Acyclic Graph (DAG)',
          'All edge weights must be strictly non-negative (w >= 0)',
          'The graph must contain at least one negative cycle',
          'The vertices must be sorted alphabetically'
        ],
        correctIndex: 1,
        explanation: 'Dijkstra relies on a greedy min-heap invariant. Negative edge weights can invalidate already-finalized vertex distances, which is why Bellman-Ford is needed for negative weights.'
      };
    } else if (currentReel.id.includes('801') || currentReel.courseCode.includes('8.01')) {
      return {
        question: 'Why does Prof. Walter Lewin trust putting his chin directly against the released heavy pendulum?',
        options: [
          'He knows gravity turns off at the top of the swing',
          'Conservation of mechanical energy dictates the pendulum cannot gain height h > h0 with v0 = 0',
          'The pendulum string is elastic and pulls it away',
          'Air resistance accelerates the pendulum upward'
        ],
        correctIndex: 1,
        explanation: 'With zero initial push (v0 = 0), initial potential energy mgh0 is the maximum total energy. It can never exceed h0 unless non-conservative external energy is injected!'
      };
    } else {
      return {
        question: `What fundamental invariant is proven in ${currentReel.courseCode}?`,
        options: [
          'Safety & correctness must hold across all execution paths',
          'Only theoretical problems with no practical applications',
          'Memory is infinite in modern cloud servers',
          'Randomized algorithms always fail in distributed networks'
        ],
        correctIndex: 0,
        explanation: 'Rigorous computer science and mathematics courses focus on proving formal invariants that guarantee system safety, termination, and mathematical correctness.'
      };
    }
  }, [currentReel]);

  if (!currentReel) {
    return (
      <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
        <GraduationCap className="w-12 h-12 mx-auto text-indigo-500 mb-3" />
        <h3 className="text-lg font-bold">No Lecture Reels Found</h3>
        <p className="text-sm text-slate-500 mt-1">Try clearing your search query or selecting a different category filter.</p>
        <button
          onClick={() => { setFilterCategory('all'); setSearchQuery(''); }}
          className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700"
        >
          Reset Filters
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center w-full max-w-[1500px] mx-auto space-y-4">
      
      {/* Top Controls Bar: View Switcher, Filter Chips & Search */}
      <div className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          
          {/* Header & Mode Switcher */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-red-500/10 text-red-600 dark:text-red-400 flex items-center justify-center font-bold">
              <Play className="w-4 h-4 fill-current" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  EduReels
                  <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full bg-red-500 text-white">
                    Live OER
                  </span>
                </h2>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Official open-source video lectures from MIT, Harvard & Stanford
              </p>
            </div>
          </div>

          {/* Quick View Switcher & Counter */}
          <div className="flex items-center gap-2">
            <div className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
              Reel {currentIndex + 1} of {filteredReels.length}
            </div>

            {onSwitchToGridView && (
              <button
                id="switch-to-grid-view-btn"
                onClick={onSwitchToGridView}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                title="Switch to Documents & Notes Grid View"
              >
                <Layers className="w-3.5 h-3.5" />
                Grid View
              </button>
            )}
          </div>
        </div>

        {/* Institution / Subject Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-3 pb-1 border-t border-slate-100 dark:border-slate-800 mt-3 text-xs scrollbar-none">
          {[
            { id: 'all', label: 'All Lectures', badge: `${videoResources.length}` },
            { id: 'mit', label: '🏛️ MIT OpenCourseWare', badge: 'MIT OCW' },
            { id: 'harvard', label: '🏛️ Harvard CS50 & Math', badge: 'Harvard' },
            { id: 'stanford', label: '🌲 Stanford AI', badge: 'Stanford' },
            { id: 'cs', label: '💻 Computer Systems & Algos' },
            { id: 'math', label: '📐 Linear Algebra & Analysis' },
            { id: 'physics', label: '⚡ Classical Mechanics' },
          ].map(chip => (
            <button
              key={chip.id}
              onClick={() => {
                setFilterCategory(chip.id as any);
                setCurrentIndex(0);
              }}
              className={`px-3 py-1 rounded-full whitespace-nowrap font-medium transition-all ${
                filterCategory === chip.id
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Reel Viewport Container */}
      <div className="relative w-full grid grid-cols-1 lg:grid-cols-[minmax(0,7fr)_minmax(260px,3fr)] items-start gap-5">
        
        {/* Previous Reel Navigation Button (Desktop Left) */}
        <div className="hidden lg:flex flex-col items-center gap-2 lg:absolute lg:-left-14 lg:top-1/2 lg:-translate-y-1/2">
          <button
            onClick={handlePrev}
            disabled={currentIndex === 0}
            className={`p-3 rounded-full border shadow-md transition-all ${
              currentIndex === 0
                ? 'opacity-30 cursor-not-allowed bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:scale-105 active:scale-95'
            }`}
            title="Previous Reel (Arrow Up)"
            aria-label="Previous Reel"
          >
            <ChevronUp className="w-6 h-6" />
          </button>
          <span className="text-[10px] text-slate-400 font-mono">Press [↑]</span>
        </div>

        {/* The Vertical / Cinematic Reel Card */}
        <div 
          className="relative w-full aspect-video min-h-[360px] lg:min-h-[560px] bg-black rounded-2xl overflow-hidden shadow-2xl border border-slate-800 flex flex-col justify-between select-none"
          onDoubleClick={() => handleDoubleTap(currentReel)}
        >
          {/* The custom player. Not a bare YouTube iframe: EduReels owns the
              chrome, so chapter jumps seek in place instead of remounting. */}
          <div className="absolute inset-0 w-full h-full bg-slate-950 flex items-center justify-center">
            <YouTubePlayer
              ref={playerRef}
              key={currentReel.id}
              source={currentReel.videoUrl ?? ''}
              title={currentReel.title}
              aspect="fill"
              autoPlay={!accessibility.dataSaverMode}
              muted={isMuted}
              startSeconds={selectedTimestampSec ?? 0}
              highContrast={accessibility.highContrast}
              dataSaverMode={accessibility.dataSaverMode}
              reducedMotion={accessibility.reducedMotion ?? accessibility.reduceMotion ?? false}
              onPlayStateChange={setIsPlaying}
              onEnded={handleNext}
            />
          </div>

          {/* Double Tap Heart Animation */}
          <AnimatePresence>
            {doubleTapHeart && (
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1.3, opacity: 1 }}
                exit={{ scale: 1.8, opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="absolute inset-0 flex items-center justify-center pointer-events-none z-30"
              >
                <Heart className="w-24 h-24 text-red-500 fill-red-500 drop-shadow-[0_0_20px_rgba(239,68,68,0.8)]" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Top Overlay Controls: Institutional Badge & Audio Toggle */}
          <div className="relative z-20 p-3 bg-gradient-to-b from-black/80 via-black/40 to-transparent flex items-center justify-between text-white">
            
            {/* Institution Badge */}
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white/20 backdrop-blur-md border border-white/20 flex items-center gap-1.5 shadow-xs">
                <GraduationCap className="w-3.5 h-3.5 text-yellow-300" />
                {currentReel.institutionalSource?.badge || currentReel.university}
              </span>
              <span className="text-xs text-white/80 font-mono hidden sm:inline">
                ⏱️ {currentReel.videoDuration || '45:00'}
              </span>
            </div>

            {/* Quick Reel Controls (Mute / Next-Prev Mobile) */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleToggleMute}
                className="p-2 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-md border border-white/20 text-white transition-colors"
                title={isMuted ? 'Unmute audio (m)' : 'Mute audio (m)'}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
              </button>

              <button
                onClick={handleTogglePlay}
                className="p-2 rounded-full bg-black/50 hover:bg-black/80 backdrop-blur-md border border-white/20 text-white transition-colors"
                title={isPlaying ? 'Pause video (Space)' : 'Play video (Space)'}
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 text-emerald-400 fill-emerald-400" />}
              </button>
            </div>
          </div>

          {/* Interactive Chapter Timestamp Dock (Overlay on Video) */}
          {currentReel.videoTimestamps && currentReel.videoTimestamps.length > 0 && (
            <div className="relative z-20 px-3 py-1 flex items-center gap-1.5 overflow-x-auto scrollbar-none pointer-events-auto">
              <span className="text-[10px] uppercase font-bold text-white/60 tracking-wider flex items-center gap-1 shrink-0">
                <Zap className="w-3 h-3 text-yellow-400" /> Chapters:
              </span>
              {currentReel.videoTimestamps.map((chap, cIdx) => (
                <button
                  key={cIdx}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleJumpToChapter(chap.seconds);
                    showToast(`⏩ Jumped to chapter: ${chap.title} (${chap.time})`);
                  }}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap transition-all flex items-center gap-1 backdrop-blur-md ${
                    selectedTimestampSec === chap.seconds
                      ? 'bg-yellow-400 text-slate-900 font-bold ring-2 ring-yellow-300'
                      : 'bg-black/60 hover:bg-black/90 text-white/90 border border-white/20'
                  }`}
                  title={chap.summary || chap.title}
                >
                  <span className="font-mono text-yellow-300 font-bold">{chap.time}</span>
                  <span className="truncate max-w-[130px]">{chap.title}</span>
                </button>
              ))}
            </div>
          )}

          {/* Right Floating Social Interaction Stack */}
          <div className="absolute right-3 bottom-24 z-20 flex flex-col items-center gap-3.5 text-white pointer-events-auto">
            
            {/* Upvote / Like Button */}
            <div className="flex flex-col items-center">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleUpvote(currentReel.id);
                }}
                className={`p-3 rounded-full backdrop-blur-md transition-transform active:scale-75 shadow-lg border ${
                  currentReel.hasUpvoted
                    ? 'bg-red-500 text-white border-red-400'
                    : 'bg-black/60 text-white hover:bg-black/80 border-white/20'
                }`}
                title="Upvote & Like Lecture"
                aria-label="Upvote"
              >
                <Heart className={`w-5 h-5 ${currentReel.hasUpvoted ? 'fill-white' : ''}`} />
              </button>
              <span className="text-[11px] font-bold mt-1 drop-shadow-md">
                {currentReel.upvotes.toLocaleString()}
              </span>
            </div>

            {/* Bookmark / Save */}
            <div className="flex flex-col items-center">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleBookmark(currentReel.id);
                }}
                className={`p-3 rounded-full backdrop-blur-md transition-transform active:scale-75 shadow-lg border ${
                  currentReel.isBookmarked
                    ? 'bg-amber-500 text-white border-amber-400'
                    : 'bg-black/60 text-white hover:bg-black/80 border-white/20'
                }`}
                title="Bookmark for Exam Study"
                aria-label="Bookmark"
              >
                <Bookmark className={`w-5 h-5 ${currentReel.isBookmarked ? 'fill-white' : ''}`} />
              </button>
              <span className="text-[11px] font-bold mt-1 drop-shadow-md">Save</span>
            </div>

            {/* Comments & Discussion */}
            <div className="flex flex-col items-center">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveSideDrawer(activeSideDrawer === 'comments' ? 'none' : 'comments');
                }}
                className={`p-3 rounded-full backdrop-blur-md transition-transform active:scale-75 shadow-lg border ${
                  activeSideDrawer === 'comments'
                    ? 'bg-indigo-600 text-white border-indigo-400'
                    : 'bg-black/60 text-white hover:bg-black/80 border-white/20'
                }`}
                title="Discussion & Comments"
                aria-label="Comments"
              >
                <MessageSquare className="w-5 h-5" />
              </button>
              <span className="text-[11px] font-bold mt-1 drop-shadow-md">
                {currentReel.comments.length}
              </span>
            </div>

            {/* AI Concept Breakdown */}
            <div className="flex flex-col items-center">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveSideDrawer(activeSideDrawer === 'ai_summary' ? 'none' : 'ai_summary');
                }}
                className={`p-3 rounded-full backdrop-blur-md transition-transform active:scale-75 shadow-lg border ${
                  activeSideDrawer === 'ai_summary'
                    ? 'bg-purple-600 text-white border-purple-400'
                    : 'bg-black/60 text-white hover:bg-black/80 border-white/20'
                }`}
                title="AI Concept Synthesis"
                aria-label="AI Concept"
              >
                <Sparkles className="w-5 h-5 text-purple-300" />
              </button>
              <span className="text-[11px] font-bold mt-1 drop-shadow-md">Theory AI</span>
            </div>

            {/* Quick 10s Quiz Check */}
            <div className="flex flex-col items-center">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveSideDrawer(activeSideDrawer === 'quiz' ? 'none' : 'quiz');
                }}
                className={`p-3 rounded-full backdrop-blur-md transition-transform active:scale-75 shadow-lg border ${
                  activeSideDrawer === 'quiz'
                    ? 'bg-emerald-600 text-white border-emerald-400'
                    : 'bg-black/60 text-white hover:bg-black/80 border-white/20'
                }`}
                title="10s Concept Quiz"
                aria-label="Concept Quiz"
              >
                <HelpCircle className="w-5 h-5 text-emerald-300" />
              </button>
              <span className="text-[11px] font-bold mt-1 drop-shadow-md">Quiz</span>
            </div>

            {/* Full Study Notes & LaTeX Proofs Modal */}
            <div className="flex flex-col items-center">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenResource(currentReel);
                }}
                className="p-3 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-md text-white transition-transform active:scale-75 shadow-lg border border-white/20"
                title="View Full Course Notes & Derivations"
                aria-label="Full Notes"
              >
                <FileText className="w-5 h-5 text-sky-300" />
              </button>
              <span className="text-[11px] font-bold mt-1 drop-shadow-md">Notes</span>
            </div>

            {/* Share Link */}
            <div className="flex flex-col items-center">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleShare(currentReel);
                }}
                className="p-3 rounded-full bg-black/60 hover:bg-black/80 backdrop-blur-md text-white transition-transform active:scale-75 shadow-lg border border-white/20"
                title="Share Reel"
                aria-label="Share"
              >
                <Share2 className="w-5 h-5" />
              </button>
              <span className="text-[11px] font-bold mt-1 drop-shadow-md">Share</span>
            </div>

          </div>

          {/* Bottom Information Overlay (Instructor, Course, Title, Caption) */}
          <div className="relative z-20 p-4 pt-10 bg-gradient-to-t from-black via-black/80 to-transparent text-white pointer-events-auto">
            
            {/* Author & Instructor Attribution */}
            <div className="flex items-center gap-2.5 mb-1.5">
              <img
                src={currentReel.author.avatar}
                alt={currentReel.author.name}
                className="w-8 h-8 rounded-full border border-white/40 object-cover"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-white leading-tight">
                    {currentReel.institutionalSource?.instructor || currentReel.author.name}
                  </span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                </div>
                <span className="text-[11px] text-white/70">
                  {currentReel.courseCode} • {currentReel.university}
                </span>
              </div>
            </div>

            {/* Title */}
            <h3 className="text-sm font-bold text-white line-clamp-2 leading-snug mb-1">
              {currentReel.title}
            </h3>

            {/* Expandable Caption Summary */}
            <div className="text-xs text-white/80">
              <p className={expandedSummary ? 'text-white/95' : 'line-clamp-2'}>
                {currentReel.summary}
              </p>
              <button
                onClick={() => setExpandedSummary(!expandedSummary)}
                className="text-[11px] font-bold text-yellow-300 hover:underline mt-0.5"
              >
                {expandedSummary ? 'Show less' : '...more'}
              </button>
            </div>

            {/* Tags Pill Row */}
            <div className="flex flex-wrap gap-1 mt-2">
              {currentReel.tags.slice(0, 3).map(tag => (
                <span
                  key={tag}
                  className="px-2 py-0.5 rounded text-[10px] font-medium bg-white/15 text-white/90 backdrop-blur-xs"
                >
                  #{tag}
                </span>
              ))}
              {currentReel.modernIndustryLink && (
                <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/30 text-emerald-200 border border-emerald-400/30">
                  ⚡ {currentReel.modernIndustryLink.modernEquivalent.split('(')[0]}
                </span>
              )}
            </div>

          </div>

          {/* Side Overlay Drawer: Comments / AI Summary / Quiz */}
          <AnimatePresence>
            {activeSideDrawer !== 'none' && (
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="absolute inset-x-0 bottom-0 top-16 bg-slate-900/95 backdrop-blur-xl z-30 p-4 border-t border-slate-700 flex flex-col justify-between text-white rounded-t-2xl shadow-2xl"
              >
                {/* Drawer Header */}
                <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 mb-3">
                  <div className="flex items-center gap-2">
                    {activeSideDrawer === 'comments' && (
                      <>
                        <MessageSquare className="w-4 h-4 text-indigo-400" />
                        <span className="text-sm font-bold">Lecture Comments ({currentReel.comments.length})</span>
                      </>
                    )}
                    {activeSideDrawer === 'ai_summary' && (
                      <>
                        <Sparkles className="w-4 h-4 text-purple-400" />
                        <span className="text-sm font-bold">AI Concept Breakdown</span>
                      </>
                    )}
                    {activeSideDrawer === 'quiz' && (
                      <>
                        <HelpCircle className="w-4 h-4 text-emerald-400" />
                        <span className="text-sm font-bold">10-Second Concept Check</span>
                      </>
                    )}
                  </div>
                  <button
                    onClick={() => setActiveSideDrawer('none')}
                    className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-slate-800"
                  >
                    ✕
                  </button>
                </div>

                {/* Drawer Body */}
                <div className="flex-1 overflow-y-auto pr-1 space-y-3 text-xs">
                  
                  {/* COMMENTS DRAWER */}
                  {activeSideDrawer === 'comments' && (
                    <div className="space-y-3">
                      {currentReel.comments.length === 0 ? (
                        <div className="py-8 text-center text-slate-400">
                          <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-50" />
                          <p>No questions or comments on this reel yet.</p>
                          <p className="text-[11px] text-slate-500">Be the first to ask about a lecture timestamp!</p>
                        </div>
                      ) : (
                        currentReel.comments.map(c => (
                          <div key={c.id} className="p-2.5 bg-slate-800/80 rounded-lg border border-slate-700/60">
                            <div className="flex items-center justify-between mb-1">
                              <div className="flex items-center gap-2">
                                <img src={c.author.avatar} alt={c.author.name} className="w-5 h-5 rounded-full" />
                                <span className="font-semibold text-white">{c.author.name}</span>
                                <span className="text-[10px] text-slate-400 font-mono">{c.timestamp}</span>
                              </div>
                            </div>
                            <p className="text-slate-200 text-xs leading-relaxed">{c.content}</p>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* AI CONCEPT BREAKDOWN DRAWER */}
                  {activeSideDrawer === 'ai_summary' && (
                    <div className="space-y-3">
                      <div className="p-3 bg-purple-950/40 border border-purple-800/50 rounded-xl space-y-2">
                        <div className="flex items-center gap-1.5 text-purple-300 font-bold text-xs">
                          <Sparkle className="w-3.5 h-3.5" />
                          Core Academic Invariant
                        </div>
                        <p className="text-slate-200 text-xs leading-relaxed">
                          {currentReel.verification.summary || currentReel.summary}
                        </p>
                      </div>

                      {currentReel.modernIndustryLink && (
                        <div className="p-3 bg-emerald-950/40 border border-emerald-800/50 rounded-xl space-y-1.5">
                          <div className="text-emerald-300 font-bold text-xs">
                            🚀 Modern Software / AI Connection:
                          </div>
                          <div className="text-[11px] text-slate-300">
                            <span className="text-slate-400">Classroom Theory:</span> {currentReel.modernIndustryLink.topic}
                          </div>
                          <div className="text-[11px] text-emerald-200 font-medium">
                            <span className="text-slate-400">Industry Practice:</span> {currentReel.modernIndustryLink.modernEquivalent}
                          </div>
                        </div>
                      )}

                      <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700 space-y-2">
                        <div className="text-xs font-bold text-slate-200">Verified Pedagogical Strengths</div>
                        <ul className="space-y-1 text-[11px] text-slate-300 list-disc list-inside">
                          {currentReel.verification.strengths.map((str, sIdx) => (
                            <li key={sIdx}>{str}</li>
                          ))}
                        </ul>
                      </div>

                      <button
                        onClick={() => {
                          setActiveSideDrawer('none');
                          onAskAIAboutResource(currentReel);
                        }}
                        className="w-full py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-lg text-xs font-bold shadow-md transition-all flex items-center justify-center gap-1.5"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        Chat with Theory Tutor AI
                      </button>
                    </div>
                  )}

                  {/* QUICK 10-SEC QUIZ DRAWER */}
                  {activeSideDrawer === 'quiz' && currentQuiz && (
                    <div className="space-y-3">
                      <div className="p-3 bg-slate-800/80 rounded-xl border border-slate-700">
                        <p className="font-semibold text-xs text-white leading-relaxed mb-3">
                          {currentQuiz.question}
                        </p>
                        
                        <div className="space-y-2">
                          {currentQuiz.options.map((opt, oIdx) => {
                            const isSelected = quizSelectedOption === oIdx;
                            const isCorrect = oIdx === currentQuiz.correctIndex;
                            let style = 'bg-slate-700/60 hover:bg-slate-700 text-slate-200 border-slate-600';
                            
                            if (quizSubmitted) {
                              if (isCorrect) {
                                style = 'bg-emerald-900/60 border-emerald-500 text-emerald-200 font-bold';
                              } else if (isSelected && !isCorrect) {
                                style = 'bg-red-900/60 border-red-500 text-red-200';
                              }
                            } else if (isSelected) {
                              style = 'bg-indigo-600 text-white border-indigo-400 font-bold';
                            }

                            return (
                              <button
                                key={oIdx}
                                onClick={() => !quizSubmitted && setQuizSelectedOption(oIdx)}
                                className={`w-full p-2.5 rounded-lg border text-left text-xs transition-all flex items-start gap-2 ${style}`}
                              >
                                <span className="w-4 h-4 rounded-full border border-current flex items-center justify-center text-[10px] shrink-0 font-bold">
                                  {String.fromCharCode(65 + oIdx)}
                                </span>
                                <span>{opt}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {!quizSubmitted ? (
                        <button
                          disabled={quizSelectedOption === null}
                          onClick={() => setQuizSubmitted(true)}
                          className={`w-full py-2 rounded-lg text-xs font-bold transition-all ${
                            quizSelectedOption === null
                              ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                              : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md'
                          }`}
                        >
                          Check Answer
                        </button>
                      ) : (
                        <div className="p-3 bg-slate-800 rounded-xl border border-slate-700 space-y-1.5 animate-fadeIn">
                          <div className={`font-bold text-xs flex items-center gap-1.5 ${
                            quizSelectedOption === currentQuiz.correctIndex ? 'text-emerald-400' : 'text-amber-400'
                          }`}>
                            {quizSelectedOption === currentQuiz.correctIndex ? '🎉 Spot on!' : '💡 Concept Review:'}
                          </div>
                          <p className="text-slate-300 text-[11px] leading-relaxed">
                            {currentQuiz.explanation}
                          </p>
                          <button
                            onClick={() => {
                              setQuizSubmitted(false);
                              setQuizSelectedOption(null);
                            }}
                            className="mt-2 text-[11px] font-bold text-indigo-400 hover:underline"
                          >
                            Try Again
                          </button>
                        </div>
                      )}
                    </div>
                  )}

                </div>

                {/* Drawer Footer for Comments Input */}
                {activeSideDrawer === 'comments' && (
                  <form onSubmit={handleSendComment} className="pt-2 border-t border-slate-800 flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Ask a question about this lecture..."
                      value={commentInput}
                      onChange={(e) => setCommentInput(e.target.value)}
                      className="flex-1 px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                    <button
                      type="submit"
                      disabled={!commentInput.trim()}
                      className="p-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white rounded-lg text-xs font-bold transition-colors"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                )}
              </motion.div>
            )}
          </AnimatePresence>

        </div>

        {/* Next Reel Navigation Button (Desktop Right) */}
        <div className="hidden lg:flex flex-col items-center gap-2 lg:absolute lg:-right-14 lg:top-1/2 lg:-translate-y-1/2">
          <button
            onClick={handleNext}
            disabled={currentIndex === filteredReels.length - 1}
            className={`p-3 rounded-full border shadow-md transition-all ${
              currentIndex === filteredReels.length - 1
                ? 'opacity-30 cursor-not-allowed bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-400'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:scale-105 active:scale-95'
            }`}
            title="Next Reel (Arrow Down / j)"
            aria-label="Next Reel"
          >
            <ChevronDown className="w-6 h-6" />
          </button>
          <span className="text-[10px] text-slate-400 font-mono">Press [↓]</span>
        </div>

        {/* Up Next replaces the old wall-of-text grid with a focused queue. */}
        <aside className="w-full rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900" aria-label="Up Next lecture queue">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h3 className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
                <Layers className="h-4 w-4 text-indigo-500" />
                Up Next
              </h3>
              <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{filteredReels.length} open lectures</p>
            </div>
            <span className="rounded-full bg-indigo-50 px-2 py-1 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">{currentIndex + 1} / {filteredReels.length}</span>
          </div>
          <div className="max-h-[560px] space-y-2 overflow-y-auto pr-1">
            {filteredReels.map((reel, idx) => (
              <button
                key={reel.id}
                type="button"
                onClick={() => {
                  setCurrentIndex(idx);
                  setSelectedTimestampSec(null);
                  setActiveSideDrawer('none');
                }}
                className={`flex w-full gap-3 rounded-xl border p-2.5 text-left transition-colors ${
                  currentIndex === idx
                    ? 'border-indigo-500 bg-indigo-50 dark:border-indigo-500 dark:bg-indigo-950/50'
                    : 'border-slate-200 bg-slate-50 hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-800/60 dark:hover:border-indigo-700'
                }`}
                aria-current={currentIndex === idx ? 'true' : undefined}
              >
                <div className="relative flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-slate-950">
                  <img src={youTubeThumbnail(reel.videoUrl ?? '')} alt="" className="h-full w-full object-cover opacity-80" loading="lazy" />
                  <Play className="absolute h-5 w-5 fill-white text-white" />
                  <span className="absolute bottom-1 right-1 rounded bg-black/75 px-1 text-[9px] font-mono text-white">{reel.videoDuration || '45:00'}</span>
                </div>
                <span className="min-w-0 flex-1">
                  <span className="block text-[10px] font-bold text-indigo-600 dark:text-indigo-400">{reel.courseCode}</span>
                  <span className="mt-0.5 block line-clamp-2 text-xs font-bold leading-snug text-slate-800 dark:text-slate-100">{reel.title}</span>
                  <span className="mt-1 block truncate text-[10px] text-slate-500 dark:text-slate-400">{reel.institutionalSource?.instructor || reel.university}</span>
                </span>
              </button>
            ))}
          </div>
        </aside>

      </div>

      {/* Mobile Floating Next/Previous Bar */}
      <div className="flex lg:hidden items-center justify-between w-full max-w-[620px] bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl shadow-sm">
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className="flex-1 py-2 px-3 flex items-center justify-center gap-1 text-xs font-bold text-slate-700 dark:text-slate-200 disabled:opacity-30"
        >
          <ChevronUp className="w-4 h-4" /> Previous Lecture
        </button>
        <div className="h-4 w-px bg-slate-200 dark:bg-slate-800" />
        <button
          onClick={handleNext}
          disabled={currentIndex === filteredReels.length - 1}
          className="flex-1 py-2 px-3 flex items-center justify-center gap-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 disabled:opacity-30"
        >
          Next Lecture <ChevronDown className="w-4 h-4" />
        </button>
      </div>

      {/* Horizontal Carousel of All Available Reels */}
      <div className="hidden w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-indigo-500" />
            Lecture Queue ({filteredReels.length} Open Source Lectures)
          </h4>
          <span className="text-xs text-slate-400">Click any card to jump</span>
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5">
          {filteredReels.map((reel, idx) => (
            <button
              key={reel.id}
              onClick={() => {
                setCurrentIndex(idx);
                setSelectedTimestampSec(null);
                setActiveSideDrawer('none');
              }}
              className={`p-2.5 rounded-lg text-left border transition-all flex flex-col justify-between ${
                currentIndex === idx
                  ? 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-500 ring-2 ring-indigo-500/20'
                  : 'bg-slate-50 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700/60 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-1 mb-1">
                  <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                    {reel.courseCode}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">{reel.videoDuration}</span>
                </div>
                <h5 className="text-xs font-semibold text-slate-800 dark:text-slate-200 line-clamp-2 leading-tight">
                  {reel.title}
                </h5>
              </div>
              <div className="mt-2 flex items-center gap-1 text-[10px] text-slate-500 dark:text-slate-400">
                <GraduationCap className="w-3 h-3 text-amber-500 shrink-0" />
                <span className="truncate">{reel.institutionalSource?.instructor || reel.university}</span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Floating Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed bottom-6 z-50 px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-full shadow-xl border border-slate-700 flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
