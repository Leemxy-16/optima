import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck, RefreshCw, Trash2, Users, BookOpen, MessageSquare, Search,
} from 'lucide-react';
import { AccessibilitySettings, UserProfile, UserRole } from '../../types';
import { useAuth } from '../../lib/AuthContext';
import {
  db, collection, getDocs, doc, updateDoc, deleteDoc, query, where,
  orderBy, limit, startAfter, getCountFromServer, type DocumentSnapshot,
} from '../../lib/firebase';
import { RoleBadge } from '../Profile/RoleBadge';

/**
 * Admin dashboard — account records and real moderation over Firestore.
 *
 * Two levels (firestore.rules enforce both server-side; this UI only
 * shows what your level may do):
 *  - admin: view account records, set authenticity status, delete any
 *    post/comment/message. Cannot change roles, suspend, or touch a
 *    super admin's profile.
 *  - super_admin: everything above, plus promote/demote admins and
 *    super admins, suspend/reactivate accounts, and delete account
 *    records. A super admin cannot change their own role or suspend
 *    themselves, so the platform can never lock itself out from here.
 *
 * Bootstrap: nobody can self-promote in the app. The owner signs in once,
 * then sets role: 'super_admin' on their own users/{uid} document in the
 * Firebase console — see DEPLOYMENT.md.
 *
 * Low data: every list loads 20 records at a time, on tap. Post/follower
 * counts load per account only when asked.
 */

const PAGE_SIZE = 20;
const AUTH_STATUSES = ['unverified', 'pending', 'verified', 'rejected'] as const;
const ROLES: UserRole[] = ['student', 'admin', 'super_admin'];

interface AdminDoc {
  id: string;
  data: Record<string, unknown>;
}

interface Page {
  docs: AdminDoc[];
  cursor: DocumentSnapshot | null;
  hasMore: boolean;
}

async function loadPage(
  name: string,
  orderField: string,
  cursor?: DocumentSnapshot | null,
): Promise<Page> {
  try {
    const base = [collection(db, name), orderBy(orderField, 'desc')];
    const q = cursor
      ? query(...(base as [any, any]), startAfter(cursor), limit(PAGE_SIZE))
      : query(...(base as [any, any]), limit(PAGE_SIZE));
    const snap = await getDocs(q);
    return {
      docs: snap.docs.map((d) => ({ id: d.id, data: d.data() as Record<string, unknown> })),
      cursor: snap.docs.length ? snap.docs[snap.docs.length - 1] : null,
      hasMore: snap.docs.length === PAGE_SIZE,
    };
  } catch {
    return { docs: [], cursor: null, hasMore: false };
  }
}

export const AdminDashboard: React.FC<{ accessibility: AccessibilitySettings }> = () => {
  const { profile, isAdmin, isSuperAdmin } = useAuth();
  const [users, setUsers] = useState<AdminDoc[]>([]);
  const [usersCursor, setUsersCursor] = useState<DocumentSnapshot | null>(null);
  const [usersMore, setUsersMore] = useState(false);
  const [resources, setResources] = useState<AdminDoc[]>([]);
  const [resourcesCursor, setResourcesCursor] = useState<DocumentSnapshot | null>(null);
  const [resourcesMore, setResourcesMore] = useState(false);
  const [messages, setMessages] = useState<AdminDoc[]>([]);
  const [messagesCursor, setMessagesCursor] = useState<DocumentSnapshot | null>(null);
  const [messagesMore, setMessagesMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [counts, setCounts] = useState<Record<string, string>>({});

  const refresh = useCallback(async () => {
    setLoading(true);
    const [u, r, m] = await Promise.all([
      loadPage('users', 'createdAt'),
      loadPage('resources', 'createdAtMs'),
      loadPage('messages', 'timestamp'),
    ]);
    setUsers(u.docs); setUsersCursor(u.cursor); setUsersMore(u.hasMore);
    setResources(r.docs); setResourcesCursor(r.cursor); setResourcesMore(r.hasMore);
    setMessages(m.docs); setMessagesCursor(m.cursor); setMessagesMore(m.hasMore);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (isAdmin) void refresh();
  }, [isAdmin, refresh]);

  const visibleUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter(({ id, data }) => {
      const u = data as Partial<UserProfile>;
      return [u.name, u.email, u.optimaId, u.university, u.department, id]
        .some((v) => (v ?? '').toLowerCase().includes(q));
    });
  }, [users, search]);

  if (!isAdmin) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200" role="alert">
        Admin access only. Your account does not have the admin role.
      </div>
    );
  }

  const fail = (err: unknown) =>
    setNotice(`Failed: ${err instanceof Error ? err.message : 'unknown error'}`);

  /** Exact Optima ID search hits Firestore directly, so it finds accounts
   *  beyond the pages loaded so far. Name/email search filters loaded rows. */
  const searchByOptimaId = async () => {
    const id = search.trim().toUpperCase();
    if (!/^OPT-[A-Z2-9]{6}$/.test(id)) {
      setNotice('Type a full Optima ID like OPT-7K4QX2, then tap Search ID. ' +
        'Name/email typing filters the accounts already loaded.');
      return;
    }
    try {
      const snap = await getDocs(
        query(collection(db, 'users'), where('optimaId', '==', id), limit(5)),
      );
      if (snap.empty) {
        setNotice(`No account found with ID ${id}.`);
        return;
      }
      setUsers(snap.docs.map((d) => ({ id: d.id, data: d.data() as Record<string, unknown> })));
      setUsersMore(false);
      setNotice(`Found ${snap.size} account(s) with ID ${id}. Tap Refresh to return to the full list.`);
    } catch (err) {
      fail(err);
    }
  };

  const loadCounts = async (uid: string) => {
    setCounts((c) => ({ ...c, [uid]: 'counting…' }));
    try {
      const [posts, followers, following] = await Promise.all([
        getCountFromServer(query(collection(db, 'resources'), where('authorId', '==', uid))),
        getCountFromServer(query(collection(db, 'follows'), where('followingId', '==', uid))),
        getCountFromServer(query(collection(db, 'follows'), where('followerId', '==', uid))),
      ]);
      setCounts((c) => ({
        ...c,
        [uid]: `${posts.data().count} posts · ${followers.data().count} followers · ${following.data().count} following`,
      }));
    } catch (err) {
      fail(err);
    }
  };

  const setUserField = async (uid: string, field: string, value: string, label: string) => {
    if (!window.confirm(`${label}\n\nThis changes the live Firestore document for ${uid}.`)) return;
    try {
      await updateDoc(doc(db, 'users', uid), { [field]: value });
      setNotice(`Updated ${field} for ${uid}.`);
      await refresh();
    } catch (err) {
      fail(err);
    }
  };

  const deleteEntry = async (coll: 'resources' | 'messages' | 'users', id: string) => {
    const extra = coll === 'users'
      ? ' This deletes the profile record only; their sign-in account still exists in Firebase Auth.'
      : '';
    if (!window.confirm(`Delete ${coll}/${id} permanently? This cannot be undone.${extra}`)) return;
    try {
      await deleteDoc(doc(db, coll, id));
      setNotice(`Deleted ${coll}/${id}.`);
      await refresh();
    } catch (err) {
      fail(err);
    }
  };

  const loadMore = async (which: 'users' | 'resources' | 'messages') => {
    if (which === 'users') {
      const page = await loadPage('users', 'createdAt', usersCursor);
      setUsers((prev) => [...prev, ...page.docs]);
      setUsersCursor(page.cursor); setUsersMore(page.hasMore);
    } else if (which === 'resources') {
      const page = await loadPage('resources', 'createdAtMs', resourcesCursor);
      setResources((prev) => [...prev, ...page.docs]);
      setResourcesCursor(page.cursor); setResourcesMore(page.hasMore);
    } else {
      const page = await loadPage('messages', 'timestamp', messagesCursor);
      setMessages((prev) => [...prev, ...page.docs]);
      setMessagesCursor(page.cursor); setMessagesMore(page.hasMore);
    }
  };

  const card =
    'rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900';
  const btn =
    'rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700';

  return (
    <section className="space-y-5" aria-label="Admin dashboard">
      <header className={card}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-lg font-extrabold">
            <ShieldCheck className="h-5 w-5 text-indigo-500" /> Admin Dashboard
            <RoleBadge role={profile.role} />
          </h2>
          <button type="button" onClick={() => void refresh()} className={btn}>
            <RefreshCw className="mr-1 inline h-3.5 w-3.5" /> Refresh
          </button>
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Signed in as {profile.name}
          {profile.optimaId ? ` (${profile.optimaId})` : ''} · role: {profile.role} ·{' '}
          showing {users.length} accounts · {resources.length} resources · {messages.length} messages
          (20 at a time, load more on tap).
          {isSuperAdmin
            ? ' As super admin you can change roles, suspend accounts and delete account records.'
            : ' Role changes and suspension are super-admin only.'}
        </p>
        {notice && (
          <p className="mt-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200" role="status">
            {notice}
          </p>
        )}
      </header>

      {loading ? (
        <div className={card} role="status">Loading account records…</div>
      ) : (
        <>
          <div className={card}>
            <h3 className="mb-3 flex items-center gap-2 font-extrabold">
              <Users className="h-4 w-4" /> Account records
            </h3>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <label className="flex min-w-56 flex-1 items-center gap-2 rounded-lg border border-slate-300 px-2.5 py-1.5 dark:border-slate-700">
                <Search className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name, email or Optima ID…"
                  aria-label="Search accounts"
                  className="w-full bg-transparent text-xs focus:outline-none"
                />
              </label>
              <button type="button" className={btn} onClick={() => void searchByOptimaId()}>
                Search ID
              </button>
            </div>

            {visibleUsers.length === 0 ? (
              <p className="text-sm text-slate-500">
                No accounts match. They appear after students sign in.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {visibleUsers.map(({ id, data }) => {
                  const u = data as Partial<UserProfile>;
                  const role = (u.role ?? 'student') as UserRole;
                  const isSelf = id === profile.uid;
                  const suspended = u.accountStatus === 'suspended';
                  return (
                    <li key={id} className="space-y-2 py-3 text-sm">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="min-w-40 flex-1">
                          <span className="font-bold">{u.name ?? '(no name)'}</span>{' '}
                          <RoleBadge role={role} />
                          {suspended && (
                            <span className="ml-1 rounded-full bg-red-100 px-2 py-0.5 text-[10px] font-extrabold text-red-700 dark:bg-red-950 dark:text-red-300">
                              Suspended
                            </span>
                          )}
                          <span className="block text-xs text-slate-500">
                            <span className="font-mono font-bold">{u.optimaId ?? 'no ID yet'}</span>
                            {' · '}{u.email ?? 'no email'}
                          </span>
                          <span className="block text-xs text-slate-500">
                            {[u.university, u.department].filter(Boolean).join(' · ') || 'No university'}
                            {' · status: '}<b>{u.authenticityStatus ?? 'unverified'}</b>
                            {' · '}{u.reputationPoints ?? 0} pts
                          </span>
                          <span className="block text-[11px] text-slate-400">
                            Joined {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'unknown'}
                            {' · last active '}
                            {u.lastActiveAt ? new Date(u.lastActiveAt).toLocaleDateString() : 'unknown'}
                            {' · uid '}<span className="font-mono">{id}</span>
                          </span>
                          {counts[id] && (
                            <span className="block text-[11px] font-semibold text-slate-500">{counts[id]}</span>
                          )}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button type="button" className={btn} onClick={() => void loadCounts(id)}>
                          Post/follower counts
                        </button>

                        <label className="text-xs">
                          Status{' '}
                          <select
                            className="rounded-lg border border-slate-300 bg-transparent px-1.5 py-1 dark:border-slate-700"
                            value={u.authenticityStatus ?? 'unverified'}
                            disabled={!isSuperAdmin && role === 'super_admin'}
                            onChange={(e) =>
                              void setUserField(id, 'authenticityStatus', e.target.value,
                                `Set authenticity status of ${u.name ?? id} to "${e.target.value}"?`)
                            }
                          >
                            {AUTH_STATUSES.map((s) => (
                              <option key={s} value={s}>{s}</option>
                            ))}
                          </select>
                        </label>

                        {isSuperAdmin && (
                          <>
                            <label className="text-xs">
                              Role{' '}
                              <select
                                className="rounded-lg border border-slate-300 bg-transparent px-1.5 py-1 dark:border-slate-700"
                                value={role}
                                disabled={isSelf}
                                title={isSelf ? 'You cannot change your own role' : undefined}
                                onChange={(e) =>
                                  void setUserField(id, 'role', e.target.value,
                                    `Change ${u.name ?? id} (${u.optimaId ?? id}) from ${role} to ${e.target.value}?` +
                                    (e.target.value === 'super_admin'
                                      ? ' A super admin can promote/demote anyone and suspend accounts.'
                                      : ''))
                                }
                              >
                                {ROLES.map((r) => (
                                  <option key={r} value={r}>{r}</option>
                                ))}
                              </select>
                            </label>
                            <button
                              type="button"
                              className={btn}
                              disabled={isSelf}
                              title={isSelf ? 'You cannot suspend yourself' : undefined}
                              onClick={() =>
                                void setUserField(
                                  id, 'accountStatus', suspended ? 'active' : 'suspended',
                                  suspended
                                    ? `Reactivate ${u.name ?? id}? They will be able to post and comment again.`
                                    : `Suspend ${u.name ?? id}? They will not be able to post, comment or follow.`,
                                )
                              }
                            >
                              {suspended ? 'Reactivate' : 'Suspend'}
                            </button>
                            <button
                              type="button"
                              className={btn}
                              disabled={isSelf}
                              title={isSelf ? 'You cannot delete your own account record' : undefined}
                              onClick={() => void deleteEntry('users', id)}
                            >
                              <Trash2 className="mr-1 inline h-3.5 w-3.5" /> Delete record
                            </button>
                          </>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
            {usersMore && (
              <button type="button" className={`${btn} mt-3`} onClick={() => void loadMore('users')}>
                Load more accounts
              </button>
            )}
          </div>

          <div className={card}>
            <h3 className="mb-3 flex items-center gap-2 font-extrabold">
              <BookOpen className="h-4 w-4" /> Resources
            </h3>
            {resources.length === 0 ? (
              <p className="text-sm text-slate-500">No resource documents in Firestore yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {resources.map(({ id, data }) => (
                  <li key={id} className="flex items-center gap-2 py-2.5 text-sm">
                    <span className="flex-1 truncate">
                      <b>{String(data.title ?? id)}</b>{' '}
                      <span className="text-xs text-slate-500">
                        {String(data.courseCode ?? '')}
                        {data.author && typeof data.author === 'object'
                          ? ` · ${String((data.author as Record<string, unknown>).name ?? '')} ${String((data.author as Record<string, unknown>).optimaId ?? '')}`
                          : ''}
                      </span>
                    </span>
                    <button type="button" className={btn} onClick={() => void deleteEntry('resources', id)}>
                      <Trash2 className="mr-1 inline h-3.5 w-3.5" /> Delete
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {resourcesMore && (
              <button type="button" className={`${btn} mt-3`} onClick={() => void loadMore('resources')}>
                Load more resources
              </button>
            )}
          </div>

          <div className={card}>
            <h3 className="mb-3 flex items-center gap-2 font-extrabold">
              <MessageSquare className="h-4 w-4" /> Messages
            </h3>
            <p className="mb-2 text-xs text-slate-500">
              Comments are moderated from the feed: admins see a Delete button on every comment.
            </p>
            {messages.length === 0 ? (
              <p className="text-sm text-slate-500">No message documents in Firestore yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {messages.map(({ id, data }) => (
                  <li key={id} className="flex items-center gap-2 py-2.5 text-sm">
                    <span className="flex-1 truncate">
                      <b>{String(data.senderName ?? data.senderId ?? 'Unknown')}</b>:{' '}
                      {String(data.content ?? '').slice(0, 120)}
                    </span>
                    <button type="button" className={btn} onClick={() => void deleteEntry('messages', id)}>
                      <Trash2 className="mr-1 inline h-3.5 w-3.5" /> Delete
                    </button>
                  </li>
                ))}
              </ul>
            )}
            {messagesMore && (
              <button type="button" className={`${btn} mt-3`} onClick={() => void loadMore('messages')}>
                Load more messages
              </button>
            )}
          </div>
        </>
      )}
    </section>
  );
};
