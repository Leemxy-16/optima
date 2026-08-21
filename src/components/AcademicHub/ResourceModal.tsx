import React, { useState } from 'react';
import { 
  X, 
  ThumbsUp, 
  Bookmark, 
  Share2, 
  Download, 
  CheckCircle2, 
  MessageSquare, 
  Sparkles, 
  ArrowUpRight, 
  Eye, 
  Send,
  HelpCircle,
  FileText,
  AlertCircle,
  Bot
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

  if (!resource) return null;

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    onAddComment(resource.id, commentInput.trim());
    setCommentInput('');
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
        className={`w-full max-w-4xl max-h-[92vh] flex flex-col rounded-2xl shadow-2xl border overflow-hidden ${
          accessibility.highContrast 
            ? 'bg-black text-white border-2 border-white' 
            : 'bg-white text-slate-900 border-slate-200 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-800'
        }`}
      >
        {/* Modal Header */}
        <div className="p-4 sm:p-6 border-b border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4 bg-slate-50/50 dark:bg-slate-850/50">
          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md text-xs font-black bg-indigo-600 text-white">
                {resource.courseCode}
              </span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200 uppercase">
                {resource.resourceType.replace('_', ' ')}
              </span>
              <div className="flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{resource.verification.verificationBadge} ({resource.verification.qualityScore}%)</span>
              </div>
            </div>
            <h2 id="modal-resource-title" className="text-xl sm:text-2xl font-black text-slate-900 dark:text-slate-100 mt-1">
              {resource.title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {resource.courseTitle} • {resource.university} • Posted by {resource.author.name} ({resource.author.major})
            </p>
          </div>

          <button
            id="close-resource-modal-btn"
            onClick={onClose}
            className="p-2 rounded-xl border border-slate-300 text-slate-600 hover:bg-slate-200 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 shrink-0"
            aria-label="Close reading view"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1 text-sm leading-relaxed">
          
          {/* AI Verification Scorecard */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-50/70 to-emerald-50/70 dark:from-slate-800 dark:to-slate-850 border border-indigo-100 dark:border-slate-700">
            <div className="flex items-center justify-between font-bold text-xs text-indigo-900 dark:text-indigo-300 mb-2">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                AI Rigor & Quality Verification Audit
              </span>
              <span className="text-emerald-700 dark:text-emerald-400">Verified: {resource.verification.verifiedAt || 'Recent'}</span>
            </div>
            
            <div className="grid grid-cols-3 gap-2 text-center text-xs mb-3">
              <div className="p-2 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-slate-200/60 dark:border-slate-700">
                <span className="text-[10px] text-slate-500 block uppercase font-bold">Academic Rigor</span>
                <span className="font-extrabold text-sm text-indigo-600 dark:text-indigo-400">{resource.verification.rigorScore}%</span>
              </div>
              <div className="p-2 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-slate-200/60 dark:border-slate-700">
                <span className="text-[10px] text-slate-500 block uppercase font-bold">Clarity & Pedagogic</span>
                <span className="font-extrabold text-sm text-emerald-600 dark:text-emerald-400">{resource.verification.clarityScore}%</span>
              </div>
              <div className="p-2 rounded-lg bg-white/80 dark:bg-slate-900/80 border border-slate-200/60 dark:border-slate-700">
                <span className="text-[10px] text-slate-500 block uppercase font-bold">Overall Quality</span>
                <span className="font-extrabold text-sm text-purple-600 dark:text-purple-400">{resource.verification.qualityScore}/100</span>
              </div>
            </div>

            <p className="text-xs text-slate-700 dark:text-slate-300 italic">
              "{resource.verification.summary}"
            </p>

            <div className="mt-2 flex flex-wrap gap-2 text-[11px]">
              {resource.verification.strengths.map((str, i) => (
                <span key={i} className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-200 font-medium">
                  ✓ {str}
                </span>
              ))}
            </div>
          </div>

          {/* Industry Modernization Callout */}
          {resource.modernIndustryLink && (
            <div className="p-4 rounded-xl bg-slate-900 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-400 uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Curriculum Modernization Bridge</span>
                </div>
                <p className="text-xs text-slate-300 mt-0.5">
                  <span className="text-slate-400">Legacy Syllabus:</span> {resource.modernIndustryLink.topic} <br />
                  <span className="text-indigo-300 font-semibold">2026 Industry Standard:</span> {resource.modernIndustryLink.modernEquivalent}
                </p>
              </div>
              <button
                onClick={() => {
                  onClose();
                  onAskAIAboutResource(resource);
                }}
                className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1 shrink-0"
              >
                <Bot className="w-3.5 h-3.5" />
                <span>Explain in Modern Stack</span>
              </button>
            </div>
          )}

          {/* Diagram Display & Screen Reader Alt-Text Inspector */}
          {resource.diagrams && resource.diagrams.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                  <Eye className="w-4 h-4 text-indigo-600" />
                  <span>Technical Diagram & Structural Schematics</span>
                </h3>
                <button
                  onClick={() => onInspectDiagram(resource.diagrams![0], resource.title)}
                  className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1 dark:text-indigo-400"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Inspect WCAG 2.2 Alt-Text & Flow</span>
                </button>
              </div>

              {!accessibility.dataSaverMode ? (
                <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800">
                  <img
                    src={resource.diagrams[0].imageUrl}
                    alt={resource.diagrams[0].altText}
                    referrerPolicy="no-referrer"
                    className="w-full max-h-80 object-contain mx-auto bg-slate-950"
                  />
                  <div className="p-3 bg-slate-50 dark:bg-slate-800 border-t border-slate-200 dark:border-slate-700 text-xs">
                    <p className="text-slate-700 dark:text-slate-300 font-medium">
                      <span className="font-bold text-slate-900 dark:text-slate-100">Screen Reader Alt Text:</span> {resource.diagrams[0].altText}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl border border-dashed border-emerald-500 bg-emerald-950/20 text-xs text-emerald-200">
                  <p className="font-bold">Data Saver Mode: Diagram image suppressed to save bandwidth.</p>
                  <p className="mt-1 font-mono text-[11px] bg-slate-900 p-2 rounded text-emerald-400 whitespace-pre">
                    {resource.diagrams[0].asciiStructure || resource.diagrams[0].altText}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Full Markdown / LaTeX Content Section */}
          <div className="p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-850/50 prose prose-slate dark:prose-invert max-w-none text-xs sm:text-sm">
            <div className="whitespace-pre-wrap font-sans text-slate-800 dark:text-slate-200 space-y-4">
              {resource.content}
            </div>
          </div>

          {/* Comments & Peer Discussions */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-indigo-600" />
              <span>Peer Discussions ({resource.comments.length})</span>
            </h3>

            {/* Comment form */}
            <form onSubmit={handleCommentSubmit} className="flex gap-2">
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder="Ask a question or add a clarification..."
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                className="px-3 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center gap-1 shadow-sm"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Comment</span>
              </button>
            </form>

            {/* Comments List */}
            {resource.comments.map((comment) => (
              <div key={comment.id} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60 text-xs">
                <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <img
                      src={comment.author.avatar}
                      alt={comment.author.name}
                      referrerPolicy="no-referrer"
                      className="w-5 h-5 rounded-full object-cover"
                    />
                    <span className="font-bold text-slate-800 dark:text-slate-200">{comment.author.name}</span>
                    <span className="text-[10px]">({comment.author.university})</span>
                  </div>
                  <span className="text-[10px]">{comment.timestamp}</span>
                </div>
                <p className="mt-1.5 text-slate-700 dark:text-slate-300">{comment.content}</p>
              </div>
            ))}
          </div>

        </div>

        {/* Modal Footer Controls */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-850/80 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => onToggleUpvote(resource.id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold transition-colors ${
                resource.hasUpvoted
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-200'
              }`}
            >
              <ThumbsUp className="w-3.5 h-3.5" />
              <span>{resource.upvotes} Upvotes</span>
            </button>

            <button
              onClick={() => onToggleBookmark(resource.id)}
              className="p-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              aria-label="Bookmark"
            >
              <Bookmark className={`w-4 h-4 ${resource.isBookmarked ? 'fill-indigo-600 text-indigo-600' : ''}`} />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onClose();
                onAskAIAboutResource(resource);
              }}
              className="px-3 py-1.5 rounded-lg bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs font-bold flex items-center gap-1 hover:bg-indigo-100"
            >
              <Bot className="w-3.5 h-3.5" />
              <span>Ask AI Tutor to Explain</span>
            </button>

            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 text-xs font-bold"
            >
              Close
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
