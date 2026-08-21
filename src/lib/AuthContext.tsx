import React, { createContext, useContext, useEffect, useState } from 'react';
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
  FirebaseUser 
} from './firebase';
import { UserProfile } from '../types';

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

interface AuthContextType {
  user: FirebaseUser | null;
  profile: UserProfile;
  loading: boolean;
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
}

const DEFAULT_PROFILE: UserProfile = {
  uid: 'guest-student-ng',
  email: null,
  phoneNumber: '+2348012345678',
  isPhoneVerified: true,
  name: 'Student',
  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
  university: 'University of Lagos (UNILAG)',
  collegeOrFaculty: 'Faculty of Science',
  department: 'Computer Science',
  major: 'Computer Science & Software Engineering',
  academicYear: 'Year 3 (300 Level)',
  bio: 'Leveraging MIT and Harvard open courseware alongside Nigerian university curricula to master core academic concepts.',
  reputationPoints: 450,
  reputationTier: 'Silver Scholar',
  authenticityStatus: 'verified',
  matricNumber: 'UNILAG/SCI/CSC/22/0481',
  studentIdDocumentName: 'UNILAG_Faculty_Matric_Slip.pdf',
  authenticityVerificationDate: 'Aug 2026',
  authenticityAiConfidenceScore: 98,
  verifiedContributionsCount: 6,
  solvedDoubtsCount: 18,
  studyStreakDays: 7,
  primarySkills: ['Data Structures & Algorithms', 'Real Analysis', 'Operating Systems', 'Python'],
  interestedTopics: ['Algorithms', 'Systems Architecture', 'Linear Algebra', 'Machine Learning'],
  createdAt: new Date().toISOString()
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('optima_student_profile');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { /* ignore */ }
    }
    return DEFAULT_PROFILE;
  });
  const [loading, setLoading] = useState(true);
  const [isProfileDrawerOpen, setIsProfileDrawerOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Check redirect result
  useEffect(() => {
    getRedirectResult(auth).catch((err) => {
      console.warn('Auth redirect catch:', err);
    });
  }, []);

  // Listen to Auth State and Firestore Profile Document
  useEffect(() => {
    let unsubscribeDoc: (() => void) | null = null;

    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const userRef = doc(db, 'users', currentUser.uid);
        
        try {
          const snap = await getDoc(userRef);
          if (!snap.exists()) {
            const initialDoc: UserProfile = {
              uid: currentUser.uid,
              email: currentUser.email,
              name: currentUser.displayName || 'Student',
              avatar: currentUser.photoURL || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
              university: profile.university || 'University of Lagos (UNILAG)',
              collegeOrFaculty: profile.collegeOrFaculty || 'Faculty of Science',
              department: profile.department || 'Computer Science',
              major: profile.major || 'Computer Science',
              academicYear: profile.academicYear || '300 Level',
              bio: profile.bio || 'Active scholar on Optima academic network.',
              reputationPoints: Math.max(profile.reputationPoints, 350),
              reputationTier: 'Silver Scholar',
              authenticityStatus: profile.authenticityStatus || 'unverified',
              matricNumber: profile.matricNumber || '',
              verifiedContributionsCount: profile.verifiedContributionsCount || 2,
              solvedDoubtsCount: profile.solvedDoubtsCount || 0,
              studyStreakDays: profile.studyStreakDays || 3,
              primarySkills: profile.primarySkills || ['Computer Science', 'Mathematics'],
              interestedTopics: profile.interestedTopics || ['Algorithms', 'Machine Learning'],
              createdAt: new Date().toISOString()
            };
            await setDoc(userRef, initialDoc);
            setProfile(initialDoc);
            localStorage.setItem('optima_student_profile', JSON.stringify(initialDoc));
          }
        } catch (err) {
          console.warn('Could not read user doc from Firestore, using local fallback:', err);
        }

        unsubscribeDoc = onSnapshot(userRef, (snapshot) => {
          if (snapshot.exists()) {
            const data = snapshot.data() as UserProfile;
            setProfile(data);
            localStorage.setItem('optima_student_profile', JSON.stringify(data));
          }
        }, (err) => {
          console.warn('Profile snapshot error:', err);
        });

      } else {
        if (unsubscribeDoc) {
          unsubscribeDoc();
          unsubscribeDoc = null;
        }
      }
      setLoading(false);
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeDoc) unsubscribeDoc();
    };
  }, []);

  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      setIsAuthModalOpen(false);
    } catch (err: any) {
      console.warn('Popup sign in failed, trying redirect or fallback:', err);
      if (err.code === 'auth/popup-blocked' || err.code === 'auth/cancelled-popup-request') {
        await signInWithRedirect(auth, googleProvider);
      } else {
        throw err;
      }
    }
  };

  const requestPhoneOtp = async (phoneNumber: string): Promise<{ success: boolean; message: string }> => {
    // Clean formatted Nigerian/international phone number
    if (!phoneNumber || phoneNumber.length < 9) {
      return { success: false, message: 'Please enter a valid mobile number (e.g. +234 801 234 5678).' };
    }
    // Simulation for instant high-speed verification testing in preview sandbox
    return { success: true, message: `OTP code sent to ${phoneNumber}. (Use demo code: 123456 or any 6 digits)` };
  };

  const signInWithPhone = async (phoneNumber: string, otpCode: string): Promise<{ success: boolean; message: string }> => {
    if (!otpCode || otpCode.length < 4) {
      return { success: false, message: 'Invalid 6-digit OTP code entered.' };
    }
    // Update active profile with phone authentication
    const updated: Partial<UserProfile> = {
      phoneNumber,
      isPhoneVerified: true,
      reputationPoints: (profile.reputationPoints || 450) + 50, // Phone verification reward
    };
    await updateProfile(updated);
    setIsAuthModalOpen(false);
    return { success: true, message: 'Phone number verified successfully! +50 Reputation Points awarded.' };
  };

  const signOut = async () => {
    await fbSignOut(auth);
    setUser(null);
  };

  const updateProfile = async (updatedFields: Partial<UserProfile>) => {
    const tierInfo = getReputationTier(updatedFields.reputationPoints ?? profile.reputationPoints);
    const newProfile = { 
      ...profile, 
      ...updatedFields, 
      reputationTier: tierInfo.tier,
      updatedAt: new Date().toISOString() 
    };
    setProfile(newProfile);
    localStorage.setItem('optima_student_profile', JSON.stringify(newProfile));

    if (user) {
      try {
        const userRef = doc(db, 'users', user.uid);
        await updateDoc(userRef, updatedFields);
      } catch (err) {
        console.warn('Firestore update profile warning:', err);
      }
    }
  };

  const addReputationPoints = async (points: number, reason?: string) => {
    const newTotal = (profile.reputationPoints || 0) + points;
    await updateProfile({ reputationPoints: newTotal });
  };

  const submitAuthenticityVerification = async (matricNumber: string, docName: string, docDataUrl?: string): Promise<{ success: boolean; score: number }> => {
    // Simulated Llama Vision OCR and Institutional Matric Seal matching
    const aiConfidenceScore = 96 + Math.floor(Math.random() * 4); // 96-99%
    const updated: Partial<UserProfile> = {
      matricNumber,
      studentIdDocumentName: docName,
      studentIdDocumentUrl: docDataUrl,
      authenticityStatus: 'verified',
      authenticityVerificationDate: new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      authenticityAiConfidenceScore: aiConfidenceScore,
      reputationPoints: (profile.reputationPoints || 450) + 150, // Verified Student bonus
    };
    await updateProfile(updated);
    return { success: true, score: aiConfidenceScore };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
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
        setIsAuthModalOpen,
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
