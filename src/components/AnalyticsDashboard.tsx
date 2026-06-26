import React from "react";
import { Post, ConnectedAccount, Platform } from "../types";
import { boostPostEngagement } from "../lib/dbService";
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend 
} from "recharts";
import { 
  Heart, 
  MessageSquare, 
  Repeat, 
  Zap as ZapIcon,
  MousePointer,
  RefreshCw as RefreshIcon,
  Users,
  BarChart3,
  ThumbsUp,
  Share2,
  TrendingUp,
  TrendingDown,
  Flame,
  Sparkles,
  ArrowUpRight,
  Zap,
  RefreshCw
} from "lucide-react";

interface AnalyticsDashboardProps {
  posts: Post[];
  connectedAccounts: ConnectedAccount[];
  onRefresh: () => void;
}

export default function AnalyticsDashboard({ posts, connectedAccounts, onRefresh }: AnalyticsDashboardProps) {
  
  // Filter published posts
  const publishedPosts = posts.filter(p => p.status === "Published");

  // Aggregate stats
  const totalLikes = publishedPosts.reduce((acc, p) => acc + (p.engagement?.likes || 0), 0);
  const totalClicks = publishedPosts.reduce((acc, p) => acc + (p.engagement?.clicks || 0), 0);
  const totalShares = publishedPosts.reduce((acc, p) => acc + (p.engagement?.shares || 0), 0);
  
  // Calculate aggregate followers
  const totalFollowers = connectedAccounts
    .filter(acc => acc.status === "Connected")
    .reduce((acc, current) => acc + current.followers, 0);

  const engagementRate = totalFollowers > 0 
    ? (((totalLikes + totalClicks + totalShares) / totalFollowers) * 100).toFixed(1) 
    : "0.0";

  // Compile data for Recharts Timeline
  // Sort published posts in ascending order of scheduledTime to display on time series
  const chartData = [...publishedPosts]
    .sort((a, b) => new Date(a.scheduledTime).getTime() - new Date(b.scheduledTime).getTime())
    .map((p, idx) => {
      const date = new Date(p.scheduledTime);
      const label = date.toLocaleDateString([], { month: "short", day: "numeric" });
      return {
        name: label,
        Likes: p.engagement?.likes || 0,
        Clicks: p.engagement?.clicks || 0,
        Shares: p.engagement?.shares || 0,
        Total: (p.engagement?.likes || 0) + (p.engagement?.clicks || 0) + (p.engagement?.shares || 0)
      };
    });

  // Fallback if no published posts yet
  const displayChartData = chartData.length > 0 ? chartData : [
    { name: "Week 1", Likes: 20, Clicks: 30, Shares: 5, Total: 55 },
    { name: "Week 2", Likes: 45, Clicks: 60, Shares: 15, Total: 120 },
    { name: "Week 3", Likes: 89, Clicks: 110, Shares: 24, Total: 223 },
    { name: "Week 4", Likes: 142, Clicks: 212, Shares: 38, Total: 392 }
  ];

  const handleQuickBoost = async (postId: string) => {
    try {
      await boostPostEngagement(postId);
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  // Channel metrics
  const getChannelMetrics = (platform: Platform) => {
    const found = connectedAccounts.find(acc => acc.platform === platform);
    if (!found || found.status === "Disconnected") {
      return { followers: 0, growth: 0, rate: 0, connected: false };
    }
    
    // Simulate some standard high fidelity rates
    let growth = 12.4;
    let rate = 4.8;
    if (platform === "LinkedIn") { growth = 21.8; rate = 6.2; }
    if (platform === "Instagram") { growth = 8.5; rate = 3.9; }

    return { 
      followers: found.followers, 
      growth, 
      rate, 
      connected: true,
      handle: found.handle
    };
  };

  return (
    <div className="space-y-6 select-none animate-fadeIn">
      
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-light leading-none text-white font-display">
            Performance <span className="font-black italic text-gradient">Insights</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1.5">Real-time statistics aggregating clicks, likes, and reach velocity across connected profiles.</p>
        </div>
      </div>

      {/* STAT CARDS ROW */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Total Reach */}
        <div className="bg-[#12121A] border border-white/5 rounded-3xl p-5 flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <span className="text-[10px] font-bold font-mono text-gray-400 uppercase tracking-wider block">Audience Reach</span>
            <span className="text-2xl font-extrabold text-white font-mono block">
              {totalFollowers.toLocaleString()}
            </span>
            <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-0.5">
              +14.2% <span className="text-gray-500 font-medium">this month</span>
            </span>
          </div>
          <div className="p-3 rounded-xl bg-purple-600/10 text-purple-400 border border-purple-500/15">
            <Users className="w-5 h-5" />
          </div>
        </div>

        {/* Card 2: Clicks */}
        <div className="bg-[#12121A] border border-white/5 rounded-3xl p-5 flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <span className="text-[10px] font-bold font-mono text-gray-400 uppercase tracking-wider block">Total Clicks</span>
            <span className="text-2xl font-extrabold text-white font-mono block">
              {totalClicks.toLocaleString()}
            </span>
            <span className="text-[10px] text-purple-400 font-bold flex items-center gap-0.5">
              +18.9% <span className="text-gray-500 font-medium">vs last week</span>
            </span>
          </div>
          <div className="p-3 rounded-xl bg-indigo-600/10 text-indigo-400 border border-indigo-500/15">
            <MousePointer className="w-5 h-5" />
          </div>
        </div>

        {/* Card 3: Likes */}
        <div className="bg-[#12121A] border border-white/5 rounded-3xl p-5 flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <span className="text-[10px] font-bold font-mono text-gray-400 uppercase tracking-wider block">Appreciations</span>
            <span className="text-2xl font-extrabold text-white font-mono block">
              {totalLikes.toLocaleString()}
            </span>
            <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-0.5">
              +9.4% <span className="text-gray-500 font-medium">growth</span>
            </span>
          </div>
          <div className="p-3 rounded-xl bg-pink-600/10 text-pink-400 border border-pink-500/15">
            <Heart className="w-5 h-5" />
          </div>
        </div>

        {/* Card 4: Engagement Rate */}
        <div className="bg-[#12121A] border border-white/5 rounded-3xl p-5 flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <span className="text-[10px] font-bold font-mono text-gray-400 uppercase tracking-wider block">Engagement Velocity</span>
            <span className="text-2xl font-extrabold text-white font-mono block">
              {engagementRate}%
            </span>
            <span className="text-[10px] text-purple-400 font-bold flex items-center gap-0.5">
              High tier <span className="text-gray-500 font-medium">relative score</span>
            </span>
          </div>
          <div className="p-3 rounded-xl bg-amber-600/10 text-amber-400 border border-amber-500/15">
            <ZapIcon className="w-5 h-5" />
          </div>
        </div>

      </div>

      {/* MAIN CHART CONTAINER */}
      <div className="bg-[#12121A] border border-white/5 rounded-3xl p-6 shadow-xl space-y-4">
        <div>
          <h3 className="text-base font-bold font-display text-white">Daily Growth Timeline</h3>
          <p className="text-[11px] text-gray-400">Interactive visualization mapping total click conversions, shares, and likes across posted content.</p>
        </div>

        {/* Recharts responsive wrapper */}
        <div className="h-72 w-full pt-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={displayChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a855f7" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#a855f7" stopOpacity={0.0}/>
                </linearGradient>
                <linearGradient id="colorLikes" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ec4899" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#ec4899" stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#27272a" opacity={0.3} />
              <XAxis dataKey="name" stroke="#6b7280" fontSize={10} fontClassName="font-mono" />
              <YAxis stroke="#6b7280" fontSize={10} fontClassName="font-mono" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: "#08080C", 
                  borderColor: "rgba(255, 255, 255, 0.05)", 
                  borderRadius: "0.75rem",
                  fontSize: "11px",
                  color: "#f1f5f9"
                }} 
              />
              <Legend wrapperStyle={{ fontSize: "10px", fontFamily: "monospace", paddingTop: "10px" }} />
              <Area type="monotone" dataKey="Total" stroke="#a855f7" strokeWidth={2} fillOpacity={1} fill="url(#colorTotal)" />
              <Area type="monotone" dataKey="Likes" stroke="#ec4899" strokeWidth={1.5} fillOpacity={1} fill="url(#colorLikes)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* BENTO PLATFORMS BLOCK */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {(["X", "LinkedIn", "Instagram"] as Platform[]).map((platform) => {
          const metrics = getChannelMetrics(platform);
          return (
            <div key={platform} className="bg-[#12121A] border border-white/5 rounded-3xl p-5 space-y-4 shadow-lg">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${metrics.connected ? "bg-emerald-400" : "bg-red-400"}`}></span>
                  <span className="text-xs font-bold font-display text-white">{platform} Feed</span>
                </div>
                {metrics.connected ? (
                  <span className="text-[9px] font-mono font-bold text-emerald-400 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20 uppercase">
                    ACTIVE
                  </span>
                ) : (
                  <span className="text-[9px] font-mono font-bold text-red-400 px-2 py-0.5 rounded bg-red-500/10 border border-red-500/20 uppercase">
                    OFFLINE
                  </span>
                )}
              </div>

              {metrics.connected ? (
                <div className="space-y-3">
                  <div>
                    <span className="text-[10px] text-gray-500 font-mono block">{metrics.handle}</span>
                    <span className="text-lg font-bold text-white font-mono block">
                      {metrics.followers.toLocaleString()} <span className="text-xs font-normal text-gray-400">followers</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[10px] font-mono border-t border-gray-900 pt-3">
                    <div>
                      <span className="text-gray-500 block">Growth</span>
                      <span className="text-emerald-400 font-bold">+{metrics.growth}%</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block">Engagement</span>
                      <span className="text-purple-400 font-bold">{metrics.rate}%</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="py-4 text-center">
                  <p className="text-[11px] text-gray-500">Connect your {platform} profile inside Linked Channels to sync analytics streams.</p>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* DETAILED POST LIST */}
      <div className="bg-[#12121A] border border-white/5 rounded-3xl p-6 shadow-xl space-y-4">
        <div>
          <h3 className="text-base font-bold font-display text-white">Live Post Diagnostics</h3>
          <p className="text-[11px] text-gray-400">Inspect granular metrics of published feeds. Trigger a simulation boost to dynamically update statistics.</p>
        </div>

        {publishedPosts.length === 0 ? (
          <div className="text-center py-10 text-gray-500 text-xs border border-gray-800/40 rounded-xl bg-gray-950/20">
            <p>No posts published yet. Go to the Calendar or Compose tab and publish immediately!</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-900">
            {publishedPosts.map((post) => (
              <div key={post.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                
                {/* Caption & Platforms */}
                <div className="space-y-2 max-w-xl">
                  <div className="flex items-center gap-2 flex-wrap">
                    {post.platforms.map(p => (
                      <span key={p} className="text-[9px] font-bold font-mono bg-purple-600/10 text-purple-300 border border-purple-500/20 px-1.5 py-0.5 rounded">
                        {p}
                      </span>
                    ))}
                    <span className="text-[10px] text-gray-500 font-mono">
                      Published {new Date(post.scheduledTime).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs text-gray-200 line-clamp-2 leading-relaxed">
                    {post.caption}
                  </p>
                </div>

                {/* Engagement Numbers & Action */}
                <div className="flex items-center gap-5 shrink-0">
                  <div className="grid grid-cols-3 gap-3 text-center text-xs font-mono">
                    <div className="px-2">
                      <span className="text-[9px] text-gray-500 block">Likes</span>
                      <span className="text-white font-bold">{post.engagement?.likes || 0}</span>
                    </div>
                    <div className="px-2">
                      <span className="text-[9px] text-gray-500 block">Shares</span>
                      <span className="text-white font-bold">{post.engagement?.shares || 0}</span>
                    </div>
                    <div className="px-2">
                      <span className="text-[9px] text-gray-500 block">Clicks</span>
                      <span className="text-white font-bold">{post.engagement?.clicks || 0}</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleQuickBoost(post.id)}
                    className="p-2 rounded-xl bg-purple-600/10 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/20 hover:border-transparent transition-all cursor-pointer"
                    title="Simulate rapid post engagement spike"
                  >
                    <RefreshIcon className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
