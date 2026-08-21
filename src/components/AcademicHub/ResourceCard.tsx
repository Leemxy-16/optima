import React from 'react';
import { 
  ThumbsUp, 
  MessageSquare, 
  Bookmark, 
  CheckCircle2, 
  Eye, 
  ArrowUpRight, 
  FileText, 
  Layers,
  HelpCircle,
  Code2,
  GitBranch,
  Video,
  Play,
  GraduationCap,
  Sparkles,
  Clock
} from 'lucide-react';
import { AcademicResource, AccessibilitySettings } from '../../types';

interface ResourceCardProps {
  resource: AcademicResource;
  onOpenResource: (resource: AcademicResource) => void;
  onToggleBookmark: (id: string) => void;
  onToggleUpvote: (id: string) => void;
  onInspectDiagram: (diagram: any, title: string) => void;
  onAskAIAboutResource: (resource: AcademicResource) => void;
  accessibility: AccessibilitySettings;
  onWatchReel?: (resource: AcademicResource) => void;
}

export const ResourceCard: React.FC<ResourceCardProps> = ({
  resource,
  onOpenResource,
  onToggleBookmark,
  onToggleUpvote,
  onInspectDiagram,
  onAskAIAboutResource,
  accessibility,
  onWatchReel,
}) => {
  const getTypeBadge = () => {
    switch (resource.resourceType) {
      case 'video_lecture':
        return { label: 'Video Lecture', icon: Video, bg: 'bg-rose-50 text-rose-800 border-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-800' };
      case 'open_courseware':
        return { label: 'Open Courseware (OER)', icon: GraduationCap, bg: 'bg-indigo-50 text-indigo-800 border-indigo-200 dark:bg-indigo-950/60 dark:text-indigo-300 dark:border-indigo-800' };
      case 'notes':
        return { label: 'Lecture Notes', icon: FileText, bg: 'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700' };
      case 'exam_question':
        return { label: 'Exam Solution', icon: HelpCircle, bg: 'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700' };
      case 'cheatsheet':
        return { label: 'Reference Sheet', icon: Layers, bg: 'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700' };
      case 'lab_solution':
        return { label: 'Lab & Code', icon: Code2, bg: 'bg-slate-100 text-slate-800 border-slate-300 dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700' };
      default:
        return { label: 'Academic Resource', icon: FileText, bg: 'bg-slate-100 text-slate-800 border-slate-200 dark:bg-slate-800 dark:text-slate-200' };
    }
  };

  const typeConfig = getTypeBadge();
  const TypeIcon = typeConfig.icon;

  return (
    <article
      id={`academic-resource-card-${resource.id}`}
      className={`p-4 sm:p-5 rounded-lg border transition-colors ${
        accessibility.highContrast
          ? 'bg-black text-white border-2 border-white'
          : 'bg-white border-slate-200 text-slate-900 shadow-xs hover:border-slate-300 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-100 dark:hover:border-slate-700'
      }`}
      aria-labelledby={`resource-title-${resource.id}`}
    >
      {/* Top Header: Course Pill, Type Badge, Verification Badge & Bookmarks */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-slate-100 dark:border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          {/* Course Code badge */}
          <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900">
            {resource.courseCode}
          </span>

          {/* Resource Type */}
          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium border ${typeConfig.bg}`}>
            <TypeIcon className="w-3 h-3" />
            <span>{typeConfig.label}</span>
          </span>

          {/* Video Duration Badge */}
          {resource.videoDuration && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800">
              <Clock className="w-3 h-3" />
              <span>{resource.videoDuration}</span>
            </span>
          )}

          {/* Institutional OER Badge (MIT OCW, Harvard, etc.) */}
          {resource.isInstitutionalOER && resource.institutionalSource && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-900 border border-amber-300 dark:bg-amber-950/70 dark:text-amber-200 dark:border-amber-700">
              <GraduationCap className="w-3 h-3 text-amber-700 dark:text-amber-300" />
              <span>{resource.institutionalSource.badge}</span>
            </span>
          )}

          {/* Difficulty Level */}
          <span className="text-[11px] text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/80 px-2 py-0.5 rounded border border-slate-200/60 dark:border-slate-700/60">
            {resource.difficultyLevel}
          </span>
        </div>

        {/* Peer Verification Badge & Bookmark */}
        <div className="flex items-center gap-2">
          {resource.verification && (
            <div 
              className="flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800"
              title={`Peer-Review Score: ${resource.verification.qualityScore}/100 • Rigor: ${resource.verification.rigorScore}%`}
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
              <span>{resource.verification.verificationBadge}</span>
              <span className="font-mono text-[10px]">({resource.verification.qualityScore}%)</span>
            </div>
          )}

          <button
            id={`bookmark-btn-${resource.id}`}
            onClick={() => onToggleBookmark(resource.id)}
            className={`p-1 rounded border transition-colors ${
              resource.isBookmarked
                ? 'bg-slate-100 text-slate-900 border-slate-300 dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700'
                : 'text-slate-400 hover:text-slate-700 border-transparent hover:border-slate-200 dark:hover:text-slate-200'
            }`}
            aria-label={resource.isBookmarked ? 'Remove bookmark' : 'Bookmark this resource'}
          >
            <Bookmark className={`w-3.5 h-3.5 ${resource.isBookmarked ? 'fill-slate-900 dark:fill-slate-100' : ''}`} />
          </button>
        </div>
      </div>

      {/* Main Title & Course Name */}
      <div className="mt-2.5">
        <h3 
          id={`resource-title-${resource.id}`}
          onClick={() => onOpenResource(resource)}
          className="text-base font-semibold text-slate-900 dark:text-slate-100 hover:underline cursor-pointer transition-colors leading-snug flex items-start gap-1.5"
        >
          {resource.videoUrl && (
            <Play className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0 mt-1 fill-rose-600 dark:fill-rose-400" />
          )}
          <span>{resource.title}</span>
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 flex flex-wrap items-center gap-1.5">
          <span>{resource.courseTitle}</span>
          <span>•</span>
          <span className="font-medium text-slate-700 dark:text-slate-300">{resource.university}</span>
          {resource.institutionalSource?.instructor && (
            <>
              <span>•</span>
              <span className="italic text-slate-600 dark:text-slate-400">{resource.institutionalSource.instructor}</span>
            </>
          )}
        </p>
      </div>

      {/* Summary Content */}
      <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 line-clamp-2 leading-relaxed font-normal">
        {resource.summary}
      </p>

      {/* Video Chapter Preview Bar (if videoTimestamps available) */}
      {resource.videoTimestamps && resource.videoTimestamps.length > 0 && (
        <div className="mt-2.5 p-2 rounded-md bg-rose-50/70 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/60 flex flex-wrap items-center gap-2 text-xs">
          <span className="text-[11px] font-semibold text-rose-800 dark:text-rose-300 flex items-center gap-1">
            <Video className="w-3 h-3" />
            <span>Key Video Chapters ({resource.videoTimestamps.length}):</span>
          </span>
          <div className="flex flex-wrap gap-1">
            {resource.videoTimestamps.slice(0, 3).map((ch, idx) => (
              <span 
                key={idx} 
                onClick={() => onOpenResource(resource)}
                className="px-1.5 py-0.5 rounded bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-800 text-[10px] font-mono text-slate-700 dark:text-slate-300 cursor-pointer hover:border-rose-400"
              >
                {ch.time} {ch.title.split('&')[0].trim()}
              </span>
            ))}
            {resource.videoTimestamps.length > 3 && (
              <span className="text-[10px] text-rose-600 dark:text-rose-400 font-medium">
                +{resource.videoTimestamps.length - 3} more
              </span>
            )}
          </div>
        </div>
      )}

      {/* Industry Bridge Box */}
      {resource.modernIndustryLink && (
        <div className="mt-2.5 p-2 rounded-md bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <GitBranch className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400 shrink-0" />
            <span className="font-medium text-slate-600 dark:text-slate-400 truncate">
              Industry Standard:
            </span>
            <span className="text-slate-900 dark:text-slate-100 font-semibold truncate font-mono text-[11px]">
              {resource.modernIndustryLink.modernEquivalent}
            </span>
          </div>
          <button
            onClick={() => onAskAIAboutResource(resource)}
            className="text-[11px] font-semibold text-blue-600 hover:underline shrink-0 flex items-center gap-0.5 dark:text-blue-400"
          >
            <span>Analyze</span>
            <ArrowUpRight className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Diagram Thumbnail & WCAG Alt-Text */}
      {resource.diagrams && resource.diagrams.length > 0 && !accessibility.dataSaverMode && (
        <div className="mt-2.5 relative rounded-md overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 max-h-44 group">
          <img
            src={resource.diagrams[0].imageUrl}
            alt={resource.diagrams[0].altText}
            referrerPolicy="no-referrer"
            className="w-full h-40 object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-slate-950/70 flex items-end p-2.5 justify-between">
            <p className="text-[11px] text-white line-clamp-1 max-w-[70%] font-medium">
              Alt: {resource.diagrams[0].altText}
            </p>
            <button
              id={`inspect-diagram-btn-${resource.id}`}
              onClick={() => onInspectDiagram(resource.diagrams![0], resource.title)}
              className="px-2 py-1 rounded bg-white text-slate-900 font-semibold text-[11px] flex items-center gap-1 shadow-xs hover:bg-slate-100"
              aria-label="Inspect diagram WCAG accessible alt-text and structure"
            >
              <Eye className="w-3 h-3 text-slate-700" />
              <span>WCAG Audit</span>
            </button>
          </div>
        </div>
      )}

      {/* Tags */}
      <div className="flex flex-wrap gap-1 mt-2.5">
        {resource.tags.slice(0, 5).map((tag, idx) => (
          <span 
            key={idx}
            className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200/60 dark:border-slate-700/60"
          >
            {tag}
          </span>
        ))}
      </div>

      {/* Footer: Author information & Actions */}
      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs">
        {/* Author */}
        <div className="flex items-center gap-2">
          <img
            src={resource.author.avatar}
            alt={resource.author.name}
            referrerPolicy="no-referrer"
            className="w-5 h-5 rounded-full object-cover border border-slate-300 dark:border-slate-700"
          />
          <span className="font-medium text-slate-800 dark:text-slate-200 text-xs">
            {resource.author.name}
          </span>
          <span className="text-slate-400 text-[11px]">• {resource.author.year}</span>
        </div>

        {/* Actions: Upvotes, Comments, Read/Watch */}
        <div className="flex items-center gap-1.5">
          <button
            id={`upvote-btn-${resource.id}`}
            onClick={() => onToggleUpvote(resource.id)}
            className={`flex items-center gap-1 px-2 py-1 rounded border transition-colors text-xs font-medium ${
              resource.hasUpvoted
                ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900'
                : 'text-slate-600 hover:bg-slate-50 border-slate-200 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-800'
            }`}
            aria-label={`Upvote resource. Currently ${resource.upvotes} upvotes`}
          >
            <ThumbsUp className="w-3 h-3" />
            <span>{resource.upvotes}</span>
          </button>

          <button
            id={`comments-btn-${resource.id}`}
            onClick={() => onOpenResource(resource)}
            className="flex items-center gap-1 px-2 py-1 rounded border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 text-xs font-medium"
            aria-label={`View ${resource.comments.length} comments`}
          >
            <MessageSquare className="w-3 h-3" />
            <span>{resource.comments.length}</span>
          </button>

          <button
            id={`read-resource-btn-${resource.id}`}
            onClick={() => {
              if (resource.videoUrl && onWatchReel) {
                onWatchReel(resource);
              } else {
                onOpenResource(resource);
              }
            }}
            className={`px-2.5 py-1 rounded text-xs font-semibold transition-colors flex items-center gap-1 ${
              resource.videoUrl 
                ? 'bg-red-600 text-white hover:bg-red-700 shadow-xs' 
                : 'bg-slate-100 hover:bg-slate-200 text-slate-900 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-100'
            }`}
          >
            {resource.videoUrl ? <Play className="w-3 h-3 fill-current" /> : null}
            <span>{resource.videoUrl ? 'Watch in Reels' : 'Open Document'} →</span>
          </button>
        </div>
      </div>
    </article>
  );
};
