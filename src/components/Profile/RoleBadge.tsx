import React from 'react';
import { Shield, ShieldCheck } from 'lucide-react';
import type { UserRole } from '../../types';

/** Small Admin / Super Admin badge. Students get no badge. The role shown
 *  here is a snapshot from the post/comment; firestore.rules are what
 *  actually grant power, and they read the live profile role. */
export const RoleBadge: React.FC<{ role?: UserRole }> = ({ role }) => {
  if (role === 'super_admin') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-extrabold text-amber-800 dark:bg-amber-950/70 dark:text-amber-300">
        <ShieldCheck className="h-3 w-3" /> Super Admin
      </span>
    );
  }
  if (role === 'admin') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-extrabold text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300">
        <Shield className="h-3 w-3" /> Admin
      </span>
    );
  }
  return null;
};
