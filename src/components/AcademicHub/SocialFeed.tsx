import React, { useState } from 'react';
import {
  ArrowUp,
  CheckCircle2,
  FileText,
  Image as ImageIcon,
  MessageCircle,
  MoreHorizontal,
  Play,
  Send,
  Share2,
  Sparkles,
} from 'lucide-react';
import { AccessibilitySettings } from '../../types';

interface SocialPost {
  id: string;
  author: string;
  avatar: string;
  university: string;
  time: string;
  body: string;
  type: 'post' | 'pdf' | 'video';
  imageUrl?: string;
  imageAlt?: string;
  documentName?: string;
  documentMeta?: string;
  tags: string[];
  upvotes: number;
  comments: number;
  upvoted?: boolean;
}

const INITIAL_POSTS: SocialPost[] = [
  {
    id: 'post-1',
    author: 'Amina Yusuf',
    avatar: 'https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=96&auto=format&fit=crop&q=80',
    university: 'Ahmadu Bello University',
    time: '18 min ago',
    body: 'Can someone explain why Bellman-Ford still works with negative edges, but Dijkstra does not? I understand the steps, but not the invariant behind the difference.',
    type: 'post',
    tags: ['Algorithms', 'CSC301'],
    upvotes: 24,
    comments: 8,
  },
  {
    id: 'post-2',
    author: 'Daniel Okafor',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=96&auto=format&fit=crop&q=80',
    university: 'University of Lagos',
    time: '42 min ago',
    body: 'My whiteboard summary of the four fundamental subspaces. The orthogonality relationships finally clicked after connecting them to the geometry of linear transformations.',
    type: 'post',
    imageUrl: 'https://images.unsplash.com/photo-1509228468518-180dd4864904?w=1200&auto=format&fit=crop&q=80',
    imageAlt: 'Whiteboard with handwritten linear algebra equations and geometric sketches',
    tags: ['Linear Algebra', 'MTH201'],
    upvotes: 57,
    comments: 12,
  },
  {
    id: 'post-3',
    author: 'Fatima Bello',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=96&auto=format&fit=crop&q=80',
    university: 'Federal University of Technology, Minna',
    time: '1 hr ago',
    body: 'Sharing a concise revision pack for tomorrow\'s signals and systems test. It includes worked convolution examples and a final page of common exam traps.',
    type: 'pdf',
    documentName: 'EEE210_Signals_Revision_Pack.pdf',
    documentMeta: 'PDF • 14 pages • 2.4 MB',
    tags: ['Signals & Systems', 'Exam Prep'],
    upvotes: 91,
    comments: 19,
  },
  {
    id: 'post-4',
    author: 'Chinedu Eze',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=96&auto=format&fit=crop&q=80',
    university: 'Kaduna State Polytechnic',
    time: '2 hrs ago',
    body: 'I keep getting a 500 error after deploying my Next.js app behind Nginx. The build passes locally, but the server cannot find the production environment variables. Any debugging ideas?',
    type: 'post',
    tags: ['Next.js', 'Deployment', 'Node.js'],
    upvotes: 36,
    comments: 14,
  },
  {
    id: 'post-5',
    author: 'Maryam Sani',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=96&auto=format&fit=crop&q=80',
    university: 'Federal University of Education, Zaria',
    time: '3 hrs ago',
    body: 'A visual walkthrough of advanced trigonometric identities, unit-circle symmetries, and how to choose the right substitution in integration problems.',
    type: 'video',
    imageUrl: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=1200&auto=format&fit=crop&q=80',
    imageAlt: 'Mathematics equations and geometric curves on a dark board',
    tags: ['MTH201', 'Trigonometry', 'Calculus'],
    upvotes: 68,
    comments: 11,
  },
];

interface SocialFeedProps {
  accessibility: AccessibilitySettings;
  onOpenUpload: () => void;
}

export const SocialFeed: React.FC<SocialFeedProps> = ({ accessibility, onOpenUpload }) => {
  const [posts, setPosts] = useState(() => [...INITIAL_POSTS].sort(() => Math.random() - 0.5));
  const [commentingPostId, setCommentingPostId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [sharedPostId, setSharedPostId] = useState<string | null>(null);

  const toggleUpvote = (postId: string) => {
    setPosts((current) => current.map((post) => {
      if (post.id !== postId) return post;
      return {
        ...post,
        upvoted: !post.upvoted,
        upvotes: post.upvotes + (post.upvoted ? -1 : 1),
      };
    }));
  };

  const addComment = (postId: string) => {
    if (!commentText.trim()) return;
    setPosts((current) => current.map((post) => (
      post.id === postId ? { ...post, comments: post.comments + 1 } : post
    )));
    setCommentText('');
    setCommentingPostId(null);
  };

  const sharePost = async (postId: string) => {
    const post = posts.find((item) => item.id === postId);
    if (!post) return;
    try {
      await navigator.clipboard.writeText(`${post.author}: ${post.body}`);
    } catch {
      // Clipboard access is optional; the control still confirms the action.
    }
    setSharedPostId(postId);
    window.setTimeout(() => setSharedPostId(null), 1600);
  };

  const surface = accessibility.highContrast
    ? 'bg-black text-white border-2 border-white'
    : 'bg-white text-slate-900 border border-slate-200 shadow-sm dark:bg-slate-900 dark:text-slate-100 dark:border-slate-800';

  return (
    <section id="academic-social-feed" className="mx-auto w-full max-w-3xl space-y-4" aria-label="Academic social feed">
      <button
        type="button"
        onClick={onOpenUpload}
        className={`${surface} flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-colors hover:border-indigo-300 dark:hover:border-indigo-700`}
        aria-label="Create an academic post"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
          <Send className="h-4 w-4" />
        </div>
        <span className="flex-1 text-sm text-slate-500 dark:text-slate-400">Share a question, diagram, or useful document...</span>
        <span className="rounded-full bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white">Create</span>
      </button>

      <header className="space-y-1 px-1">
        <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
          <Sparkles className="h-4 w-4" />
          <span className="text-xs font-bold uppercase tracking-[0.18em]">Academic Commons</span>
        </div>
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-3xl">What are you learning today?</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Questions, diagrams, and revision resources from your academic community.</p>
      </header>

      <div className="space-y-4">
        {posts.map((post) => (
          <article key={post.id} className={`${surface} overflow-hidden rounded-2xl`}>
            <div className="flex items-start gap-3 p-4 pb-3">
              <img src={post.avatar} alt="" className="h-10 w-10 rounded-full object-cover" referrerPolicy="no-referrer" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h2 className="truncate text-sm font-bold">{post.author}</h2>
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" aria-label="Verified contributor" />
                </div>
                <p className="truncate text-xs text-slate-500 dark:text-slate-400">{post.university} • {post.time}</p>
              </div>
              <button type="button" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label={`More options for ${post.author}`}>
                <MoreHorizontal className="h-4 w-4" />
              </button>
            </div>

            <p className="px-4 text-sm leading-6 text-slate-700 dark:text-slate-200">{post.body}</p>

            {post.type === 'post' && post.imageUrl && (
              <img src={post.imageUrl} alt={post.imageAlt} className="mt-4 max-h-[28rem] w-full object-cover" loading="lazy" />
            )}
            {post.type === 'video' && post.imageUrl && (
              <div className="relative mt-4">
                <img src={post.imageUrl} alt={post.imageAlt} className="max-h-[28rem] w-full object-cover" loading="lazy" />
                <button type="button" className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-indigo-600 text-white shadow-xl hover:bg-indigo-500" aria-label={`Play video: ${post.body}`}>
                  <Play className="h-6 w-6 fill-current" />
                </button>
              </div>
            )}
            {post.type === 'pdf' && (
              <div className="mx-4 mt-4 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/70">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-300">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{post.documentName}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{post.documentMeta}</p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2 px-4 py-3">
              {post.tags.map((tag) => <span key={tag} className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">#{tag}</span>)}
            </div>

            <div className="flex items-center gap-1 border-t border-slate-100 px-3 py-2 dark:border-slate-800">
              <button type="button" onClick={() => toggleUpvote(post.id)} className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-colors ${post.upvoted ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300' : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'}`} aria-pressed={post.upvoted}>
                <ArrowUp className="h-4 w-4" /> {post.upvotes}
              </button>
              <button type="button" onClick={() => setCommentingPostId(commentingPostId === post.id ? null : post.id)} className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800" aria-label={`Comment on ${post.author}'s post`}>
                <MessageCircle className="h-4 w-4" /> {post.comments}
              </button>
              <button type="button" onClick={() => sharePost(post.id)} className="ml-auto flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800" aria-label={`Share ${post.author}'s post`}>
                <Share2 className="h-4 w-4" /> {sharedPostId === post.id ? 'Copied' : 'Share'}
              </button>
            </div>

            {commentingPostId === post.id && (
              <form onSubmit={(event) => { event.preventDefault(); addComment(post.id); }} className="flex gap-2 border-t border-slate-100 p-3 dark:border-slate-800">
                <input value={commentText} onChange={(event) => setCommentText(event.target.value)} className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-800" placeholder="Add a helpful clarification..." aria-label="Comment text" autoFocus />
                <button type="submit" className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-500" aria-label="Post comment">Post</button>
              </form>
            )}
          </article>
        ))}
      </div>

      <div className="flex items-center justify-center gap-2 py-4 text-xs text-slate-400"><ImageIcon className="h-3.5 w-3.5" /> New posts appear as your network grows.</div>
    </section>
  );
};