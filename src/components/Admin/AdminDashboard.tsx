import React, { useCallback, useEffect, useState } from 'react';
import { ShieldCheck, RefreshCw, Trash2, Users, BookOpen, MessageSquare } from 'lucide-react';
import { AccessibilitySettings, UserProfile } from '../../types';
import { useAuth } from '../../lib/AuthContext';
import { db, collection, getDocs, doc, updateDoc, deleteDoc } from '../../lib/firebase';

/**
 * Admin dashboard — real moderation over Firestore.
 *
 * Reachable only when profile.role === 'admin' (Navbar hides the entry and
 * App refuses the tab otherwise). That client check is convenience, not
 * security: firestore.rules independently require the caller's own
 * users/{uid}.role to be 'admin' for every write done here, so a non-admin
 * who forced this component to render would still be denied by Firestore.
 *
 * The first admin cannot be created here (nobody is admin yet). Bootstrap by
 * setting role: 'admin' on your own users/{uid} document in the Firebase
 * console — see DEPLOYMENT.md.
 */

interface AdminDoc {
  id: string;
  data: Record<string, unknown>;
}

const AUTH_STATUSES = ['unverified', 'pending', 'verified', 'rejected'] as const;

async function loadCollection(name: string): Promise<AdminDoc[]> {
  try {
    const snap = await getDocs(collection(db, name));
    return snap.docs.map((d) => ({ id: d.id, data: d.data() as Record<string, unknown> }));
  } catch {
    // Missing collection / rules not deployed yet: show empty, don't crash.
    return [];
  }
}

export const AdminDashboard: React.FC<{ accessibility: AccessibilitySettings }> = () => {
  const { profile, isAdmin } = useAuth();
  const [users, setUsers] = useState<AdminDoc[]>([]);
  const [resources, setResources] = useState<AdminDoc[]>([]);
  const [messages, setMessages] = useState<AdminDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState('');

  const refresh = useCallback(async () => {
    setLoading(true);
    const [u, r, m] = await Promise.all([
      loadCollection('users'),
      loadCollection('resources'),
      loadCollection('messages'),
    ]);
    setUsers(u);
    setResources(r);
    setMessages(m);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (isAdmin) void refresh();
  }, [isAdmin, refresh]);

  if (!isAdmin) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800 dark:border-red-900 dark:bg-red-950/40 dark:text-red-200" role="alert">
        Admin access only. Your account does not have the admin role.
      </div>
    );
  }

  const setUserField = async (uid: string, field: string, value: string, label: string) => {
    if (!window.confirm(`${label}\n\nThis changes the live Firestore document for ${uid}.`)) return;
    try {
      await updateDoc(doc(db, 'users', uid), { [field]: value });
      setNotice(`Updated ${field} for ${uid}.`);
      await refresh();
    } catch (err) {
      setNotice(`Update failed: ${err instanceof Error ? err.message : 'unknown error'}`);
    }
  };

  const deleteEntry = async (coll: 'resources' | 'messages', id: string) => {
    if (!window.confirm(`Delete ${coll}/${id} permanently? This cannot be undone.`)) return;
    try {
      await deleteDoc(doc(db, coll, id));
      setNotice(`Deleted ${coll}/${id}.`);
      await refresh();
    } catch (err) {
      setNotice(`Delete failed: ${err instanceof Error ? err.message : 'unknown error'}`);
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
          </h2>
          <button type="button" onClick={() => void refresh()} className={btn}>
            <RefreshCw className="mr-1 inline h-3.5 w-3.5" /> Refresh
          </button>
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Signed in as {profile.name} ({profile.email ?? profile.uid}) · role: admin ·{' '}
          {users.length} users · {resources.length} resources · {messages.length} messages in Firestore.
        </p>
        {notice && (
          <p className="mt-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200" role="status">
            {notice}
          </p>
        )}
      </header>

      {loading ? (
        <div className={card} role="status">Loading Firestore collections…</div>
      ) : (
        <>
          <div className={card}>
            <h3 className="mb-3 flex items-center gap-2 font-extrabold">
              <Users className="h-4 w-4" /> Users
            </h3>
            {users.length === 0 ? (
              <p className="text-sm text-slate-500">No user documents yet. They appear after students sign in.</p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.map(({ id, data }) => {
                  const u = data as Partial<UserProfile>;
                  return (
                    <li key={id} className="flex flex-wrap items-center gap-2 py-3 text-sm">
                      <span className="min-w-40 flex-1">
                        <span className="font-bold">{u.name ?? '(no name)'}</span>{' '}
                        <span className="text-xs text-slate-500">{u.email ?? id}</span>
                        <span className="block text-xs text-slate-500">
                          {u.university || 'No university'} · role: <b>{u.role ?? 'student'}</b> · status:{' '}
                          <b>{u.authenticityStatus ?? 'unverified'}</b> · {u.reputationPoints ?? 0} pts
                        </span>
                      </span>
                      <label className="text-xs">
                        Status{' '}
                        <select
                          className="rounded-lg border border-slate-300 bg-transparent px-1.5 py-1 dark:border-slate-700"
                          value={u.authenticityStatus ?? 'unverified'}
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
                      <button
                        type="button"
                        className={btn}
                        onClick={() =>
                          void setUserField(id, 'role', u.role === 'admin' ? 'student' : 'admin',
                            u.role === 'admin'
                              ? `Remove admin role from ${u.name ?? id}?`
                              : `Make ${u.name ?? id} an ADMIN? They will gain full moderation power.`)
                        }
                      >
                        {u.role === 'admin' ? 'Remove admin' : 'Make admin'}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className={card}>
            <h3 className="mb-3 flex items-center gap-2 font-extrabold">
              <BookOpen className="h-4 w-4" /> Resources
            </h3>
            {resources.length === 0 ? (
              <p className="text-sm text-slate-500">
                No resource documents in Firestore yet. Seed catalogue items in the app are not Firestore documents.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                {resources.map(({ id, data }) => (
                  <li key={id} className="flex items-center gap-2 py-2.5 text-sm">
                    <span className="flex-1 truncate">
                      <b>{String(data.title ?? id)}</b>{' '}
                      <span className="text-xs text-slate-500">{String(data.courseCode ?? '')}</span>
                    </span>
                    <button type="button" className={btn} onClick={() => void deleteEntry('resources', id)}>
                      <Trash2 className="mr-1 inline h-3.5 w-3.5" /> Delete
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className={card}>
            <h3 className="mb-3 flex items-center gap-2 font-extrabold">
              <MessageSquare className="h-4 w-4" /> Messages
            </h3>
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
          </div>
        </>
      )}
    </section>
  );
};
