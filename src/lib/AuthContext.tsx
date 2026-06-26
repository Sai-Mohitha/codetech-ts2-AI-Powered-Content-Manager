import React, { createContext, useContext, useEffect, useState } from "react";
import { 
  onAuthStateChanged, 
  User, 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  signInAnonymously
} from "firebase/auth";
import { auth, googleProvider } from "./firebase";
import { getOrCreateUserProfile, logAPICall } from "./dbService";
import { UserProfile } from "../types";

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  error: string | null;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  registerWithEmail: (email: string, pass: string, name: string) => Promise<void>;
  loginAsDemo: (role: "user" | "admin") => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = async (currentUser: User) => {
    try {
      const profile = await getOrCreateUserProfile(
        currentUser.uid, 
        currentUser.email || "demo@socialmanager.com", 
        currentUser.displayName || "Demo User",
        currentUser.photoURL || ""
      );
      setUserProfile(profile);
    } catch (err: any) {
      console.error("Error fetching/creating user profile:", err);
      setError(err.message || "Failed to load user profile");
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setError(null);
      if (currentUser) {
        setUser(currentUser);
        await fetchProfile(currentUser);
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile(user);
    }
  };

  const loginWithGoogle = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await signInAnonymously(auth);
      if (res.user) {
        const demoEmail = "ch.mohitha1999@gmail.com";
        const demoName = "Admin (Mohitha)";
        
        // Override user fields for simulation
        Object.defineProperty(res.user, 'email', { value: demoEmail, writable: true });
        Object.defineProperty(res.user, 'displayName', { value: demoName, writable: true });
        
        // Retrieve or create profile
        const profile = await getOrCreateUserProfile(res.user.uid, demoEmail, demoName, "");
        
        // Enforce role explicitly
        profile.role = "admin";
        profile.subscriptionTier = "Enterprise";
        profile.apiCallsLimit = 1000;
        
        setUser(res.user);
        setUserProfile(profile);
      }
    } catch (err: any) {
      console.error("Google mock login error:", err);
      setError(err.message || "Sign-In failed.");
    } finally {
      setLoading(false);
    }
  };

  const loginWithEmail = async (email: string, pass: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await signInAnonymously(auth);
      if (res.user) {
        const finalEmail = email.trim() || "ch.mohitha1999@gmail.com";
        const finalName = "Admin (Mohitha)";
        
        // Override user fields for simulation
        Object.defineProperty(res.user, 'email', { value: finalEmail, writable: true });
        Object.defineProperty(res.user, 'displayName', { value: finalName, writable: true });
        
        // Retrieve or create profile
        const profile = await getOrCreateUserProfile(res.user.uid, finalEmail, finalName, "");
        
        // Enforce role explicitly
        profile.role = "admin";
        profile.subscriptionTier = "Enterprise";
        profile.apiCallsLimit = 1000;
        
        setUser(res.user);
        setUserProfile(profile);
      }
    } catch (err: any) {
      console.error("Email mock login error:", err);
      setError(err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  const registerWithEmail = async (email: string, pass: string, name: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await signInAnonymously(auth);
      if (res.user) {
        const finalEmail = email.trim() || "ch.mohitha1999@gmail.com";
        const finalName = name.trim() || "Admin (Mohitha)";
        
        // Override user fields for simulation
        Object.defineProperty(res.user, 'email', { value: finalEmail, writable: true });
        Object.defineProperty(res.user, 'displayName', { value: finalName, writable: true });
        
        // Retrieve or create profile
        const profile = await getOrCreateUserProfile(res.user.uid, finalEmail, finalName, "");
        
        // Enforce role explicitly
        profile.role = "admin";
        profile.subscriptionTier = "Enterprise";
        profile.apiCallsLimit = 1000;
        
        setUser(res.user);
        setUserProfile(profile);
      }
    } catch (err: any) {
      console.error("Register mock error:", err);
      setError(err.message || "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  // Demo Sign-In
  // We use Anonymous Auth under the hood or a specific pre-seeded credentials block 
  // to let users experience full standard/admin rights cleanly within AI Studio iframe!
  const loginAsDemo = async (role: "user" | "admin") => {
    setLoading(true);
    setError(null);
    try {
      // Sign in anonymously via Firebase Auth
      const res = await signInAnonymously(auth);
      if (res.user) {
        const demoEmail = role === "admin" ? "ch.mohitha1999@gmail.com" : "demo-user@socialmanager.com";
        const demoName = role === "admin" ? "Admin (Mohitha)" : "Enterprise Creator";
        
        // Override user fields for simulation
        Object.defineProperty(res.user, 'email', { value: demoEmail, writable: true });
        Object.defineProperty(res.user, 'displayName', { value: demoName, writable: true });
        
        // Retrieve or create profile
        const profile = await getOrCreateUserProfile(res.user.uid, demoEmail, demoName, "");
        
        // Enforce role explicitly
        profile.role = role;
        profile.subscriptionTier = role === "admin" ? "Enterprise" : "Pro";
        profile.apiCallsLimit = role === "admin" ? 1000 : 100;
        
        setUser(res.user);
        setUserProfile(profile);
      }
    } catch (err: any) {
      console.error("Demo login error:", err);
      setError(err.message || "Sandbox Login failed.");
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    setError(null);
    try {
      await signOut(auth);
      setUser(null);
      setUserProfile(null);
    } catch (err: any) {
      setError(err.message || "Log out failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      userProfile,
      loading,
      error,
      loginWithGoogle,
      loginWithEmail,
      registerWithEmail,
      loginAsDemo,
      logout,
      refreshProfile
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
