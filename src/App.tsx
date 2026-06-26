import React, { useState, useEffect } from "react";
import { AuthProvider, useAuth } from "./lib/AuthContext";
import { subscribeToPosts, subscribeToAccounts } from "./lib/dbService";
import { Post, ConnectedAccount } from "./types";
import AuthPage from "./components/AuthPage";
import Sidebar from "./components/Sidebar";
import PostCreator from "./components/PostCreator";
import CalendarView from "./components/CalendarView";
import AnalyticsDashboard from "./components/AnalyticsDashboard";
import SocialAccounts from "./components/SocialAccounts";
import AdminOverview from "./components/AdminOverview";
import { Sparkles } from "lucide-react";

function MainAppContent() {
  const { user, userProfile, loading } = useAuth();
  const [activeTab, setActiveTab] = useState("compose");
  const [posts, setPosts] = useState<Post[]>([]);
  const [accounts, setAccounts] = useState<ConnectedAccount[]>([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Real-time synchronization of posts and connected accounts
  useEffect(() => {
    if (!user) return;

    // Subscribe to posts
    const unsubscribePosts = subscribeToPosts(user.uid, (syncedPosts) => {
      setPosts(syncedPosts);
    });

    // Subscribe to accounts
    const unsubscribeAccounts = subscribeToAccounts(user.uid, (syncedAccounts) => {
      setAccounts(syncedAccounts);
    });

    return () => {
      unsubscribePosts();
      unsubscribeAccounts();
    };
  }, [user, refreshTrigger]);

  const triggerRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  // Loading Screen
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0A0F] flex flex-col items-center justify-center p-4">
        <div className="relative flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-500 via-pink-500 to-orange-400 flex items-center justify-center animate-spin select-none font-display font-extrabold text-white text-xl">
            SM
          </div>
          <div className="flex items-center gap-1.5 mt-2 animate-pulse">
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span className="text-xs font-mono font-bold text-gray-400 uppercase tracking-widest">Waking cloud node...</span>
          </div>
        </div>
      </div>
    );
  }

  // Not signed in
  if (!user || !userProfile) {
    return <AuthPage />;
  }

  // Render correct panel
  const renderPanel = () => {
    switch (activeTab) {
      case "compose":
        return <PostCreator posts={posts} connectedAccounts={accounts} onSuccess={() => setActiveTab("calendar")} />;
      case "calendar":
        return <CalendarView posts={posts} onRefresh={triggerRefresh} />;
      case "analytics":
        return <AnalyticsDashboard posts={posts} connectedAccounts={accounts} onRefresh={triggerRefresh} />;
      case "accounts":
        return <SocialAccounts connectedAccounts={accounts} onRefresh={triggerRefresh} />;
      case "admin":
        if (userProfile.role === "admin") {
          return <AdminOverview />;
        }
        return <PostCreator posts={posts} connectedAccounts={accounts} onSuccess={() => setActiveTab("calendar")} />;
      default:
        return <PostCreator posts={posts} connectedAccounts={accounts} onSuccess={() => setActiveTab("calendar")} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-slate-100 flex flex-col lg:flex-row relative overflow-hidden">
      
      {/* Glow Backdrops */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-[140px] pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-pink-500/5 rounded-full blur-[140px] pointer-events-none"></div>

      {/* Navigation Sidebar */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Scrollable Active View Canvas */}
      <main className="flex-1 p-6 md:p-8 lg:p-10 overflow-y-auto max-h-screen z-10">
        <div className="w-full max-w-7xl mx-auto">
          {renderPanel()}
        </div>
      </main>

    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
}
