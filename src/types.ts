export type Platform = "X" | "LinkedIn" | "Instagram";

export interface ConnectedAccount {
  id: string;
  userId: string;
  platform: Platform;
  username: string;
  handle: string;
  avatarUrl: string;
  followers: number;
  status: "Connected" | "Disconnected";
  createdAt: number;
}

export interface PostEngagement {
  likes: number;
  shares: number;
  clicks: number;
}

export interface Post {
  id: string;
  userId: string;
  caption: string;
  platforms: Platform[];
  mediaUrl?: string;
  scheduledTime: string; // ISO string
  status: "Draft" | "Scheduled" | "Published";
  engagement: PostEngagement;
  createdAt: number;
  aiAssisted?: boolean;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  subscriptionTier: "Free" | "Pro" | "Enterprise";
  apiCallsLimit: number;
  apiCallsUsed: number;
  createdAt: number;
  role: "user" | "admin";
}

export interface PlatformStat {
  platform: Platform;
  followers: number;
  growth: number;
  engagementRate: number;
}

export interface APILog {
  id: string;
  userId: string;
  userEmail: string;
  endpoint: string;
  timestamp: number;
}
