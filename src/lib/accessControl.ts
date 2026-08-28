/**
 * Guest Mode access control.
 *
 * Optima is browsable without an account so a student can judge whether it is
 * worth joining before being asked for anything. That preview is deliberately
 * generous on *reading* and closed on *participating* — a guest can scroll the
 * Home feed and watch EduReels, but uploading, commenting, chatting and Study
 * Sync all prompt for sign-in.
 *
 * The rules live here as data rather than being scattered through components,
 * for two reasons: a single place to audit what a guest can reach, and a
 * single place to change it. This is the SPA equivalent of the route-guard
 * table you would put in Next.js middleware; if the app is ported, this module
 * is what middleware.ts would import.
 */

import { NavigationTab } from '../types';

/** Every action a guest might attempt that needs an account. */
export type GatedAction =
  | 'upload_resource'
  | 'comment'
  | 'upvote'
  | 'bookmark'
  | 'open_chat'
  | 'open_study_sync'
  | 'edit_profile'
  | 'verify_authenticity'
  | 'ask_ai';

/** Why the modal opened. Drives the copy a guest actually reads. */
export interface AuthPrompt {
  /** Short headline, e.g. "Join to share your notes". */
  title: string;
  /** One line explaining what unlocks. */
  message: string;
}

const DEFAULT_PROMPT: AuthPrompt = {
  title: 'Sign Up or Log In to view more',
  message: 'Create a free account to unlock the full Optima academic network.',
};

/**
 * Views a guest may open. Everything not listed here is gated.
 *
 * Home and EduReels are the shop window — they carry the public feed and the
 * free YouTube course material, which is exactly what demonstrates value.
 * Simulation Lab is included because it is self-contained and writes nothing.
 */
export const GUEST_ALLOWED_TABS: ReadonlySet<NavigationTab> = new Set<NavigationTab>([
  'academic_hub',
  'academic_repository',
  'academic_reels',
  'interactive_sandbox',
]);

/** Per-view sign-in copy, so the prompt names the thing the guest reached for. */
const TAB_PROMPTS: Partial<Record<NavigationTab, AuthPrompt>> = {
  study_chat: {
    title: 'Sign Up or Log In to view more',
    message: 'Peer Chat connects you to students on your course in real time. Create an account to join the conversation.',
  },
  study_sync: {
    title: 'Sign Up or Log In to view more',
    message: 'Study Sync matches you with peers who are revising the same topics. We need a profile to match you.',
  },
  university_network: {
    title: 'Sign Up or Log In to view more',
    message: 'The Campus Network shows students and resources from your university. Tell us where you study to get in.',
  },
  curriculum_modernizer: {
    title: 'Sign Up or Log In to view more',
    message: 'Curriculum AI maps your department syllabus against current industry practice. Sign in to run it.',
  },
  ai_assistant: {
    title: 'Sign Up or Log In to view more',
    message: 'Theory Tutor keeps the context of your courses between sessions, so it needs an account.',
  },
  diagram_accessibility: {
    title: 'Sign Up or Log In to view more',
    message: 'The Diagram Accessibility Studio saves your generated descriptions to your profile. Sign in to use it.',
  },
};

/** Per-action sign-in copy. */
const ACTION_PROMPTS: Record<GatedAction, AuthPrompt> = {
  upload_resource: {
    title: 'Sign Up or Log In to view more',
    message: 'Sharing study material earns you Reputation Points — and points need an account to live in.',
  },
  comment: {
    title: 'Sign Up or Log In to view more',
    message: 'Join Optima to answer questions and add clarifications. Helpful comments earn +15 points.',
  },
  upvote: {
    title: 'Sign Up or Log In to view more',
    message: 'Votes decide what rises in the feed, so they are tied to real student accounts.',
  },
  bookmark: {
    title: 'Sign Up or Log In to view more',
    message: 'Create an account to save resources and reach them from any device.',
  },
  open_chat: {
    title: 'Sign Up or Log In to view more',
    message: 'Peer Chat connects you to students on your course in real time. Create an account to join in.',
  },
  open_study_sync: {
    title: 'Sign Up or Log In to view more',
    message: 'Study Sync matches you with peers revising the same topics. We need a profile to match you.',
  },
  edit_profile: {
    title: 'Sign Up or Log In to view more',
    message: 'Sign in to set up your university, department and academic level.',
  },
  verify_authenticity: {
    title: 'Sign Up or Log In to view more',
    message: 'Student verification is attached to your account. Sign in to start it.',
  },
  ask_ai: {
    title: 'Sign Up or Log In to view more',
    message: 'Theory Tutor remembers your courses between sessions, so it needs an account.',
  },
};

export function isTabAllowedForGuest(tab: NavigationTab): boolean {
  return GUEST_ALLOWED_TABS.has(tab);
}

export function promptForTab(tab: NavigationTab): AuthPrompt {
  return TAB_PROMPTS[tab] ?? DEFAULT_PROMPT;
}

export function promptForAction(action: GatedAction): AuthPrompt {
  return ACTION_PROMPTS[action] ?? DEFAULT_PROMPT;
}

/**
 * How far a guest may scroll before the feed asks them to sign in. Reading a
 * few items proves the content is real; reading everything removes the reason
 * to join.
 */
export const GUEST_FEED_PREVIEW_LIMIT = 4;

/** How many EduReels a guest may watch before the same nudge appears. */
export const GUEST_REELS_PREVIEW_LIMIT = 3;
