/**
 * Phone posting, feed and followers — built for very low data.
 *
 * Files go to Firebase Storage under resources/{uid}/… and only small
 * metadata lives in Firestore `resources`. The feed reads 10 posts at a
 * time (text first, media only on tap). Follows are documents in `follows`;
 * counts are computed from that collection, never stored on a profile, so
 * nobody can forge a follower count.
 */
import {
  db, storage, collection, addDoc, doc, setDoc, deleteDoc, getDoc,
  getDocs, query, where, orderBy, limit, startAfter, getCountFromServer,
  storageRef, uploadBytesResumable, getDownloadURL, type DocumentSnapshot,
} from './firebase';
import type { AcademicResource, PostComment, UserProfile } from '../types';

/** Size limits: big enough for lecture PDFs/short phone videos, small
 *  enough that one post does not eat a student's data bundle. */
export const MAX_DOCUMENT_BYTES = 20 * 1024 * 1024; // 20 MB
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;    // 50 MB
export const WARN_VIDEO_BYTES = 10 * 1024 * 1024;   // warn above 10 MB
export const FEED_PAGE_SIZE = 10;

export type MediaKind = 'document' | 'video' | 'image' | 'text';

export function mediaKindOf(file: File): MediaKind {
  if (file.type.startsWith('video/')) return 'video';
  if (file.type.startsWith('image/')) return 'image';
  return 'document';
}

export function formatBytes(bytes?: number): string {
  if (!bytes) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** Returns an error message, or null when the file may be posted. */
export function validateFile(file: File): string | null {
  const kind = mediaKindOf(file);
  const max = kind === 'video' ? MAX_VIDEO_BYTES : MAX_DOCUMENT_BYTES;
  if (file.size > max) {
    return `This ${kind} is ${formatBytes(file.size)}. The limit is ${formatBytes(max)} so posts stay cheap on data. Please compress it or post a shorter/smaller file.`;
  }
  return null;
}

/** Shrink a phone photo before upload: max 1600px, JPEG quality 0.72.
 *  A 4 MB camera photo typically becomes a few hundred KB. */
export async function compressImage(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.size < 500 * 1024) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return file;
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/jpeg', 0.72));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
  } catch {
    return file; // compression is an optimisation, never a blocker
  }
}

export interface PostInput {
  title: string;
  summary: string;
  department: string;
  courseCode: string;
  courseTitle: string;
  resourceType: AcademicResource['resourceType'];
  file?: File | null;
  onProgress?: (percent: number) => void;
}

/** Upload the file (if any) then write the Firestore metadata document.
 *  Returns the resource as displayed in the feed. */
export async function publishResource(
  profile: UserProfile,
  input: PostInput,
): Promise<AcademicResource> {
  let fileUrl: string | undefined;
  let storagePath: string | undefined;
  let file = input.file ?? null;
  const kind: MediaKind = file ? mediaKindOf(file) : 'text';

  if (file) {
    const problem = validateFile(file);
    if (problem) throw new Error(problem);
    if (!storage) {
      throw new Error(
        'File posting is not switched on yet: Firebase Storage must be enabled ' +
        'in the Firebase console and VITE_FIREBASE_STORAGE_BUCKET set. ' +
        'You can still post text material now.',
      );
    }
    file = await compressImage(file);
    const safeName = file.name.replace(/[^\w.\-]+/g, '_').slice(-80);
    storagePath = `resources/${profile.uid}/${Date.now()}-${safeName}`;
    const task = uploadBytesResumable(storageRef(storage, storagePath), file, {
      contentType: file.type || 'application/octet-stream',
    });
    await new Promise<void>((resolve, reject) => {
      task.on(
        'state_changed',
        (snap) => input.onProgress?.(
          snap.totalBytes ? Math.round((snap.bytesTransferred / snap.totalBytes) * 100) : 0,
        ),
        reject,
        () => resolve(),
      );
    });
    fileUrl = await getDownloadURL(task.snapshot.ref);
  }

  const now = Date.now();
  const data = {
    title: input.title.trim(),
    courseCode: input.courseCode.trim() || 'GENERAL',
    courseTitle: input.courseTitle.trim() || input.title.trim(),
    university: profile.university || '',
    department: input.department.trim() || profile.department || '',
    resourceType: kind === 'video' ? 'video_lecture' : input.resourceType,
    academicYear: profile.academicYear || '',
    semester: 'Current Term',
    authorId: profile.uid,
    author: {
      id: profile.uid,
      optimaId: profile.optimaId ?? '',
      role: profile.role ?? 'student',
      name: profile.name,
      avatar: profile.avatar,
      university: profile.university || '',
      major: profile.major || profile.department || '',
      year: profile.academicYear || '',
      reputationPoints: profile.reputationPoints || 0,
      verifiedBadgesCount: profile.verifiedContributionsCount || 0,
      primarySkills: profile.primarySkills || [],
    },
    summary: input.summary.trim(),
    content: input.summary.trim(),
    tags: [input.department.trim(), input.courseCode.trim()].filter(Boolean),
    // Honest label: a fresh community post is not peer-verified.
    verification: {
      qualityScore: 0, clarityScore: 0, rigorScore: 0,
      verificationBadge: 'Community post', isSpam: false,
      summary: 'Posted by a student. Not yet peer reviewed.',
      strengths: [], suggestions: [],
    },
    upvotes: 0, views: 0, downloads: 0, comments: [],
    difficultyLevel: 'Intermediate',
    mediaKind: kind,
    fileUrl: fileUrl ?? null,
    fileName: file?.name ?? null,
    fileSize: file?.size ?? null,
    fileMimeType: file?.type ?? null,
    storagePath: storagePath ?? null,
    videoUrl: kind === 'video' ? fileUrl : null,
    videoPlatform: kind === 'video' ? 'direct' : null,
    createdAt: new Date(now).toISOString(),
    createdAtMs: now,
  };

  const ref = await addDoc(collection(db, 'resources'), data);
  return { ...(data as unknown as AcademicResource), id: ref.id };
}

export interface FeedPage {
  resources: AcademicResource[];
  cursor: DocumentSnapshot | null;
  hasMore: boolean;
}

/** One small page of the feed, newest first. "Load more" fetches the next
 *  page only when tapped — nothing downloads in the background. */
export async function fetchFeedPage(
  cursor?: DocumentSnapshot | null,
): Promise<FeedPage> {
  const base = [collection(db, 'resources'), orderBy('createdAtMs', 'desc')];
  const q = cursor
    ? query(...(base as [any, any]), startAfter(cursor), limit(FEED_PAGE_SIZE))
    : query(...(base as [any, any]), limit(FEED_PAGE_SIZE));
  const snap = await getDocs(q);
  return {
    resources: snap.docs.map((d) => ({ ...(d.data() as AcademicResource), id: d.id })),
    cursor: snap.docs.length ? snap.docs[snap.docs.length - 1] : null,
    hasMore: snap.docs.length === FEED_PAGE_SIZE,
  };
}

/* ------------------------------- Followers ------------------------------ */

const followId = (followerId: string, followingId: string) =>
  `${followerId}_${followingId}`;

export async function isFollowing(me: string, them: string): Promise<boolean> {
  if (!me || me === 'guest' || me === them) return false;
  return (await getDoc(doc(db, 'follows', followId(me, them)))).exists();
}

export async function setFollowing(
  me: string, them: string, follow: boolean,
): Promise<void> {
  if (!me || me === 'guest') throw new Error('Sign in to follow students.');
  if (me === them) throw new Error('You cannot follow yourself.');
  const ref = doc(db, 'follows', followId(me, them));
  if (follow) {
    await setDoc(ref, { followerId: me, followingId: them, createdAtMs: Date.now() });
  } else {
    await deleteDoc(ref);
  }
}

export async function followCounts(uid: string): Promise<{
  followers: number; following: number;
}> {
  const [followers, following] = await Promise.all([
    getCountFromServer(query(collection(db, 'follows'), where('followingId', '==', uid))),
    getCountFromServer(query(collection(db, 'follows'), where('followerId', '==', uid))),
  ]);
  return { followers: followers.data().count, following: following.data().count };
}

/* ------------------------------- Comments ------------------------------- */
/* Comments live under the post: resources/{resourceId}/comments/{id}.
 * They load only when a student taps "Comments" (10 at a time, text only),
 * and the count is computed from the subcollection, never stored, so it
 * cannot be forged. firestore.rules enforce: create only as yourself with
 * your real Optima ID/role, 1-1000 characters, delete only your own
 * comment, a comment on your own post, or any comment as admin. */

export const COMMENT_PAGE_SIZE = 10;
export const MAX_COMMENT_CHARS = 1000;

const commentsRef = (resourceId: string) =>
  collection(db, 'resources', resourceId, 'comments');

export async function commentCount(resourceId: string): Promise<number> {
  const snap = await getCountFromServer(commentsRef(resourceId));
  return snap.data().count;
}

export interface CommentPage {
  comments: PostComment[];
  cursor: DocumentSnapshot | null;
  hasMore: boolean;
}

export async function fetchCommentPage(
  resourceId: string,
  cursor?: DocumentSnapshot | null,
): Promise<CommentPage> {
  const base = [commentsRef(resourceId), orderBy('createdAtMs', 'asc')];
  const q = cursor
    ? query(...(base as [any, any]), startAfter(cursor), limit(COMMENT_PAGE_SIZE))
    : query(...(base as [any, any]), limit(COMMENT_PAGE_SIZE));
  const snap = await getDocs(q);
  return {
    comments: snap.docs.map((d) => ({
      ...(d.data() as Omit<PostComment, 'id' | 'resourceId'>),
      id: d.id,
      resourceId,
    })),
    cursor: snap.docs.length ? snap.docs[snap.docs.length - 1] : null,
    hasMore: snap.docs.length === COMMENT_PAGE_SIZE,
  };
}

export async function addComment(
  profile: UserProfile,
  resourceId: string,
  content: string,
): Promise<PostComment> {
  const text = content.trim();
  if (!profile.uid || profile.uid === 'guest') throw new Error('Sign in to comment.');
  if (profile.accountStatus === 'suspended') {
    throw new Error('Your account is suspended, so you cannot comment. Contact the admin.');
  }
  if (!text) throw new Error('Write something first.');
  if (text.length > MAX_COMMENT_CHARS) {
    throw new Error(`Comments are limited to ${MAX_COMMENT_CHARS} characters.`);
  }
  const data = {
    authorId: profile.uid,
    authorName: profile.name,
    authorOptimaId: profile.optimaId ?? '',
    authorRole: profile.role ?? 'student',
    content: text,
    createdAtMs: Date.now(),
  };
  const ref = await addDoc(commentsRef(resourceId), data);
  return { ...data, id: ref.id, resourceId };
}

export async function deleteComment(
  resourceId: string,
  commentId: string,
): Promise<void> {
  await deleteDoc(doc(db, 'resources', resourceId, 'comments', commentId));
}
