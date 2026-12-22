import React, { useEffect, useState } from 'react';
import { UserPlus, UserCheck } from 'lucide-react';
import { useAuth } from '../../lib/AuthContext';
import { followCounts, isFollowing, setFollowing } from '../../lib/social';

/** Follow/unfollow a poster, with their real follower/following counts.
 *  Counts come from the follows collection, so they cannot be forged. */
export const FollowButton: React.FC<{ authorId?: string; authorName?: string }> = ({
  authorId,
  authorName,
}) => {
  const { profile, isGuest, setIsAuthModalOpen } = useAuth();
  const [following, setFollowingState] = useState(false);
  const [counts, setCounts] = useState<{ followers: number; following: number } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!authorId) return;
    let alive = true;
    followCounts(authorId).then((c) => alive && setCounts(c)).catch(() => {});
    isFollowing(profile.uid, authorId)
      .then((f) => alive && setFollowingState(f)).catch(() => {});
    return () => { alive = false; };
  }, [authorId, profile.uid]);

  if (!authorId) return null;
  const isMe = profile.uid === authorId;

  const toggle = async () => {
    if (isGuest || !profile.uid || profile.uid === 'guest') {
      setIsAuthModalOpen(true);
      return;
    }
    setBusy(true);
    try {
      await setFollowing(profile.uid, authorId, !following);
      setFollowingState(!following);
      setCounts((c) => c && {
        ...c,
        followers: Math.max(0, c.followers + (following ? -1 : 1)),
      });
    } catch {
      /* rules/offline: leave state unchanged */
    } finally {
      setBusy(false);
    }
  };

  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <span className="text-[11px] text-slate-500 dark:text-slate-400">
        {counts ? `${counts.followers} followers · ${counts.following} following` : '… followers'}
      </span>
      {!isMe && (
        <button
          type="button"
          onClick={toggle}
          disabled={busy}
          aria-pressed={following}
          aria-label={`${following ? 'Unfollow' : 'Follow'} ${authorName || 'this student'}`}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold disabled:opacity-50 ${
            following
              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
              : 'bg-indigo-600 text-white hover:bg-indigo-500'
          }`}
        >
          {following ? <UserCheck className="h-3 w-3" /> : <UserPlus className="h-3 w-3" />}
          {following ? 'Following' : 'Follow'}
        </button>
      )}
    </span>
  );
};
