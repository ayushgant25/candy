import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase, USING_MOCK_DATA } from '../lib/supabase';
import { useToast } from './ToastContext';

export interface UserSession {
  id: string;
  email: string;
  role: 'student' | 'admin';
}

export interface StudentProfile {
  id: string;
  full_name: string;
  email: string;
  phone_number: string;
  college_name: string;
  course: string;
  skills: string;
  favorite_technology: string;
  short_bio: string;
  created_at: string;
}

interface AuthContextType {
  user: UserSession | null;
  loading: boolean;
  isRegistered: boolean;
  studentProfile: StudentProfile | null;
  signUp: (email: string, password: string) => Promise<void>;
  signIn: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  signOut: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  refreshProfile: () => Promise<void>;
  setStudentProfileState: (profile: StudentProfile | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// LocalStorage Keys for Mock Mode
const MOCK_USERS_KEY = 'alpha_mock_users';
const MOCK_PROFILES_KEY = 'alpha_mock_profiles';
const MOCK_SESSION_KEY = 'alpha_mock_session';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserSession | null>(null);
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  // Initialize Mock Data if needed
  const getMockUsers = (): Array<{ id: string; email: string; role: 'student' | 'admin'; pass: string }> => {
    const raw = localStorage.getItem(MOCK_USERS_KEY);
    if (raw) return JSON.parse(raw);
    const initial = [
      { id: 'admin-id-1234', email: 'admin@alpha.com', role: 'admin' as const, pass: 'admin123' },
      { id: 'student-id-5678', email: 'student@alpha.com', role: 'student' as const, pass: 'student123' }
    ];
    localStorage.setItem(MOCK_USERS_KEY, JSON.stringify(initial));
    return initial;
  };

  const getMockProfiles = (): StudentProfile[] => {
    const raw = localStorage.getItem(MOCK_PROFILES_KEY);
    if (raw) return JSON.parse(raw);
    const initial: StudentProfile[] = [
      {
        id: 'student-id-5678',
        full_name: 'Alex Rivera',
        email: 'student@alpha.com',
        phone_number: '+1 (555) 234-5678',
        college_name: 'Tech Institute of Science',
        course: 'Computer Science',
        skills: 'React, TypeScript, Node.js',
        favorite_technology: 'React',
        short_bio: 'Passionate developer building cybernetic UI systems.',
        created_at: new Date(Date.now() - 1000 * 60 * 120).toISOString() // 2 hours ago
      }
    ];
    localStorage.setItem(MOCK_PROFILES_KEY, JSON.stringify(initial));
    return initial;
  };

  const fetchProfile = async (userId: string, isMock: boolean): Promise<StudentProfile | null> => {
    if (isMock) {
      const profiles = getMockProfiles();
      return profiles.find((p) => p.id === userId) || null;
    } else {
      if (!supabase) return null;
      const { data, error } = await supabase
        .from('student_profiles')
        .select('*')
        .eq('id', userId)
        .single();
      if (error) return null;
      return data;
    }
  };

  const fetchUserRole = async (userId: string, isMock: boolean, _email: string): Promise<'student' | 'admin'> => {
    if (isMock) {
      const users = getMockUsers();
      const u = users.find((x) => x.id === userId);
      return u ? u.role : 'student';
    } else {
      if (!supabase) return 'student';
      const { data, error } = await supabase
        .from('users_roles')
        .select('role')
        .eq('id', userId)
        .single();
      if (error || !data) return 'student';
      return data.role as 'student' | 'admin';
    }
  };

  // Sync auth state
  useEffect(() => {
    const initializeAuth = async () => {
      setLoading(true);
      if (USING_MOCK_DATA) {
        // Recovery mock session
        const storedSession = localStorage.getItem(MOCK_SESSION_KEY);
        if (storedSession) {
          const s = JSON.parse(storedSession) as UserSession;
          setUser(s);
          const prof = await fetchProfile(s.id, true);
          setStudentProfile(prof);
        }
        setLoading(false);
      } else {
        if (!supabase) return;
        // 1. Check current session
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const role = await fetchUserRole(session.user.id, false, session.user.email || '');
          const sUser: UserSession = {
            id: session.user.id,
            email: session.user.email || '',
            role,
          };
          setUser(sUser);
          const prof = await fetchProfile(sUser.id, false);
          setStudentProfile(prof);
        }

        // 2. Listen for auth changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (_event, session) => {
          if (session?.user) {
            const role = await fetchUserRole(session.user.id, false, session.user.email || '');
            const sUser: UserSession = {
              id: session.user.id,
              email: session.user.email || '',
              role,
            };
            setUser(sUser);
            const prof = await fetchProfile(sUser.id, false);
            setStudentProfile(prof);
          } else {
            setUser(null);
            setStudentProfile(null);
          }
          setLoading(false);
        });

        return () => {
          subscription.unsubscribe();
        };
      }
    };

    initializeAuth();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refreshProfile = async () => {
    if (!user) return;
    const prof = await fetchProfile(user.id, USING_MOCK_DATA);
    setStudentProfile(prof);
  };

  const signUp = async (email: string, password: string) => {
    setLoading(true);
    try {
      if (USING_MOCK_DATA) {
        const users = getMockUsers();
        if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
          throw new Error('User already exists with this email address.');
        }
        const newUser = {
          id: 'mock-user-' + Math.random().toString(36).substring(2, 9),
          email: email.toLowerCase(),
          role: 'student' as const,
          pass: password,
        };
        localStorage.setItem(MOCK_USERS_KEY, JSON.stringify([...users, newUser]));
        toast.success('Registration successful! You can now log in.');
      } else {
        if (!supabase) return;
        const { error } = await supabase.auth.signUp({
          email,
          password,
        });
        if (error) throw error;
        toast.success('Signup verification email has been sent!');
      }
    } catch (err: any) {
      toast.error(err.message || 'An error occurred during signup.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string, rememberMe = false) => {
    setLoading(true);
    try {
      if (USING_MOCK_DATA) {
        const users = getMockUsers();
        const found = users.find(
          (u) => u.email.toLowerCase() === email.toLowerCase() && u.pass === password
        );
        if (!found) {
          throw new Error('Invalid email or password.');
        }
        const sessionUser: UserSession = {
          id: found.id,
          email: found.email,
          role: found.role,
        };
        setUser(sessionUser);
        if (rememberMe) {
          localStorage.setItem(MOCK_SESSION_KEY, JSON.stringify(sessionUser));
        }
        const prof = await fetchProfile(found.id, true);
        setStudentProfile(prof);
        toast.success(`Welcome back, ${email}!`);
      } else {
        if (!supabase) return;
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        if (data.user) {
          const role = await fetchUserRole(data.user.id, false, data.user.email || '');
          const sessionUser: UserSession = {
            id: data.user.id,
            email: data.user.email || '',
            role,
          };
          setUser(sessionUser);
          const prof = await fetchProfile(data.user.id, false);
          setStudentProfile(prof);
          toast.success(`Logged in as ${data.user.email}`);
        }
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to authenticate.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    setLoading(true);
    try {
      if (USING_MOCK_DATA) {
        localStorage.removeItem(MOCK_SESSION_KEY);
        setUser(null);
        setStudentProfile(null);
        toast.success('Logged out successfully.');
      } else {
        if (!supabase) return;
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
        setUser(null);
        setStudentProfile(null);
        toast.success('Logged out successfully.');
      }
    } catch (err: any) {
      toast.error(err.message || 'Error logging out.');
    } finally {
      setLoading(false);
    }
  };

  const forgotPassword = async (email: string) => {
    setLoading(true);
    try {
      if (USING_MOCK_DATA) {
        const users = getMockUsers();
        const found = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
        if (!found) {
          throw new Error('No user found with that email address.');
        }
        toast.success(`Password reset instructions sent to ${email} (Mock Mode: Password is "${found.pass}")`, 7000);
      } else {
        if (!supabase) return;
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/login`,
        });
        if (error) throw error;
        toast.success('Reset email sent successfully.');
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to initiate password reset.');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const setStudentProfileState = (profile: StudentProfile | null) => {
    setStudentProfile(profile);
  };

  const isRegistered = !!studentProfile;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isRegistered,
        studentProfile,
        signUp,
        signIn,
        signOut,
        forgotPassword,
        refreshProfile,
        setStudentProfileState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
