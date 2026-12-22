import React, { useCallback, useEffect, useState } from 'react';
import {
  FileText, Video, Image as ImageIcon, Play, Download, Eye,
  Send, Sparkles, RefreshCw, Pencil, Trash2,
} from 'lucide-react';
import { AccessibilitySettings, AcademicResource } from '../../types';
import { canEditPost, deleteResource, fetchFeedPage, formatBytes } from '../../lib/social';
import { useAuth } from '../../lib/AuthContext';
import { EditPostModal } from './EditPostModal';
import { FollowButton } from '../Profile/FollowButton';
import { RoleBadge } from '../Profile/RoleBadge';
import { CommentSection } from './CommentSection';
import type { DocumentSnapshot } from '../../lib/firebase';

interface SocialFeedProps {
  accessibility: AccessibilitySettings;
  onOpenUpload: () => void;
}

/**
 * Real feed of student-posted material, newest first, 10 at a time.
 * Text first for low data: videos never autoplay and load only on tap
 * (preload="none"); images lazy-load, and in Data Saver they wait for a tap.
 * Documents show their size before anyone spends data opening them.
 */
export const SocialFeed: React.FC<SocialFeedProps> = ({ accessibility, onOpenUpload }) => {
  const [posts, setPosts] = useState<AcademicResource[]>([]);
  const [cursor, setCursor] = useState<DocumentSnapshot | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [shownImages, setShownImages] = useState<Record<string, boolean>>({});
  const { profile } = useAuth();
  const [editingPost, setEditingPost] = useState<AcademicResource | null>(null);

  const load = useCallback(async (reset: boolean, from?: DocumentSnapshot | null) => {
    setLoading(true);
    setError('');
    try {
      const page = await fetchFeedPage(reset ? null : from);
      setPosts((prev) => reset ? page.resources : [...prev, ...page.resources]);
      setCursor(page.cursor);
      setHasMore(page.hasMore);
    } catch {
      setError('Could not load posts. Check your connection, then tap Refresh. ' +
        'If this continues, the new Firestore rules may not be published yet.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(true); }, [load]);
  useEffect(() => {
    const onPosted = () => load(true);
    window.addEventListener('optima:resource-posted', onPosted);
    return () => window.removeEventListener('optima:resource-posted', onPosted);
  }, [load]);

  const surface = accessibility.highContrast
    ? 'bg-black text-white border-2 border-white'
    : 'bg-white text-slate-900 border border-slate-200 shadow-sm dark:bg-slate-900 dark:text-slate-100 dark:border-slate-800';

  const badge = (post: AcademicResource) => {
    const kind = post.mediaKind || (post.videoUrl ? 'video' : post.fileUrl ? 'document' : 'text');
    const map = {
      video: { label: 'Video', Icon: Video },
      document: { label: 'Document', Icon: FileText },
      image: { label: 'Photo', Icon: ImageIcon },
      text: { label: 'Material', Icon: FileText },
    } as const;
    const { label, Icon } = map[kind];
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
        <Icon className="h-3 w-3" /> {label}
        {post.fileSize ? ` · ${formatBytes(post.fileSize)}` : ''}
      </span>
    );
  };

  return (
    <section id="academic-social-feed" className="mx-auto w-full max-w-3xl space-y-4" aria-label="Student material feed">
      <button type="button" onClick={onOpenUpload}
        className={`${surface} flex w-full items-center gap-3 rounded-2xl p-3 text-left`}
        aria-label="Post material from your phone">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
          <Send className="h-4 w-4" />
        </span>
        <span className="flex-1 text-sm text-slate-500 dark:text-slate-400">
          Post a document, photo or video from your phone…
        </span>
        <span className="rounded-full bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white">Post</span>
      </button>

      <header className="space-y-1 px-1">
        <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
          <Sparkles className="h-4 w-4" />
          <span className="text-xs font-bold uppercase tracking-[0.18em]">Academic Commons</span>
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Material from students</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Newest first. Videos and photos load only when you tap, to save your data.
        </p>
      </header>

      {error && (
        <div role="alert" className={`${surface} rounded-2xl p-4 text-sm`}>
          <p>{error}</p>
          <button type="button" onClick={() => load(true)}
            className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white">
            <RefreshCw className="h-3.5 w-3.5" /> Refresh
          </button>
        </div>
      )}

      {!loading && !error && posts.length === 0 && (
        <div className={`${surface} rounded-2xl p-6 text-center text-sm`}>
          <p className="font-bold">No material posted yet.</p>
          <p className="mt-1 text-slate-500 dark:text-slate-400">
            Be the first: post a document, photo or short video from your phone.
          </p>
          <button type="button" onClick={onOpenUpload}
            className="mt-3 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-bold text-white">
            Post material
          </button>
        </div>
      )}

      <div className="space-y-4">
        {posts.map((post) => {
          const kind = post.mediaKind || (post.videoUrl ? 'video' : post.fileUrl ? 'document' : 'text');
          const authorId = post.authorId || post.author?.id;
          return (
            <article key={post.id} className={`${surface} overflow-hidden rounded-2xl`}>
              <div className="flex items-start gap-3 p-4 pb-2">
                {post.author?.avatar && !accessibility.dataSaverMode ? (
                  <img src={post.author.avatar} alt="" loading="lazy" referrerPolicy="no-referrer"
                    className="h-10 w-10 rounded-full object-cover" />
                ) : (
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                    {(post.author?.name || 'S').slice(0, 1)}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <h2 className="flex flex-wrap items-center gap-2 text-sm font-bold">
                    <span className="truncate">{post.author?.name || 'Student'}</span>
                    <RoleBadge role={post.author?.role} />
                  </h2>
                  {post.author?.optimaId && (
                    <p className="font-mono text-[10px] text-slate-400">{post.author.optimaId}</p>
                  )}
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {[post.author?.university, post.department, post.courseCode].filter(Boolean).join(' • ')}
                  </p>
                  <FollowButton authorId={authorId} authorName={post.author?.name} />
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1.5">
                  {badge(post)}
                  {canEditPost(profile, post) && (
                    <span className="flex items-center gap-2">
                      <button type="button" onClick={() => setEditingPost(post)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-700 hover:underline dark:text-indigo-300">
                        <Pencil className="h-3 w-3" /> Edit
                      </button>
                      <button type="button"
                        onClick={async () => {
                          if (!window.confirm('Delete this post permanently?')) return;
                          try {
                            await deleteResource(profile, post);
                            setPosts((prev) => prev.filter((x) => x.id !== post.id));
                          } catch {
                            setError('Could not delete that post. You may not have permission.');
                          }
                        }}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-red-600 hover:underline">
                        <Trash2 className="h-3 w-3" /> Delete
                      </button>
                    </span>
                  )}
                </div>
              </div>

              <div className="px-4 pb-3">
                <h3 className="text-base font-bold leading-snug">{post.title}</h3>
                {post.editedAtMs && (
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    Edited {new Date(post.editedAtMs).toLocaleDateString()}
                  </p>
                )}
                {post.summary && (
                  <p className="mt-1 text-sm leading-6 text-slate-700 dark:text-slate-200">{post.summary}</p>
                )}
              </div>

              {kind === 'video' && post.fileUrl && (
                playingId === post.id ? (
                  <video src={post.fileUrl} controls autoPlay playsInline preload="metadata"
                    className="max-h-[28rem] w-full bg-black" />
                ) : (
                  <button type="button" onClick={() => setPlayingId(post.id)}
                    className="flex w-full items-center justify-center gap-2 bg-slate-900 px-4 py-10 text-sm font-bold text-white"
                    aria-label={`Play video ${post.title}, ${formatBytes(post.fileSize)}`}>
                    <Play className="h-6 w-6 fill-current" />
                    Play video{post.fileSize ? ` (${formatBytes(post.fileSize)} data)` : ''}
                  </button>
                )
              )}

              {kind === 'image' && post.fileUrl && (
                accessibility.dataSaverMode && !shownImages[post.id] ? (
                  <button type="button"
                    onClick={() => setShownImages((s) => ({ ...s, [post.id]: true }))}
                    className="flex w-full items-center justify-center gap-2 bg-slate-100 px-4 py-8 text-sm font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                    <ImageIcon className="h-5 w-5" />
                    Show photo{post.fileSize ? ` (${formatBytes(post.fileSize)})` : ''}
                  </button>
                ) : (
                  <img src={post.fileUrl} alt={post.title} loading="lazy"
                    className="max-h-[28rem] w-full object-contain" />
                )
              )}

              {kind === 'document' && post.fileUrl && (
                <div className="mx-4 mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/70">
                  <FileText className="h-8 w-8 shrink-0 text-red-600" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold">{post.fileName || post.title}</span>
                    <span className="text-xs text-slate-500">{formatBytes(post.fileSize)} — data used when opened</span>
                  </span>
                  <a href={post.fileUrl} target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white">
                    <Eye className="h-3.5 w-3.5" /> View
                  </a>
                  <a href={post.fileUrl} download={post.fileName || true} target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-xs font-bold dark:border-slate-600">
                    <Download className="h-3.5 w-3.5" /> Download
                  </a>
                </div>
              )}

              <CommentSection post={post} />
            </article>
          );
        })}
      </div>

      <EditPostModal
        post={editingPost}
        onClose={() => setEditingPost(null)}
        onSaved={(updated) => setPosts((prev) => prev.map((x) => x.id === updated.id ? updated : x))}
      />

      {loading && <p className="py-4 text-center text-sm text-slate-500" role="status">Loading posts…</p>}
      {!loading && hasMore && (
        <button type="button" onClick={() => load(false, cursor)}
          className={`${surface} w-full rounded-2xl p-3 text-sm font-bold`}>
          Load more posts
        </button>
      )}
    </section>
  );
};
