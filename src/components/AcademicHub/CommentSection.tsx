import React, { useCallback, useEffect, useState } from 'react';
import { MessageSquare, Pencil, Send, Trash2 } from 'lucide-react';
import type { AcademicResource, PostComment } from '../../types';
import { useAuth } from '../../lib/AuthContext';
import {
  MAX_COMMENT_CHARS, addComment, commentCount, deleteComment, editComment, fetchCommentPage,
} from '../../lib/social';
import { RoleBadge } from '../Profile/RoleBadge';
import type { DocumentSnapshot } from '../../lib/firebase';

/**
 * Comments under a student post. Low-data by design: only the count loads
 * with the feed; the comments themselves (text only, 10 at a time) load
 * when tapped. Signed-in students comment as themselves; you can delete
 * your own comment, the post owner can delete comments on their post, and
 * admins/super admins can delete any comment. firestore.rules enforce the
 * same boundaries server-side.
 */
export const CommentSection: React.FC<{ post: AcademicResource }> = ({ post }) => {
  const { profile, isGuest, isAdmin, requireAuth } = useAuth();
  const [count, setCount] = useState<number | null>(null);
  const [open, setOpen] = useState(false);
  const [comments, setComments] = useState<PostComment[]>([]);
  const [cursor, setCursor] = useState<DocumentSnapshot | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState('');

  const postOwnerId = post.authorId || post.author?.id;
  const suspended = profile.accountStatus === 'suspended';

  useEffect(() => {
    let alive = true;
    commentCount(post.id)
      .then((n) => alive && setCount(n))
      .catch(() => alive && setCount(null));
    return () => { alive = false; };
  }, [post.id]);

  const load = useCallback(async (reset: boolean, from?: DocumentSnapshot | null) => {
    setLoading(true);
    setError('');
    try {
      const page = await fetchCommentPage(post.id, reset ? null : from);
      setComments((prev) => (reset ? page.comments : [...prev, ...page.comments]));
      setCursor(page.cursor);
      setHasMore(page.hasMore);
    } catch {
      setError('Could not load comments. Check your connection and tap again.');
    } finally {
      setLoading(false);
    }
  }, [post.id]);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next && comments.length === 0) void load(true);
  };

  const submit = async () => {
    if (!requireAuth('comment')) return;
    setBusy(true);
    setError('');
    try {
      const created = await addComment(profile, post.id, draft);
      setComments((prev) => [...prev, created]);
      setCount((n) => (n ?? 0) + 1);
      setDraft('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not post your comment.');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (comment: PostComment) => {
    if (!window.confirm('Delete this comment permanently?')) return;
    setBusy(true);
    setError('');
    try {
      await deleteComment(post.id, comment.id);
      setComments((prev) => prev.filter((c) => c.id !== comment.id));
      setCount((n) => Math.max(0, (n ?? 1) - 1));
    } catch {
      setError('Could not delete that comment. You may not have permission.');
    } finally {
      setBusy(false);
    }
  };

  const saveEdit = async (comment: PostComment) => {
    setBusy(true);
    setError('');
    try {
      const updated = await editComment(profile, post.id, comment, editDraft);
      setComments((prev) => prev.map((c) => c.id === updated.id ? updated : c));
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save your comment.');
    } finally {
      setBusy(false);
    }
  };

  const canDelete = (c: PostComment) =>
    !isGuest && (c.authorId === profile.uid || postOwnerId === profile.uid || isAdmin);

  return (
    <div className="border-t border-slate-100 px-4 py-3 dark:border-slate-800">
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 hover:underline dark:text-indigo-300"
      >
        <MessageSquare className="h-3.5 w-3.5" />
        Comments{count !== null ? ` (${count})` : ''}
        <span aria-hidden="true">{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div className="mt-3 space-y-3">
          {error && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 dark:bg-red-950/50 dark:text-red-300">
              {error}
            </p>
          )}

          {comments.length === 0 && !loading && (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No comments yet. Ask a question or add a clarification.
            </p>
          )}

          <ul className="space-y-2.5">
            {comments.map((c) => (
              <li key={c.id} className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                  <b>{c.authorName}</b>
                  {c.authorOptimaId && (
                    <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                      {c.authorOptimaId}
                    </span>
                  )}
                  <RoleBadge role={c.authorRole} />
                  <span className="text-[10px] text-slate-400">
                    {new Date(c.createdAtMs).toLocaleDateString()}
                  </span>
                  {!isGuest && c.authorId === profile.uid && !suspended && editingId !== c.id && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => { setEditingId(c.id); setEditDraft(c.content); }}
                      aria-label="Edit comment"
                      className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 hover:underline disabled:opacity-50 dark:text-indigo-300"
                    >
                      <Pencil className="h-3 w-3" /> Edit
                    </button>
                  )}
                  {canDelete(c) && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void remove(c)}
                      aria-label="Delete comment"
                      className="ml-auto inline-flex items-center gap-1 text-[11px] font-bold text-red-600 hover:underline disabled:opacity-50"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  )}
                </p>
                {editingId === c.id ? (
                  <div className="mt-2">
                    <label className="sr-only" htmlFor={`edit-comment-${c.id}`}>Edit your comment</label>
                    <textarea
                      id={`edit-comment-${c.id}`}
                      value={editDraft}
                      onChange={(e) => setEditDraft(e.target.value.slice(0, MAX_COMMENT_CHARS))}
                      rows={2}
                      className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700"
                    />
                    <div className="mt-1.5 flex items-center justify-end gap-2">
                      <span className="mr-auto text-[10px] text-slate-400">{editDraft.length}/{MAX_COMMENT_CHARS}</span>
                      <button type="button" disabled={busy} onClick={() => setEditingId(null)}
                        className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold dark:border-slate-600">
                        Cancel
                      </button>
                      <button type="button" disabled={busy || !editDraft.trim()}
                        onClick={() => void saveEdit(c)}
                        className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50">
                        Save
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6">
                    {c.content}
                    {c.editedAtMs && (
                      <span className="ml-2 text-[10px] text-slate-400">
                        (edited {new Date(c.editedAtMs).toLocaleDateString()})
                      </span>
                    )}
                  </p>
                )}
              </li>
            ))}
          </ul>

          {loading && <p className="text-xs text-slate-500" role="status">Loading comments…</p>}
          {!loading && hasMore && (
            <button
              type="button"
              onClick={() => void load(false, cursor)}
              className="text-xs font-bold text-indigo-700 hover:underline dark:text-indigo-300"
            >
              Load more comments
            </button>
          )}

          {suspended ? (
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 dark:bg-amber-950/50 dark:text-amber-200">
              Your account is suspended, so you cannot comment. Contact the admin.
            </p>
          ) : (
            <div>
              <label className="sr-only" htmlFor={`comment-${post.id}`}>
                Write a comment
              </label>
              <textarea
                id={`comment-${post.id}`}
                value={draft}
                onChange={(e) => setDraft(e.target.value.slice(0, MAX_COMMENT_CHARS))}
                rows={2}
                placeholder={isGuest ? 'Sign in to comment…' : 'Write a comment…'}
                className="w-full rounded-xl border border-slate-300 bg-transparent px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none dark:border-slate-700"
              />
              <div className="mt-1.5 flex items-center justify-between">
                <span className="text-[10px] text-slate-400">
                  {draft.length}/{MAX_COMMENT_CHARS}
                  {profile.optimaId ? ` · posting as ${profile.optimaId}` : ''}
                </span>
                <button
                  type="button"
                  disabled={busy || !draft.trim()}
                  onClick={() => void submit()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" /> Comment
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
