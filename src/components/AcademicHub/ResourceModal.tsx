import React, { useState, useEffect } from 'react';
import { 
  X, 
  ThumbsUp, 
  Bookmark, 
  Download, 
  CheckCircle2, 
  MessageSquare, 
  Sparkles, 
  Eye, 
  Send,
  HelpCircle,
  FileText,
  Volume2,
  VolumeX,
  Play,
  Pause,
  RotateCcw,
  BookOpen,
  Share2,
  Check,
  Bot,
  Video,
  GraduationCap,
  Clock,
  ExternalLink,
  Layers
} from 'lucide-react';
import { AcademicResource, AccessibilitySettings } from '../../types';

interface ResourceModalProps {
  resource: AcademicResource | null;
  onClose: () => void;
  onToggleBookmark: (id: string) => void;
  onToggleUpvote: (id: string) => void;
  onInspectDiagram: (diagram: any, title: string) => void;
  onAskAIAboutResource: (resource: AcademicResource) => void;
  onAddComment: (resourceId: string, commentText: string) => void;
  accessibility: AccessibilitySettings;
}

export const ResourceModal: React.FC<ResourceModalProps> = ({
  resource,
  onClose,
  onToggleBookmark,
  onToggleUpvote,
  onInspectDiagram,
  onAskAIAboutResource,
  onAddComment,
  accessibility,
}) => {
  const [commentInput, setCommentInput] = useState('');
  const [activeTab, setActiveTab] = useState<'video' | 'content' | 'quiz' | 'notes'>('content');
  const [currentTimestampSeconds, setCurrentTimestampSeconds] = useState<number>(0);
  
  // TTS State
  const [isPlayingTTS, setIsPlayingTTS] = useState(false);
  const [ttsRate, setTtsRate] = useState<number>(1.0);

  // Set default tab to video if videoUrl exists
  useEffect(() => {
    if (resource?.videoUrl) {
      setActiveTab('video');
    } else {
      setActiveTab('content');
    }
  }, [resource?.id, resource?.videoUrl]);

  // Quiz State
  const [quizQuestions, setQuizQuestions] = useState<any[]>([
    {
      id: 1,
      question: 'Which invariant guarantees that a Raft leader never overwrites its own log entries?',
      options: [
        'Election Safety (At most one leader per term)',
        'Leader Append-Only (Leader only appends new entries)',
        'Log Matching Property',
        'State Machine Safety'
      ],
      correctIndex: 1,
      explanation: 'In Raft, a leader never overwrites or truncates its own log entries; it only appends new entries.'
    },
    {
      id: 2,
      question: 'What is the minimum quorum size required to elect a leader in a 5-node cluster?',
      options: ['2 nodes', '3 nodes', '4 nodes', '5 nodes'],
      correctIndex: 1,
      explanation: 'Majority quorum is floor(N/2) + 1 = floor(5/2) + 1 = 3 nodes.'
    },
    {
      id: 3,
      question: 'In ε-δ limit proofs, what determines the choice of δ?',
      options: [
        'δ is chosen independently of ε',
        'δ must be chosen such that 0 < |x - c| < δ guarantees |f(x) - L| < ε',
        'δ is always equal to 1/ε',
        'δ is fixed to 0.001'
      ],
      correctIndex: 1,
      explanation: 'By the formal Cauchy definition, δ is constructed as a function of the arbitrary challenge ε > 0.'
    }
  ]);
  const [userAnswers, setUserAnswers] = useState<{ [qId: number]: number }>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // User Margin Notes State
  const [userNotes, setUserNotes] = useState<string[]>([
    'Key exam takeaway: Remember to check quorum size floor(N/2)+1.',
    'Review the Raft paper Section 5.2 before the midterm!'
  ]);
  const [newNoteText, setNewNoteText] = useState('');
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  // Stop TTS on unmount or close
  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!resource) return null;

  const handleToggleTTS = () => {
    if (!('speechSynthesis' in window)) {
      alert('Speech synthesis is not supported in this browser.');
      return;
    }

    if (isPlayingTTS) {
      window.speechSynthesis.cancel();
      setIsPlayingTTS(false);
    } else {
      window.speechSynthesis.cancel();
      const textToRead = `${resource.title}. Course: ${resource.courseCode}. Summary: ${resource.summary}. Content: ${resource.content.slice(0, 500)}`;
      const utterance = new SpeechSynthesisUtterance(textToRead);
      utterance.rate = ttsRate;
      utterance.onend = () => setIsPlayingTTS(false);
      utterance.onerror = () => setIsPlayingTTS(false);
      window.speechSynthesis.speak(utterance);
      setIsPlayingTTS(true);
    }
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    onAddComment(resource.id, commentInput.trim());
    setCommentInput('');
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;
    setUserNotes(prev => [...prev, newNoteText.trim()]);
    setNewNoteText('');
  };

  const handleExportMarkdown = () => {
    const mdContent = `# ${resource.title}\n\n**Course:** ${resource.courseCode} - ${resource.courseTitle}\n**University:** ${resource.university}\n**Author:** ${resource.author.name}\n**Peer Score:** ${resource.verification.qualityScore}%\n${resource.videoUrl ? `**Video Lecture:** ${resource.videoUrl}\n` : ''}\n## Summary\n${resource.summary}\n\n## Content\n${resource.content}\n\n## Personal Study Notes\n${userNotes.map(n => `- ${n}`).join('\n')}`;
    
    const blob = new Blob([mdContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${resource.courseCode}_${resource.title.replace(/\s+/g, '_')}_StudyGuide.md`;
    a.click();
    URL.revokeObjectURL(url);
    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 2500);
  };

  const calculateScore = () => {
    let correct = 0;
    quizQuestions.forEach(q => {
      if (userAnswers[q.id] === q.correctIndex) correct++;
    });
    return correct;
  };

  // Helper to format embed url with timestamp
  const getEmbedVideoUrl = (url: string, seconds: number) => {
    let cleanUrl = url;
    if (cleanUrl.includes('youtube.com/watch?v=')) {
      const vidId = cleanUrl.split('v=')[1]?.split('&')[0];
      cleanUrl = `https://www.youtube.com/embed/${vidId}`;
    } else if (cleanUrl.includes('youtu.be/')) {
      const vidId = cleanUrl.split('youtu.be/')[1]?.split('?')[0];
      cleanUrl = `https://www.youtube.com/embed/${vidId}`;
    }
    const separator = cleanUrl.includes('?') ? '&' : '?';
    return seconds > 0 ? `${cleanUrl}${separator}start=${seconds}&autoplay=1` : cleanUrl;
  };

  return (
    <div
      id="academic-resource-modal-overlay"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-resource-title"
    >
      <div 
        className={`w-full max-w-4xl max-h-[92vh] flex flex-col rounded-xl shadow-2xl border overflow-hidden ${
          accessibility.highContrast 
            ? 'bg-black text-white border-2 border-white' 
            : 'bg-white text-slate-900 border-slate-200 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-800'
        }`}
      >
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-3 bg-slate-50/70 dark:bg-slate-850/70">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900">
                {resource.courseCode}
              </span>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 uppercase">
                {resource.resourceType.replace('_', ' ')}
              </span>
              {resource.isInstitutionalOER && (
                <div className="flex items-center gap-1 text-[11px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/80 px-2 py-0.5 rounded border border-amber-300 dark:border-amber-700">
                  <GraduationCap className="w-3.5 h-3.5" />
                  <span>{resource.institutionalSource?.name || 'Institutional OER'}</span>
                </div>
              )}
              <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800">
                <CheckCircle2 className="w-3 h-3" />
                <span>{resource.verification.verificationBadge} ({resource.verification.qualityScore}%)</span>
              </div>
            </div>

            <h2 id="modal-resource-title" className="text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 mt-1">
              {resource.title}
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{resource.courseTitle}</span>
              <span>•</span>
              <span>{resource.university}</span>
              {resource.institutionalSource?.instructor && (
                <>
                  <span>•</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{resource.institutionalSource.instructor}</span>
                </>
              )}
              {resource.institutionalSource?.officialUrl && (
                <a 
                  href={resource.institutionalSource.officialUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:underline font-semibold"
                >
                  <span>Official Courseware Portal</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>

          <button
            id="close-resource-modal-btn"
            onClick={() => {
              if ('speechSynthesis' in window) window.speechSynthesis.cancel();
              onClose();
            }}
            className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 shrink-0"
            aria-label="Close reading view"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Interactive Sub-Nav Bar (Video vs Document vs Quiz vs Margin Notes) */}
        <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900 text-xs">
          <div className="flex items-center gap-1.5">
            {resource.videoUrl && (
              <button
                onClick={() => setActiveTab('video')}
                className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                  activeTab === 'video'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                <Video className="w-3.5 h-3.5" />
                <span>Video Lecture & Chapters {resource.videoDuration ? `(${resource.videoDuration})` : ''}</span>
              </button>
            )}

            <button
              onClick={() => setActiveTab('content')}
              className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                activeTab === 'content'
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Full Study Notes & Proofs</span>
            </button>

            <button
              onClick={() => setActiveTab('quiz')}
              className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                activeTab === 'quiz'
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Self-Check Quiz ({quizQuestions.length})</span>
            </button>

            <button
              onClick={() => setActiveTab('notes')}
              className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                activeTab === 'notes'
                  ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Personal Margin Notes ({userNotes.length})</span>
            </button>
          </div>

          {/* Interactive Tools: Audio Lecture Player & Export */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleToggleTTS}
              className={`px-2 py-1 rounded border text-xs font-medium flex items-center gap-1.5 transition-colors ${
                isPlayingTTS
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300'
              }`}
              title="Listen with browser Web Speech Synthesis"
            >
              {isPlayingTTS ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{isPlayingTTS ? 'Stop Audio' : 'Read Aloud'}</span>
            </button>

            <button
              onClick={handleExportMarkdown}
              className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1 text-xs font-medium"
              title="Download formatted study sheet"
            >
              {downloadSuccess ? <Check className="w-3 h-3 text-emerald-600" /> : <Download className="w-3 h-3" />}
              <span>{downloadSuccess ? 'Exported!' : 'Export MD'}</span>
            </button>
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-5 flex-1 text-xs sm:text-sm leading-relaxed">
          
          {/* TAB 0: VIDEO LECTURE & INTERACTIVE CHAPTERS VIEW */}
          {activeTab === 'video' && resource.videoUrl && (
            <div className="space-y-4">
              {/* Embedded Video Player */}
              <div className="rounded-xl overflow-hidden border border-slate-300 dark:border-slate-800 shadow-md bg-black aspect-video relative">
                <iframe
                  src={getEmbedVideoUrl(resource.videoUrl, currentTimestampSeconds)}
                  title={resource.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              </div>

              {/* Video Timestamps & Lecture Chapters */}
              {resource.videoTimestamps && resource.videoTimestamps.length > 0 && (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-xs text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-rose-600" />
                      <span>Interactive Lecture Chapters & Proof Breakpoints ({resource.videoTimestamps.length})</span>
                    </h3>
                    <span className="text-[11px] text-slate-500 font-mono">Click chapter to jump</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {resource.videoTimestamps.map((ts, idx) => {
                      const isCurrent = currentTimestampSeconds === ts.seconds;
                      return (
                        <button
                          key={idx}
                          onClick={() => setCurrentTimestampSeconds(ts.seconds)}
                          className={`p-2.5 rounded-lg border text-left flex items-start gap-2.5 transition-all ${
                            isCurrent
                              ? 'bg-rose-50 border-rose-500 dark:bg-rose-950/60 dark:border-rose-700 shadow-xs'
                              : 'bg-white border-slate-200 hover:border-rose-300 dark:bg-slate-900 dark:border-slate-800 dark:hover:border-slate-700'
                          }`}
                        >
                          <div className={`px-1.5 py-0.5 rounded font-mono font-bold text-[11px] shrink-0 ${
                            isCurrent 
                              ? 'bg-rose-600 text-white' 
                              : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200'
                          }`}>
                            {ts.time}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-semibold text-slate-900 dark:text-slate-100 text-xs truncate">
                              {ts.title}
                            </div>
                            {ts.summary && (
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                                {ts.summary}
                              </p>
                            )}
                          </div>
                          <Play className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Fast Courseware Info & Synthesis */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-1.5">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-xs text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Lecture Synthesis & Syllabus Connection</span>
                  </h4>
                  {resource.institutionalSource?.license && (
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200">
                      License: {resource.institutionalSource.license}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {resource.summary}
                </p>
                {resource.modernIndustryLink && (
                  <div className="pt-2 mt-2 border-t border-slate-200 dark:border-slate-700 flex items-center gap-2 text-xs">
                    <span className="font-bold text-indigo-900 dark:text-indigo-300">Modern Industry Application:</span>
                    <span className="text-slate-800 dark:text-slate-200">{resource.modernIndustryLink.modernEquivalent}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 1: DOCUMENT & PROOF VIEW */}
          {activeTab === 'content' && (
            <>
              {/* AI Verification Scorecard */}
              <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                <div className="flex items-center justify-between font-bold text-xs text-slate-900 dark:text-slate-100 mb-2">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-slate-700 dark:text-slate-300" />
                    AI Academic Rigor & Quality Audit
                  </span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-mono text-[11px]">
                    Score: {resource.verification.qualityScore}/100
                  </span>
                </div>
                
                <div className="grid grid-cols-3 gap-2 text-center text-xs mb-2">
                  <div className="p-2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 block uppercase font-mono">Academic Rigor</span>
                    <span className="font-bold text-xs text-slate-900 dark:text-slate-100">{resource.verification.rigorScore}%</span>
                  </div>
                  <div className="p-2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 block uppercase font-mono">Pedagogic Clarity</span>
                    <span className="font-bold text-xs text-slate-900 dark:text-slate-100">{resource.verification.clarityScore}%</span>
                  </div>
                  <div className="p-2 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 block uppercase font-mono">Verified Tier</span>
                    <span className="font-bold text-xs text-emerald-700 dark:text-emerald-400">Tier A</span>
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-300 italic">
                  "{resource.verification.summary}"
                </p>
              </div>

              {/* Diagram Display */}
              {resource.diagrams && resource.diagrams.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-xs text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                      <Eye className="w-3.5 h-3.5" />
                      <span>Technical Diagram & Structural Schematics</span>
                    </h3>
                    <button
                      onClick={() => {
                        onClose();
                        onInspectDiagram(resource.diagrams![0], resource.title);
                      }}
                      className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1 dark:text-blue-400"
                    >
                      <Eye className="w-3 h-3" />
                      <span>Inspect WCAG 2.2 Alt-Text</span>
                    </button>
                  </div>

                  <div className="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-950">
                    <img
                      src={resource.diagrams[0].imageUrl}
                      alt={resource.diagrams[0].altText}
                      referrerPolicy="no-referrer"
                      className="w-full max-h-64 object-contain mx-auto"
                    />
                    <div className="p-2.5 bg-slate-900 border-t border-slate-800 text-xs">
                      <p className="text-slate-300 font-mono text-[11px]">
                        <span className="text-emerald-400 font-bold">Alt-Text:</span> {resource.diagrams[0].altText}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Full Content */}
              <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs sm:text-sm">
                <div className="whitespace-pre-wrap font-sans text-slate-800 dark:text-slate-200 space-y-3 leading-relaxed">
                  {resource.content}
                </div>
              </div>

              {/* Comments Section */}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <h3 className="font-bold text-xs text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Peer Discussion ({resource.comments.length})</span>
                </h3>

                <form onSubmit={handleCommentSubmit} className="flex gap-2">
                  <input
                    type="text"
                    value={commentInput}
                    onChange={(e) => setCommentInput(e.target.value)}
                    placeholder="Ask a clarifying question or add a proof caveat..."
                    className="flex-1 px-3 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900 text-xs font-semibold flex items-center gap-1"
                  >
                    <Send className="w-3 h-3" />
                    <span>Post</span>
                  </button>
                </form>

                {resource.comments.map((comment) => (
                  <div key={comment.id} className="p-2.5 rounded bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-xs">
                    <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-[11px]">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{comment.author.name}</span>
                      <span>{comment.timestamp}</span>
                    </div>
                    <p className="mt-1 text-slate-700 dark:text-slate-300">{comment.content}</p>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* TAB 2: INTERACTIVE PRACTICE QUIZ */}
          {activeTab === 'quiz' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-xs text-slate-900 dark:text-slate-100">
                    Self-Test Comprehension Check
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Test your understanding of invariants, quorum bounds, and proof structures.
                  </p>
                </div>
                {quizSubmitted && (
                  <div className="px-3 py-1 rounded bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-mono font-bold text-xs border border-emerald-300">
                    Score: {calculateScore()} / {quizQuestions.length} ({Math.round((calculateScore()/quizQuestions.length)*100)}%)
                  </div>
                )}
              </div>

              <div className="space-y-3">
                {quizQuestions.map((q, idx) => {
                  const selected = userAnswers[q.id];
                  const isCorrect = selected === q.correctIndex;

                  return (
                    <div 
                      key={q.id}
                      className="p-3.5 rounded-lg border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 space-y-2.5 text-xs"
                    >
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {idx + 1}. {q.question}
                      </div>

                      <div className="space-y-1.5">
                        {q.options.map((opt: string, optIdx: number) => {
                          const isOptionSelected = selected === optIdx;
                          let optionStyle = 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200';

                          if (quizSubmitted) {
                            if (optIdx === q.correctIndex) {
                              optionStyle = 'border-emerald-500 bg-emerald-50 text-emerald-900 dark:bg-emerald-950 dark:text-emerald-200 font-semibold';
                            } else if (isOptionSelected && !isCorrect) {
                              optionStyle = 'border-red-400 bg-red-50 text-red-900 dark:bg-red-950 dark:text-red-200';
                            }
                          } else if (isOptionSelected) {
                            optionStyle = 'border-slate-900 bg-slate-100 dark:border-slate-100 dark:bg-slate-700 font-bold';
                          }

                          return (
                            <button
                              key={optIdx}
                              onClick={() => {
                                if (quizSubmitted) return;
                                setUserAnswers(prev => ({ ...prev, [q.id]: optIdx }));
                              }}
                              className={`w-full text-left p-2 rounded border transition-colors text-xs flex items-center justify-between ${optionStyle}`}
                            >
                              <span>{opt}</span>
                              {quizSubmitted && optIdx === q.correctIndex && (
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 ml-2" />
                              )}
                            </button>
                          );
                        })}
                      </div>

                      {quizSubmitted && (
                        <div className="p-2 rounded bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] text-slate-600 dark:text-slate-300">
                          <span className="font-bold text-slate-900 dark:text-slate-100 block mb-0.5">Explanation:</span>
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => {
                    setUserAnswers({});
                    setQuizSubmitted(false);
                  }}
                  className="px-3 py-1.5 rounded border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Reset Answers
                </button>

                <button
                  onClick={() => setQuizSubmitted(true)}
                  disabled={Object.keys(userAnswers).length < quizQuestions.length}
                  className="px-4 py-1.5 rounded bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900 text-xs font-bold disabled:opacity-50"
                >
                  Submit & Check Results
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: PERSONAL STUDY MARGIN NOTES */}
          {activeTab === 'notes' && (
            <div className="space-y-4">
              <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
                <h3 className="font-bold text-xs text-slate-900 dark:text-slate-100">
                  Your Personal Study Annotations
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Notes are stored during your study session and included in Markdown study guide exports.
                </p>
              </div>

              <form onSubmit={handleAddNote} className="flex gap-2">
                <input
                  type="text"
                  value={newNoteText}
                  onChange={(e) => setNewNoteText(e.target.value)}
                  placeholder="e.g. Invariant #3 is tested heavily in Problem 4 of the final exam..."
                  className="flex-1 px-3 py-1.5 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded bg-slate-900 hover:bg-slate-800 text-white dark:bg-slate-100 dark:text-slate-900 text-xs font-semibold"
                >
                  Add Note
                </button>
              </form>

              <div className="space-y-2">
                {userNotes.map((note, idx) => (
                  <div 
                    key={idx}
                    className="p-3 rounded-lg border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 flex items-start justify-between gap-2 text-xs"
                  >
                    <span className="text-slate-800 dark:text-slate-200">• {note}</span>
                    <button
                      onClick={() => setUserNotes(prev => prev.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-red-600 text-[10px]"
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer Controls */}
        <div className="p-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-850/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => onToggleUpvote(resource.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded border text-xs font-semibold transition-colors ${
                resource.hasUpvoted
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200'
              }`}
            >
              <ThumbsUp className="w-3.5 h-3.5" />
              <span>{resource.upvotes} Upvotes</span>
            </button>

            <button
              onClick={() => onToggleBookmark(resource.id)}
              className="p-1.5 rounded border border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              aria-label="Bookmark"
            >
              <Bookmark className={`w-3.5 h-3.5 ${resource.isBookmarked ? 'fill-current' : ''}`} />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                onClose();
                onAskAIAboutResource(resource);
              }}
              className="px-3 py-1.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center gap-1.5"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Explain in AI Theory Tutor</span>
            </button>

            <button
              onClick={() => {
                if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                onClose();
              }}
              className="px-3.5 py-1.5 rounded bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 text-xs font-semibold"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
