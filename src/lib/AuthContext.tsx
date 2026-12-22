import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  auth,
  db,
  googleProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut as fbSignOut,
  onAuthStateChanged,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  FirebaseUser,
  ConfirmationResult,
} from './firebase';
import { UserProfile } from '../types';
import { AuthPrompt, GatedAction, promptForAction } from './accessControl';
import { ensureOptimaId } from './identity';
import { propagateAuthorSnapshot } from './social';

export function getReputationTier(points: number): {
  tier: 'Bronze Scholar' | 'Silver Scholar' | 'Gold Contributor' | 'Emerald Fellow' | 'Diamond Mentor';
  badgeColor: string;
  nextTierPoints: number;
  perks: string;
} {
  if (points >= 2000) {
    return {
      tier: 'Diamond Mentor',
      badgeColor: 'bg-cyan-500 text-white border-cyan-400',
      nextTierPoints: 2000,
      perks: 'Top platform visibility, verified badge, curriculum contributor priority'
    };
  }
  if (points >= 1200) {
    return {
      tier: 'Emerald Fellow',
      badgeColor: 'bg-emerald-600 text-white border-emerald-500',
      nextTierPoints: 2000,
      perks: 'Featured in study matching, highlighted posts in feed'
    };
  }
  if (points >= 600) {
    return {
      tier: 'Gold Contributor',
      badgeColor: 'bg-amber-500 text-slate-900 border-amber-400 font-bold',
      nextTierPoints: 1200,
      perks: 'Priority answer ranking, verified peer solution tags'
    };
  }
  if (points >= 300) {
    return {
      tier: 'Silver Scholar',
      badgeColor: 'bg-slate-300 text-slate-900 border-slate-400',
      nextTierPoints: 600,
      perks: 'Peer chat room hosting, note review badges'
    };
  }
  return {
    tier: 'Bronze Scholar',
    badgeColor: 'bg-orange-800/80 text-orange-100 border-orange-700',
    nextTierPoints: 300,
    perks: 'Basic access to OER repository, EduReels, and simulation lab'
  };
}

/* ------------------------------------------------------------------------ */
/* Storage keys                                                              */
/* ------------------------------------------------------------------------ */

/**
 * Cached profiles are namespaced per uid. A shared laptop is the norm in a
 * Nigerian campus lab, and a single global key meant the next person to open
 * Optima saw the previous student's name, points and university until
 * Firestore replied.
 */
const profileCacheKey = (uid: string) => `optima_profile_${uid}`;

/**
 * Anything a signed-out visitor tells us during onboarding (university,
 * department, level, interests). Carried into the Firestore document on first
 * sign-in so choosing a university as a guest is not wasted work.
 */
const GUEST_DRAFT_KEY = 'optima_guest_draft';

/** Legacy single-tenant key from before profiles were namespaced. */
const LEGACY_PROFILE_KEY = 'optima_student_profile';

/** Fields a guest may fill in before having an account. */
type GuestDraft = Pick<
  UserProfile,
  'university' | 'collegeOrFaculty' | 'department' | 'major' | 'academicYear' | 'interestedTopics' | 'name'
>;

const GUEST_DRAFT_FIELDS: (keyof GuestDraft)[] = [
  'university',
  'collegeOrFaculty',
  'department',
  'major',
  'academicYear',
  'interestedTopics',
  'name',
];

/** Points a brand-new verified account starts with. */
const NEW_ACCOUNT_POINTS = 50;

/* ------------------------------------------------------------------------ */
/* Profiles                                                                  */
/* ------------------------------------------------------------------------ */

/**
 * The profile a signed-out visitor browses with. Deliberately empty of
 * achievement: zero points, unverified, no matric number. An earlier version
 * of this shipped a fully-populated demo student, which meant guests saw 450
 * points they had not earned and — worse — those points were used to seed the
 * Firestore document on first sign-in.
 */
const GUEST_PROFILE: UserProfile = {
  uid: 'guest',
  email: null,
  phoneNumber: '',
  isPhoneVerified: false,
  name: 'Guest',
  avatar:
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  university: '',
  collegeOrFaculty: '',
  department: '',
  major: '',
  academicYear: '',
  bio: 'Previewing Optima. Sign up to build your academic profile.',
  reputationPoints: 0,
  reputationTier: 'Bronze Scholar',
  authenticityStatus: 'unverified',
  role: 'student',
  matricNumber: '',
  verifiedContributionsCount: 0,
  solvedDoubtsCount: 0,
  studyStreakDays: 0,
  primarySkills: [],
  interestedTopics: [],
  createdAt: new Date().toISOString(),
};

function readGuestDraft(): Partial<GuestDraft> {
  try {
    const raw = localStorage.getItem(GUEST_DRAFT_KEY);
    return raw ? (JSON.parse(raw) as Partial<GuestDraft>) : {};
  } catch {
    return {};
  }
}

function writeGuestDraft(draft: Partial<GuestDraft>): void {
  try {
    localStorage.setItem(GUEST_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    /* Private-mode Safari: the draft simply will not survive a reload. */
  }
}

/** A guest profile with whatever the visitor has already told us folded in. */
function guestProfileWithDraft(): UserProfile {
  return { ...GUEST_PROFILE, ...readGuestDraft() };
}

/* ------------------------------------------------------------------------ */
/* Context                                                                   */
/* ------------------------------------------------------------------------ */

interface AuthContextType {
  user: FirebaseUser | null;
  profile: UserProfile;
  loading: boolean;
  /** True whenever there is no Firebase user — i.e. Guest Mode is active. */
  isGuest: boolean;
  /** True for admin and super_admin profiles (moderation power). */
  isAdmin: boolean;
  /** True only for role 'super_admin': role changes, suspension, accounts. */
  isSuperAdmin: boolean;
  /** True while a signed-in user's Firestore profile is still being fetched. */
  profileSyncing: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithPhone: (phoneNumber: string, otpCode: string) => Promise<{ success: boolean; message: string }>;
  requestPhoneOtp: (phoneNumber: string) => Promise<{ success: boolean; message: string }>;
  signOut: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
  addReputationPoints: (points: number, reason?: string) => Promise<void>;
  submitAuthenticityVerification: (matricNumber: string, docName: string, docDataUrl?: string) => Promise<{ success: boolean; score: number }>;
  isProfileDrawerOpen: boolean;
  setIsProfileDrawerOpen: (open: boolean) => void;
  isEditProfileOpen: boolean;
  setIsEditProfileOpen: (open: boolean) => void;
  isAuthModalOpen: boolean;
  setIsAuthModalOpen: (open: boolean) => void;
  /** Contextual copy for the sign-in modal; null when opened generically. */
  authPrompt: AuthPrompt | null;
  /** Open the sign-in modal with explicit copy. */
  openAuthPrompt: (prompt: AuthPrompt) => void;
  /**
   * The guard. Returns true when the caller may proceed; when it returns
   * false it has already opened the sign-in modal with the right message, so
   * callers just bail out.
   */
  requireAuth: (action: GatedAction) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile>(guestProfileWithDraft);
  const [loading, setLoading] = useState(true);
  const [profileSyncing, setProfileSyncing] = useState(false);
  const [isProfileDrawerOpen, setIsProfileDrawerOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authPrompt, setAuthPrompt] = useState<AuthPrompt | null>(null);

  const isGuest = !user;
  const isSuperAdmin = Boolean(user) && profile.role === 'super_admin'
    && profile.accountStatus !== 'suspended';
  const isAdmin = Boolean(user) && profile.accountStatus !== 'suspended'
    && (profile.role === 'admin' || profile.role === 'super_admin');

  /** Live phone-auth handle between "send OTP" and "confirm OTP". */
  const confirmationRef = useRef<ConfirmationResult | null>(null);
  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);
  /** Set when phone auth could not reach Firebase and fell back to local demo. */
  const phoneFallbackRef = useRef(false);

  // One-time migration off the old un-namespaced cache key.
  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_PROFILE_KEY);
    } catch {
      /* Nothing to migrate. */
    }
  }, []);

  // Google sign-in via redirect resolves here on the way back into the app.
  useEffect(() => {
    getRedirectResult(auth).catch((err) => {
      console.warn('Auth redirect catch:', err);
    });
  }, []);

  /* ---------------------------------------------------------------------- */
  /* Cross-device restore                                                    */
  /*                                                                         */
  /* This effect is the whole cross-device story. Signing in on a new phone   */
  /* fires onAuthStateChanged with the same uid, we read that uid's Firestore */
  /* document, and points/profile/saved state come back as they were. The     */
  /* device contributes nothing except a cache.                              */
  /* ---------------------------------------------------------------------- */
  useEffect(() => {
    let unsubscribeDoc: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);

      if (unsubscribeDoc) {
        unsubscribeDoc();
        unsubscribeDoc = null;
      }

      if (!currentUser) {
        // Signed out, or never signed in: back to a clean guest.
        setProfile(guestProfileWithDraft());
        setProfileSyncing(false);
        setLoading(false);
        return;
      }

      const userRef = doc(db, 'users', currentUser.uid);

      // Show this device's last-known copy immediately so a returning student
      // is not staring at a blank profile while the network round-trips.
      let servedFromCache = false;
      try {
        const cached = localStorage.getItem(profileCacheKey(currentUser.uid));
        if (cached) {
          setProfile(JSON.parse(cached) as UserProfile);
          servedFromCache = true;
        }
      } catch {
        /* Ignore a corrupt cache entry; Firestore is the source of truth. */
      }
      // A new device has no cache, so flag that real data is still in flight.
      setProfileSyncing(!servedFromCache);

      try {
        const snap = await getDoc(userRef);

        if (snap.exists()) {
          // Returning account, possibly on a brand-new device.
          const remote = { role: 'student' as const, ...(snap.data() as UserProfile) };
          setProfile(remote);
          cacheProfile(currentUser.uid, remote);
        } else {
          // First sign-in for this account. Seed only from the guest draft —
          // never from whatever profile state happened to be in memory.
          const draft = readGuestDraft();
          const initialDoc: UserProfile = {
            ...GUEST_PROFILE,
            uid: currentUser.uid,
            email: currentUser.email,
            phoneNumber: currentUser.phoneNumber ?? '',
            isPhoneVerified: Boolean(currentUser.phoneNumber),
            name: currentUser.displayName || draft.name || 'Student',
            avatar: currentUser.photoURL || GUEST_PROFILE.avatar,
            university: draft.university ?? '',
            collegeOrFaculty: draft.collegeOrFaculty ?? '',
            department: draft.department ?? '',
            major: draft.major ?? draft.department ?? '',
            academicYear: draft.academicYear ?? '',
            interestedTopics: draft.interestedTopics ?? [],
            bio: 'Active scholar on the Optima academic network.',
            reputationPoints: NEW_ACCOUNT_POINTS,
            reputationTier: getReputationTier(NEW_ACCOUNT_POINTS).tier,
            createdAt: new Date().toISOString(),
          };
          await setDoc(userRef, initialDoc);
          setProfile(initialDoc);
          cacheProfile(currentUser.uid, initialDoc);
          try {
            localStorage.removeItem(GUEST_DRAFT_KEY);
          } catch {
            /* Draft has been consumed either way. */
          }
        }
      } catch (err) {
        console.warn('Could not read user doc from Firestore, using local cache:', err);
      } finally {
        setProfileSyncing(false);
      }

      // Unique public ID: claim one for new accounts and for existing
      // accounts created before Optima IDs existed. Also stamp last
      // active for the admin account records. Best effort: a failure here
      // (offline, rules not yet published) must not block sign-in.
      try {
        const optimaId = await ensureOptimaId(currentUser.uid);
        if (optimaId) {
          setProfile((prev) => (prev.uid === currentUser.uid
            ? { ...prev, optimaId }
            : prev));
        }
        await updateDoc(userRef, { lastActiveAt: new Date().toISOString() });
      } catch (err) {
        console.warn('Optima ID / last-active update deferred:', err);
      }

      // Keep this device live with any change made from another one.
      unsubscribeDoc = onSnapshot(
        userRef,
        (snapshot) => {
          if (snapshot.exists()) {
            const data = { role: 'student' as const, ...(snapshot.data() as UserProfile) };
            setProfile(data);
            cacheProfile(currentUser.uid, data);
          }
        },
        (err) => {
          console.warn('Profile snapshot error:', err);
        }
      );

      setLoading(false);
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeDoc) unsubscribeDoc();
    };
  }, []);

  function cacheProfile(uid: string, data: UserProfile) {
    try {
      localStorage.setItem(profileCacheKey(uid), JSON.stringify(data));
    } catch {
      /* Quota or private mode: the cache is an optimisation, not a requirement. */
    }
  }

  /* ---------------------------------------------------------------------- */
  /* Guest gating                                                            */
  /* ---------------------------------------------------------------------- */

  const openAuthPrompt = useCallback((prompt: AuthPrompt) => {
    setAuthPrompt(prompt);
    setIsAuthModalOpen(true);
  }, []);

  const requireAuth = useCallback(
    (action: GatedAction): boolean => {
      if (user) return true;
      openAuthPrompt(promptForAction(action));
      return false;
    },
    [user, openAuthPrompt]
  );

  // Clearing the prompt when the modal closes stops stale copy reappearing
  // the next time it is opened from a different entry point.
  const handleSetAuthModalOpen = useCallback((open: boolean) => {
    setIsAuthModalOpen(open);
    if (!open) setAuthPrompt(null);
  }, []);

  /* ---------------------------------------------------------------------- */
  /* Sign-in                                                                 */
  /* ---------------------------------------------------------------------- */

  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      handleSetAuthModalOpen(false);
    } catch (err: any) {
      console.warn('Popup sign in failed, trying redirect or fallback:', err);
      if (err.code === 'auth/popup-blocked' || err.code === 'auth/cancelled-popup-request') {
        // Redirect works where popups are blocked, which is common in
        // Android in-app browsers.
        await signInWithRedirect(auth, googleProvider);
      } else {
        throw err;
      }
    }
  };

  /**
   * Firebase phone auth needs a rendered reCAPTCHA widget. Invisible mode
   * keeps it out of the way; the container is created on demand so the DOM
   * node exists whichever screen triggered sign-in.
   */
  const ensureRecaptcha = (): RecaptchaVerifier => {
    if (recaptchaRef.current) return recaptchaRef.current;

    const CONTAINER_ID = 'optima-recaptcha-container';
    if (!document.getElementById(CONTAINER_ID)) {
      const host = document.createElement('div');
      host.id = CONTAINER_ID;
      document.body.appendChild(host);
    }

    recaptchaRef.current = new RecaptchaVerifier(auth, CONTAINER_ID, { size: 'invisible' });
    return recaptchaRef.current;
  };

  const resetRecaptcha = () => {
    try {
      recaptchaRef.current?.clear();
    } catch {
      /* Already torn down. */
    }
    recaptchaRef.current = null;
  };

  const requestPhoneOtp = async (
    phoneNumber: string
  ): Promise<{ success: boolean; message: string }> => {
    const trimmed = phoneNumber.trim();
    if (!trimmed || trimmed.replace(/\D/g, '').length < 9) {
      return { success: false, message: 'Please enter a valid mobile number (e.g. +234 801 234 5678).' };
    }
    // Firebase requires E.164. Nigerian numbers are the common case, so a
    // leading 0 is rewritten to +234 rather than rejected.
    const e164 = trimmed.startsWith('+')
      ? trimmed.replace(/[^\d+]/g, '')
      : `+234${trimmed.replace(/\D/g, '').replace(/^0/, '')}`;

    try {
      const confirmation = await signInWithPhoneNumber(auth, e164, ensureRecaptcha());
      confirmationRef.current = confirmation;
      phoneFallbackRef.current = false;
      return { success: true, message: `We sent a 6-digit code to ${e164}.` };
    } catch (err: any) {
      // Phone auth needs an authorised domain, a billing-enabled project and a
      // reCAPTCHA key. None of that holds on localhost, so rather than looking
      // broken in development we fall back to a local-only flow — and say so,
      // because a simulated sign-in genuinely will not follow you to another
      // device.
      console.warn('Firebase phone auth unavailable, using local fallback:', err);
      resetRecaptcha();
      confirmationRef.current = null;
      phoneFallbackRef.current = true;

      const reason =
        err?.code === 'auth/unauthorized-domain'
          ? 'this domain is not in the Firebase authorised list'
          : err?.code === 'auth/billing-not-enabled'
            ? 'phone auth needs billing enabled on the Firebase project'
            : 'phone auth is not configured yet';

      return {
        success: true,
        message: `Preview mode — ${reason}. Enter any 6 digits to continue. Note: this local sign-in will NOT carry over to another device.`,
      };
    }
  };

  const signInWithPhone = async (
    phoneNumber: string,
    otpCode: string
  ): Promise<{ success: boolean; message: string }> => {
    if (!otpCode || otpCode.replace(/\D/g, '').length < 6) {
      return { success: false, message: 'Enter the 6-digit code we sent you.' };
    }

    // Real path: confirming the code creates a Firebase user, which is what
    // makes the account portable across devices.
    if (confirmationRef.current) {
      try {
        await confirmationRef.current.confirm(otpCode);
        confirmationRef.current = null;
        resetRecaptcha();
        handleSetAuthModalOpen(false);
        // onAuthStateChanged now loads or creates the Firestore profile.
        return { success: true, message: 'Phone number verified. Welcome back to Optima.' };
      } catch (err: any) {
        const message =
          err?.code === 'auth/invalid-verification-code'
            ? 'That code did not match. Check the digits and try again.'
            : err?.code === 'auth/code-expired'
              ? 'That code has expired. Request a new one.'
              : 'Could not verify that code. Please request a new one.';
        return { success: false, message };
      }
    }

    // Fallback path: no Firebase user is created, so this is device-local.
    if (phoneFallbackRef.current) {
      const draft = { ...readGuestDraft(), name: profile.name || 'Student' };
      writeGuestDraft(draft);
      setProfile((prev) => ({ ...prev, phoneNumber, isPhoneVerified: true }));
      handleSetAuthModalOpen(false);
      return {
        success: true,
        message: 'Verified locally for this preview. Sign in with Google for a profile that follows you across devices.',
      };
    }

    return { success: false, message: 'Request a code first.' };
  };

  const signOut = async () => {
    const previousUid = user?.uid;
    await fbSignOut(auth);
    setUser(null);

    // Drop this account's cached copy. Leaving it behind on a shared machine
    // means the next person sees the previous student's profile.
    try {
      if (previousUid) localStorage.removeItem(profileCacheKey(previousUid));
      localStorage.removeItem(GUEST_DRAFT_KEY);
    } catch {
      /* Best effort. */
    }

    setProfile(GUEST_PROFILE);
    setIsProfileDrawerOpen(false);
    setIsEditProfileOpen(false);
    confirmationRef.current = null;
    resetRecaptcha();
  };

  /* ---------------------------------------------------------------------- */
  /* Mutations                                                               */
  /* ---------------------------------------------------------------------- */

  const updateProfile = async (inputFields: Partial<UserProfile>) => {
    // Protected fields are never self-service, even though the profile
    // form only offers editable ones: identity (uid/email/phone), the
    // Optima ID, role, suspension, points/tier, authenticity verdict and
    // counters. Firestore rules enforce the same list server-side;
    // stripping here stops the client even attempting it.
    const updatedFields = { ...inputFields };
    const protectedKeys: (keyof UserProfile)[] = [
      'uid', 'email', 'phoneNumber', 'isPhoneVerified', 'role', 'optimaId',
      'accountStatus', 'reputationPoints', 'reputationTier',
      'authenticityStatus', 'authenticityVerificationDate',
      'authenticityAiConfidenceScore', 'studentIdDocumentUrl',
      'verifiedContributionsCount', 'solvedDoubtsCount', 'studyStreakDays',
      'createdAt',
    ];
    for (const key of protectedKeys) delete updatedFields[key];
    const previousProfile = profile;
    const newProfile: UserProfile = {
      ...profile,
      ...updatedFields,
      updatedAt: new Date().toISOString(),
    };
    setProfile(newProfile);

    if (user) {
      cacheProfile(user.uid, newProfile);
      try {
        await updateDoc(doc(db, 'users', user.uid), {
          ...updatedFields,
          updatedAt: newProfile.updatedAt,
        });
      } catch (err) {
        // Roll back so the screen never shows a save that did not happen.
        setProfile(previousProfile);
        cacheProfile(user.uid, previousProfile);
        throw new Error(
          'Your changes could not be saved. Check your connection and try again. ' +
          'If this continues, the updated Firestore rules may not be published yet.',
        );
      }
      // Name/university/avatar edits refresh the author snapshot on recent
      // posts and comments. Best effort: the profile itself already saved.
      if (
        updatedFields.name !== undefined
        || updatedFields.avatar !== undefined
        || updatedFields.university !== undefined
        || updatedFields.department !== undefined
        || updatedFields.major !== undefined
        || updatedFields.academicYear !== undefined
      ) {
        try {
          await propagateAuthorSnapshot(newProfile);
        } catch (err) {
          console.warn('Author snapshot refresh warning:', err);
        }
      }
      return;
    }

    // Guest: keep only the onboarding-ish fields, and keep them in the draft
    // bucket so they can be carried into a real account later. Reputation and
    // verification state are deliberately not persisted for guests.
    const draft = readGuestDraft();
    let touched = false;
    for (const field of GUEST_DRAFT_FIELDS) {
      if (updatedFields[field] !== undefined) {
        (draft as Record<string, unknown>)[field] = updatedFields[field];
        touched = true;
      }
    }
    if (touched) writeGuestDraft(draft);
  };

  const addReputationPoints = async (_points: number, _reason?: string) => {
    // Reputation points are a protected field: students cannot award
    // themselves points, and firestore.rules reject self-edits to them.
    // Points must be granted by an admin/backend process, so this is a
    // deliberate no-op until that exists rather than a fake local bump.
    return;
  };

  const submitAuthenticityVerification = async (
    matricNumber: string,
    docName: string,
    _docDataUrl?: string
  ): Promise<{ success: boolean; score: number }> => {
    if (!requireAuth('verify_authenticity')) return { success: false, score: 0 };

    // A student can record their matric number and document name, but the
    // authenticity verdict itself is an admin decision: authenticityStatus,
    // confidence score and points are protected fields in firestore.rules,
    // so nobody can mark themselves verified.
    await updateProfile({
      matricNumber,
      studentIdDocumentName: docName,
    });
    return { success: true, score: 0 };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isGuest,
        isAdmin,
        isSuperAdmin,
        profileSyncing,
        signInWithGoogle,
        signInWithPhone,
        requestPhoneOtp,
        signOut,
        updateProfile,
        addReputationPoints,
        submitAuthenticityVerification,
        isProfileDrawerOpen,
        setIsProfileDrawerOpen,
        isEditProfileOpen,
        setIsEditProfileOpen,
        isAuthModalOpen,
        setIsAuthModalOpen: handleSetAuthModalOpen,
        authPrompt,
        openAuthPrompt,
        requireAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
