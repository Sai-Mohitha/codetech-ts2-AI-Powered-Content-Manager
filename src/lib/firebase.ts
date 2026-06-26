import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from "firebase/auth";
import { initializeFirestore, getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyB4qQusGLsvsM0MYxPuG7BYYCg5HTa852U",
  authDomain: "lucky-reach-2d2jw.firebaseapp.com",
  projectId: "lucky-reach-2d2jw",
  storageBucket: "lucky-reach-2d2jw.firebasestorage.app",
  messagingSenderId: "748358651953",
  appId: "1:748358651953:web:d4df63236ad11b7e274510"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

// Use custom databaseId from config
export const db = getFirestore(app, "ai-studio-8b82114b-7aba-4edc-87c9-83949fe92fa0");

export const googleProvider = new GoogleAuthProvider();

export { signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut };
