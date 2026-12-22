import React, { useState } from 'react';
import { X, Upload, FileText, Video, Image as ImageIcon, AlertTriangle } from 'lucide-react';
import { AcademicResource, AccessibilitySettings, ResourceType } from '../../types';
import { useAuth } from '../../lib/AuthContext';
import {
  publishResource, validateFile, mediaKindOf, formatBytes,
  WARN_VIDEO_BYTES, MAX_DOCUMENT_BYTES, MAX_VIDEO_BYTES,
} from '../../lib/social';

interface UploadResourceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (newResource: Partial<AcademicResource>) => void;
  accessibility: AccessibilitySettings;
}

/**
 * Post material from a phone: a document, photo or short video, plus title,
 * description, department and course. Files upload to Firebase Storage with
 * progress; metadata goes to Firestore and appears in the feed for everyone.
 * Low-data rules: size limits, a warning on large videos, image compression.
 */
export const UploadResourceModal: React.FC<UploadResourceModalProps> = ({
  isOpen, onClose, onSubmit, accessibility,
}) => {
  const { profile, isGuest, setIsAuthModalOpen } = useAuth();
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [department, setDepartment] = useState(profile.department || '');
  const [courseCode, setCourseCode] = useState('');
  const [courseTitle, setCourseTitle] = useState('');
  const [resourceType, setResourceType] = useState<ResourceType>('notes');
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!isOpen) return null;

  const kind = file ? mediaKindOf(file) : null;
  const fileProblem = file ? validateFile(file) : null;
  const largeVideo = Boolean(file && kind === 'video' && file.size > WARN_VIDEO_BYTES);

  const pick = (picked: File | null) => {
    setError('');
    setFile(picked);
    if (picked && !title) setTitle(picked.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' '));
    if (picked && mediaKindOf(picked) === 'video') setResourceType('video_lecture');
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (isGuest || profile.uid === 'guest') {
      setError('Sign in first so your material is posted under your name and students can follow you.');
      setIsAuthModalOpen(true);
      return;
    }
    if (!title.trim()) { setError('Give your material a title.'); return; }
    if (fileProblem) { setError(fileProblem); return; }
    setBusy(true);
    setProgress(file ? 0 : null);
    try {
      const posted = await publishResource(profile, {
        title, summary, department, courseCode, courseTitle, resourceType,
        file, onProgress: setProgress,
      });
      onSubmit(posted);
      window.dispatchEvent(new CustomEvent('optima:resource-posted'));
      setTitle(''); setSummary(''); setFile(null); setProgress(null);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Posting failed. Check your connection and try again.');
    } finally {
      setBusy(false);
    }
  };

  const input = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100';
  const label = 'mb-1 block text-xs font-bold text-slate-700 dark:text-slate-300';

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
      role="dialog" aria-modal="true" aria-labelledby="post-material-title">
      <div className={`max-h-[94vh] w-full max-w-lg overflow-y-auto rounded-t-2xl border shadow-2xl sm:rounded-2xl ${
        accessibility.highContrast
          ? 'border-2 border-white bg-black text-white'
          : 'border-slate-200 bg-white text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100'
      }`}>
        <div className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-800">
          <div>
            <h2 id="post-material-title" className="text-base font-bold">Post material</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Document, photo or video from your phone. Everyone can view it and follow you.
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close"
            className="rounded-lg border border-slate-300 p-1.5 dark:border-slate-700">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={submit} className="space-y-3 p-4">
          <div>
            <label className={label} htmlFor="post-file">
              File (PDF/document up to {formatBytes(MAX_DOCUMENT_BYTES)}, video up to {formatBytes(MAX_VIDEO_BYTES)})
            </label>
            <input
              id="post-file" type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.md,image/*,video/mp4,video/webm,video/quicktime"
              onChange={(e) => pick(e.target.files?.[0] ?? null)}
              className={`${input} file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-600 file:px-3 file:py-1.5 file:font-bold file:text-white`}
            />
            {file && (
              <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                {kind === 'video' ? <Video className="h-4 w-4" />
                  : kind === 'image' ? <ImageIcon className="h-4 w-4" />
                  : <FileText className="h-4 w-4" />}
                <span className="min-w-0 truncate">{file.name}</span>
                <strong>{formatBytes(file.size)}</strong>
                <span className="capitalize">({kind})</span>
              </p>
            )}
            {largeVideo && !fileProblem && (
              <p className="mt-1.5 flex gap-1.5 rounded-lg bg-amber-50 p-2 text-xs text-amber-900 dark:bg-amber-950/50 dark:text-amber-200">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                This video is {formatBytes(file!.size)}. Uploading and watching it will use
                about that much data. A shorter or lower-quality video is cheaper for everyone.
              </p>
            )}
            {fileProblem && <p className="mt-1.5 text-xs font-semibold text-red-600">{fileProblem}</p>}
            <p className="mt-1 text-[11px] text-slate-500">
              No file? You can still post text material. Photos are compressed before upload to save data.
            </p>
          </div>

          <div>
            <label className={label} htmlFor="post-title">Title *</label>
            <input id="post-title" required value={title} onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. CSC301 past questions with solutions" className={input} />
          </div>
          <div>
            <label className={label} htmlFor="post-summary">Description</label>
            <textarea id="post-summary" rows={3} value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="What is inside? Which topics does it cover?" className={input} />
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={label} htmlFor="post-department">Department</label>
              <input id="post-department" value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="e.g. Computer Science" className={input} />
            </div>
            <div>
              <label className={label} htmlFor="post-type">Type</label>
              <select id="post-type" value={resourceType}
                onChange={(e) => setResourceType(e.target.value as ResourceType)} className={input}>
                <option value="notes">Lecture notes / material</option>
                <option value="exam_question">Past exam &amp; solution</option>
                <option value="cheatsheet">Cheat sheet / summary</option>
                <option value="lab_solution">Lab / practical</option>
                <option value="video_lecture">Video lecture</option>
              </select>
            </div>
            <div>
              <label className={label} htmlFor="post-course-code">Course code</label>
              <input id="post-course-code" value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)} placeholder="e.g. CSC301" className={input} />
            </div>
            <div>
              <label className={label} htmlFor="post-course-title">Course title</label>
              <input id="post-course-title" value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)} placeholder="e.g. Algorithms" className={input} />
            </div>
          </div>

          {progress !== null && (
            <div aria-live="polite">
              <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <div className="h-full bg-indigo-600 transition-all" style={{ width: `${progress}%` }} />
              </div>
              <p className="mt-1 text-xs text-slate-500">Uploading… {progress}% — keep this open.</p>
            </div>
          )}
          {error && (
            <p role="alert" className="rounded-lg bg-red-50 p-2.5 text-xs font-semibold text-red-700 dark:bg-red-950/50 dark:text-red-300">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-1">
            <button type="button" onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium dark:border-slate-700">
              Cancel
            </button>
            <button type="submit" disabled={busy || Boolean(fileProblem)}
              className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">
              <Upload className="h-4 w-4" /> {busy ? 'Posting…' : 'Post material'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
