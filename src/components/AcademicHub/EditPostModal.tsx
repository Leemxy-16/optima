import React, { useEffect, useState } from 'react';
import { X, Save } from 'lucide-react';
import type { AcademicResource, ResourceType } from '../../types';
import { useAuth } from '../../lib/AuthContext';
import {
  MAX_POST_SUMMARY_CHARS, MAX_POST_TITLE_CHARS, updateResource,
} from '../../lib/social';

interface EditPostModalProps {
  post: AcademicResource | null;
  onClose: () => void;
  onSaved: (updated: AcademicResource) => void;
}

const CATEGORIES: { value: ResourceType; label: string }[] = [
  { value: 'notes', label: 'Notes' },
  { value: 'exam_question', label: 'Exam question' },
  { value: 'cheatsheet', label: 'Cheatsheet' },
  { value: 'lab_solution', label: 'Lab solution' },
  { value: 'summary', label: 'Summary' },
  { value: 'video_lecture', label: 'Video lecture' },
  { value: 'open_courseware', label: 'Open courseware' },
];

/**
 * Edit your own post's words and details from your phone. The attached
 * file itself cannot be replaced yet (that needs the old Storage object
 * removed safely); delete and re-post to change a file.
 */
export const EditPostModal: React.FC<EditPostModalProps> = ({ post, onClose, onSaved }) => {
  const { profile } = useAuth();
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [department, setDepartment] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [courseTitle, setCourseTitle] = useState('');
  const [resourceType, setResourceType] = useState<ResourceType>('notes');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!post) return;
    setTitle(post.title || '');
    setSummary(post.summary || post.content || '');
    setDepartment(post.department || '');
    setCourseCode(post.courseCode || '');
    setCourseTitle(post.courseTitle || '');
    setResourceType(post.resourceType || 'notes');
    setError('');
  }, [post]);

  if (!post) return null;

  const inputClass = 'w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100';
  const labelClass = 'mb-1.5 block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300';

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const updated = await updateResource(profile, post, {
        title, summary, department, courseCode, courseTitle, resourceType,
      });
      onSaved(updated);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Your post could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
      role="dialog" aria-modal="true" aria-labelledby="edit-post-title">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white text-slate-900 shadow-2xl dark:bg-slate-900 dark:text-slate-100 sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-800">
          <h2 id="edit-post-title" className="text-base font-bold">Edit post</h2>
          <button type="button" onClick={onClose} aria-label="Close post editor"
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={save} className="space-y-4 p-4">
          <div>
            <label className={labelClass} htmlFor="edit-post-title-input">Title</label>
            <input id="edit-post-title-input" className={inputClass} value={title}
              maxLength={MAX_POST_TITLE_CHARS} required
              onChange={(e) => setTitle(e.target.value)} />
          </div>

          <div>
            <label className={labelClass} htmlFor="edit-post-summary">Writing / description</label>
            <textarea id="edit-post-summary" className={inputClass} value={summary} rows={5}
              maxLength={MAX_POST_SUMMARY_CHARS}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Write the material, or describe the file you posted…" />
            <p className="mt-1 text-right text-[10px] text-slate-400">
              {summary.length}/{MAX_POST_SUMMARY_CHARS}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className={labelClass} htmlFor="edit-post-department">Department</label>
              <input id="edit-post-department" className={inputClass} value={department}
                maxLength={120} onChange={(e) => setDepartment(e.target.value)} />
            </div>
            <div>
              <label className={labelClass} htmlFor="edit-post-category">Category</label>
              <select id="edit-post-category" className={inputClass} value={resourceType}
                disabled={post.mediaKind === 'video'}
                onChange={(e) => setResourceType(e.target.value as ResourceType)}>
                {CATEGORIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass} htmlFor="edit-post-course-code">Course code</label>
              <input id="edit-post-course-code" className={inputClass} value={courseCode}
                maxLength={40} onChange={(e) => setCourseCode(e.target.value)} />
            </div>
            <div>
              <label className={labelClass} htmlFor="edit-post-course-title">Course title</label>
              <input id="edit-post-course-title" className={inputClass} value={courseTitle}
                maxLength={200} onChange={(e) => setCourseTitle(e.target.value)} />
            </div>
          </div>

          {post.fileName && (
            <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
              Attached file: <b>{post.fileName}</b>. Files cannot be replaced yet —
              delete this post and post again to change the file.
            </p>
          )}

          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 dark:bg-red-950/50 dark:text-red-300">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button type="button" onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700">
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-5 py-2 text-xs font-bold text-white disabled:opacity-50">
              <Save className="h-4 w-4" /> {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
