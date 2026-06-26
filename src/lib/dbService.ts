import { 
  collection, 
  doc, 
  getDoc, 
  setDoc, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot,
  increment
} from "firebase/firestore";
import { db, auth } from "./firebase";
import { UserProfile, Post, ConnectedAccount, APILog, Platform } from "../types";

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Setup collections
const USERS_COL = "users";
const POSTS_COL = "posts";
const ACCOUNTS_COL = "connectedAccounts";
const LOGS_COL = "apiLogs";

// Initialize/fetch User Profile
export async function getOrCreateUserProfile(uid: string, email: string, displayName: string, photoURL?: string): Promise<UserProfile> {
  const userRef = doc(db, USERS_COL, uid);
  try {
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      return userSnap.data() as UserProfile;
    }

    // Determine user role based on email (the target user is an admin)
    const role = email.toLowerCase() === "ch.mohitha1999@gmail.com" ? "admin" : "user";
    
    const newUser: UserProfile = {
      uid,
      email,
      displayName: displayName || email.split("@")[0],
      photoURL: photoURL || "",
      subscriptionTier: role === "admin" ? "Enterprise" : "Pro",
      apiCallsLimit: role === "admin" ? 1000 : 100,
      apiCallsUsed: 0,
      createdAt: Date.now(),
      role
    };

    await setDoc(userRef, newUser);
    
    // Seed initial accounts & posts for this new user to make it feel vibrant instantly!
    await seedInitialDataForUser(uid, email);

    return newUser;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${USERS_COL}/${uid}`);
  }
}

// Update subscription tier
export async function updateUserSubscription(uid: string, tier: "Free" | "Pro" | "Enterprise"): Promise<void> {
  const userRef = doc(db, USERS_COL, uid);
  let apiCallsLimit = 20;
  if (tier === "Pro") apiCallsLimit = 100;
  if (tier === "Enterprise") apiCallsLimit = 1000;

  await updateDoc(userRef, { 
    subscriptionTier: tier,
    apiCallsLimit
  });
}

// Get all users (Admin only)
export async function getAllUsers(): Promise<UserProfile[]> {
  try {
    const q = query(collection(db, USERS_COL), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map(doc => doc.data() as UserProfile);
  } catch (err) {
    console.error("Error getting all users:", err);
    return [];
  }
}

// Log API usage and increment user's api usage
export async function logAPICall(uid: string, email: string, endpoint: string): Promise<void> {
  try {
    const logId = `log_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    const logRef = doc(db, LOGS_COL, logId);
    
    const newLog: APILog = {
      id: logId,
      userId: uid,
      userEmail: email,
      endpoint,
      timestamp: Date.now()
    };
    
    await setDoc(logRef, newLog);
    
    // Increment api usage count on user object
    const userRef = doc(db, USERS_COL, uid);
    await updateDoc(userRef, {
      apiCallsUsed: increment(1)
    });
  } catch (err) {
    console.error("Error logging API call:", err);
  }
}

// Get all API logs (Admin only)
export async function getAllAPILogs(): Promise<APILog[]> {
  try {
    const q = query(collection(db, LOGS_COL), orderBy("timestamp", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map(doc => doc.data() as APILog);
  } catch (err) {
    console.error("Error getting all API logs:", err);
    return [];
  }
}

// Subscribe to User Posts in real-time
export function subscribeToPosts(uid: string, callback: (posts: Post[]) => void) {
  const q = query(
    collection(db, POSTS_COL),
    where("userId", "==", uid)
  );
  
  return onSnapshot(q, (snapshot) => {
    const posts: Post[] = [];
    snapshot.forEach((doc) => {
      posts.push({ id: doc.id, ...doc.data() } as Post);
    });
    // Sort client side by scheduled time
    posts.sort((a, b) => b.createdAt - a.createdAt);
    callback(posts);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, POSTS_COL);
  });
}

// Create or update a Post
export async function savePost(post: Omit<Post, "id" | "engagement"> & { id?: string }): Promise<string> {
  const postId = post.id || `post_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
  const postRef = doc(db, POSTS_COL, postId);
  
  const originalPostSnap = await getDoc(postRef);
  const engagement = originalPostSnap.exists() 
    ? (originalPostSnap.data() as Post).engagement 
    : { likes: 0, shares: 0, clicks: 0 };

  const finalPost: Post = {
    ...post,
    id: postId,
    engagement,
  };

  await setDoc(postRef, finalPost);
  return postId;
}

// Delete Post
export async function deletePost(postId: string): Promise<void> {
  await deleteDoc(doc(db, POSTS_COL, postId));
}

// Simulate Engagement Boost (adds randomized likes/shares/clicks)
export async function boostPostEngagement(postId: string): Promise<void> {
  const postRef = doc(db, POSTS_COL, postId);
  const postSnap = await getDoc(postRef);
  if (postSnap.exists()) {
    const data = postSnap.data() as Post;
    const likesAdd = Math.floor(Math.random() * 45) + 5;
    const sharesAdd = Math.floor(Math.random() * 15) + 1;
    const clicksAdd = Math.floor(Math.random() * 60) + 10;
    
    await updateDoc(postRef, {
      "engagement.likes": (data.engagement.likes || 0) + likesAdd,
      "engagement.shares": (data.engagement.shares || 0) + sharesAdd,
      "engagement.clicks": (data.engagement.clicks || 0) + clicksAdd,
      // If was scheduled, mark as published since engagement occurred
      status: "Published"
    });
  }
}

// Subscribe to connected accounts in real-time
export function subscribeToAccounts(uid: string, callback: (accounts: ConnectedAccount[]) => void) {
  const q = query(collection(db, ACCOUNTS_COL), where("userId", "==", uid));
  return onSnapshot(q, (snapshot) => {
    const accounts: ConnectedAccount[] = [];
    snapshot.forEach((doc) => {
      accounts.push(doc.data() as ConnectedAccount);
    });
    callback(accounts);
  }, (error) => {
    handleFirestoreError(error, OperationType.LIST, ACCOUNTS_COL);
  });
}

// Update connected account status (e.g. toggle connection status)
export async function toggleAccountConnection(accountId: string, status: "Connected" | "Disconnected"): Promise<void> {
  const accountRef = doc(db, ACCOUNTS_COL, accountId);
  await updateDoc(accountRef, { status });
}

// Helper: Seed Initial Sample Data for standard onboarding feel
async function seedInitialDataForUser(uid: string, email: string) {
  try {
    // 1. Seed Accounts
    const platformData: { platform: Platform; username: string; handle: string; followers: number }[] = [
      { platform: "X", username: "Creative Mind", handle: "@creative_mind", followers: 1240 },
      { platform: "LinkedIn", username: "Creative Mind Co.", handle: "creative-mind-agency", followers: 4890 },
      { platform: "Instagram", username: "Creative Design", handle: "@creative_mind_design", followers: 3120 }
    ];

    for (const data of platformData) {
      const accountId = `acc_${data.platform.toLowerCase()}_${uid}`;
      const accountRef = doc(db, ACCOUNTS_COL, accountId);
      const newAcc: ConnectedAccount = {
        id: accountId,
        userId: uid,
        platform: data.platform,
        username: data.username,
        handle: data.handle,
        avatarUrl: `https://api.dicebear.com/7.x/bottts/svg?seed=${data.platform}_${uid}`,
        followers: data.followers,
        status: "Connected",
        createdAt: Date.now()
      };
      await setDoc(accountRef, newAcc);
    }

    // 2. Seed Posts
    const now = Date.now();
    const oneDayInMs = 24 * 60 * 60 * 1000;
    
    const initialPosts: Omit<Post, "id">[] = [
      {
        userId: uid,
        caption: "🚀 Excited to announce our newest design workspace launching next Monday! Built from the ground up to empower digital marketers and copywriters. Fully responsive, lightning-fast, and powered by Gemini. What features are you most excited about? 👇",
        platforms: ["X", "LinkedIn", "Instagram"],
        mediaUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=600&auto=format&fit=crop&q=60",
        scheduledTime: new Date(now - 2 * oneDayInMs).toISOString(),
        status: "Published",
        engagement: { likes: 142, shares: 38, clicks: 212 },
        createdAt: now - 3 * oneDayInMs,
        aiAssisted: true
      },
      {
        userId: uid,
        caption: "📈 Scaling a startup is 90% execution, 10% strategy. Here are the top 3 frameworks our team uses to design robust marketing calendars:\n\n1. Retrograde Planning\n2. Weekly Consistency Pillars\n3. Dynamic Feedback Loops\n\nSave this for later! #startup #growthmindset",
        platforms: ["X", "LinkedIn"],
        scheduledTime: new Date(now - 4 * 60 * 60 * 1000).toISOString(), // 4 hours ago
        status: "Published",
        engagement: { likes: 89, shares: 12, clicks: 45 },
        createdAt: now - 1 * oneDayInMs,
        aiAssisted: false
      },
      {
        userId: uid,
        caption: "🎨 Visual harmony isn't just about color palettes; it is about whitespace. Give your UI room to breathe, and watch your user engagement soar. Here is a preview of our upcoming layout interface.",
        platforms: ["Instagram"],
        mediaUrl: "https://images.unsplash.com/photo-1541462608141-2758574e8416?w=600&auto=format&fit=crop&q=60",
        scheduledTime: new Date(now + 1.2 * oneDayInMs).toISOString(), // tomorrow
        status: "Scheduled",
        engagement: { likes: 0, shares: 0, clicks: 0 },
        createdAt: now,
        aiAssisted: true
      },
      {
        userId: uid,
        caption: "💡 Quick Social Tip: The best time to publish is when your unique audience is online. Check your personalized metrics panel to boost your content reach effortlessly! 📊",
        platforms: ["X", "LinkedIn", "Instagram"],
        scheduledTime: new Date(now + 3 * oneDayInMs).toISOString(), // 3 days later
        status: "Scheduled",
        engagement: { likes: 0, shares: 0, clicks: 0 },
        createdAt: now,
        aiAssisted: true
      }
    ];

    for (let i = 0; i < initialPosts.length; i++) {
      const postId = `seed_post_${i}_${uid}`;
      await setDoc(doc(db, POSTS_COL, postId), {
        id: postId,
        ...initialPosts[i]
      });
    }

    // 3. Seed some log entries to populate Admin overview graphs
    const logEndPoints = ["/api/gemini/generate", "/api/gemini/hashtags"];
    for (let i = 0; i < 15; i++) {
      const logId = `seed_log_${i}_${uid}`;
      const logRef = doc(db, LOGS_COL, logId);
      const logDate = now - Math.random() * 5 * oneDayInMs;
      const apiLog: APILog = {
        id: logId,
        userId: uid,
        userEmail: email,
        endpoint: logEndPoints[Math.floor(Math.random() * logEndPoints.length)],
        timestamp: logDate
      };
      await setDoc(logRef, apiLog);
    }
  } catch (err) {
    console.error("Error seeding initial data for user:", err);
  }
}
