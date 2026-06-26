import React, { useState } from "react";
import { Post, Platform } from "../types";
import { deletePost, savePost, boostPostEngagement } from "../lib/dbService";
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Trash2, 
  Play, 
  Sparkles, 
  X, 
  Check, 
  TrendingUp, 
  Layers,
  ChevronLeft,
  ChevronRight,
  Plus
} from "lucide-react";

interface CalendarViewProps {
  posts: Post[];
  onRefresh: () => void;
}

export default function CalendarView({ posts, onRefresh }: CalendarViewProps) {
  // Current local time metadata is June 2026
  const [currentDate, setCurrentDate] = useState<Date>(new Date(2026, 5, 26)); // June is index 5
  const [selectedDay, setSelectedDay] = useState<number | null>(26); // Default select current day
  const [activePost, setActivePost] = useState<Post | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);

  // States for rescheduled values
  const [rescheduleDate, setRescheduleDate] = useState("");
  const [rescheduleTime, setRescheduleTime] = useState("");

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); // 0-indexed

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  // Helper: Get days in month
  const getDaysInMonth = (y: number, m: number) => {
    return new Date(y, m + 1, 0).getDate();
  };

  // Helper: Get starting day of the week (0 = Sun, 1 = Mon...)
  const getStartDayOfWeek = (y: number, m: number) => {
    return new Date(y, m, 1).getDay();
  };

  const daysInMonth = getDaysInMonth(year, month);
  const startDay = getStartDayOfWeek(year, month);

  // Filter posts that are scheduled for this specific year & month
  const scheduledPosts = posts.filter(post => {
    const d = new Date(post.scheduledTime);
    return d.getFullYear() === year && d.getMonth() === month;
  });

  // Get posts for a specific calendar day
  const getPostsForDay = (day: number) => {
    return scheduledPosts.filter(post => {
      const d = new Date(post.scheduledTime);
      return d.getDate() === day;
    });
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
    setSelectedDay(null);
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
    setSelectedDay(null);
  };

  // Publish immediate simulation
  const handlePublishNow = async (post: Post) => {
    try {
      await savePost({
        ...post,
        status: "Published",
        scheduledTime: new Date().toISOString()
      });
      await boostPostEngagement(post.id); // Give some initial stats!
      onRefresh();
      if (activePost?.id === post.id) {
        setActivePost(null);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Engagement Booster simulation
  const handleBoost = async (postId: string) => {
    try {
      await boostPostEngagement(postId);
      onRefresh();
      // update active post view state if open
      const updated = posts.find(p => p.id === postId);
      if (updated) {
        // slightly update likes count locally for reactive feel
        setActivePost({
          ...updated,
          engagement: {
            likes: (updated.engagement?.likes || 0) + 35,
            shares: (updated.engagement?.shares || 0) + 8,
            clicks: (updated.engagement?.clicks || 0) + 52
          },
          status: "Published"
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete post
  const handleDelete = async (postId: string) => {
    if (confirm("Are you sure you want to delete this post?")) {
      try {
        await deletePost(postId);
        onRefresh();
        setActivePost(null);
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Trigger Edit Time modal
  const openRescheduleModal = (post: Post) => {
    const d = new Date(post.scheduledTime);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const hh = String(d.getHours()).padStart(2, "0");
    const min = String(d.getMinutes()).padStart(2, "0");

    setRescheduleDate(`${yyyy}-${mm}-${dd}`);
    setRescheduleTime(`${hh}:${min}`);
    setShowEditModal(true);
  };

  // Save rescheduled post
  const saveReschedule = async () => {
    if (!activePost) return;
    try {
      const combined = new Date(`${rescheduleDate}T${rescheduleTime}`);
      if (isNaN(combined.getTime())) {
        alert("Please select a valid date and time.");
        return;
      }
      await savePost({
        ...activePost,
        scheduledTime: combined.toISOString(),
        status: "Scheduled"
      });
      setShowEditModal(false);
      onRefresh();
      setActivePost(null);
    } catch (err) {
      console.error(err);
    }
  };

  // Compile grid squares
  const calendarSquares = [];
  // Empty blocks for offset
  for (let i = 0; i < startDay; i++) {
    calendarSquares.push(<div key={`empty-${i}`} className="h-14 lg:h-20 bg-[#08080C]/40 border border-white/5"></div>);
  }
  // Days of month
  for (let day = 1; day <= daysInMonth; day++) {
    const dayPosts = getPostsForDay(day);
    const hasPosts = dayPosts.length > 0;
    const isToday = year === 2026 && month === 5 && day === 26; // June 26, 2026 is today in local metadata
    const isSelected = selectedDay === day;

    calendarSquares.push(
      <button
        key={`day-${day}`}
        onClick={() => setSelectedDay(day)}
        className={`
          h-14 lg:h-20 border border-white/5 p-2 text-left flex flex-col justify-between cursor-pointer transition-all relative
          ${isSelected ? "bg-purple-500/10 border-purple-500/50" : "bg-[#08080C] hover:bg-white/5"}
          ${isToday ? "ring-1 ring-purple-500 ring-offset-2 ring-offset-[#0A0A0F]" : ""}
        `}
      >
        <span className={`text-[10px] font-bold font-mono ${isToday ? "text-purple-400 font-extrabold" : "text-gray-400"}`}>
          {day}
        </span>
        
        {/* Post indicators */}
        {hasPosts && (
          <div className="flex flex-wrap gap-1 mt-1">
            {dayPosts.map((p, idx) => (
              <span 
                key={p.id} 
                className={`w-2 h-2 rounded-full ${
                  p.status === "Published" ? "bg-emerald-400" : "bg-purple-500"
                } glow-indigo`}
                title={`${p.platforms.join(", ")}: ${p.caption.substr(0, 30)}...`}
              />
            ))}
          </div>
        )}
      </button>
    );
  }

  // Selected Day Posts
  const activeDayPosts = selectedDay ? getPostsForDay(selectedDay) : [];

  return (
    <div className="space-y-6 select-none animate-fadeIn">
      
      {/* Header */}
      <div>
        <h1 className="text-4xl font-light leading-none text-white font-display">
          Queue <span className="font-black italic text-gradient">Planner</span>
        </h1>
        <p className="text-xs text-gray-400 mt-1.5">Review scheduled queues, edit upcoming slots, and trigger instant publishing.</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        
        {/* CALENDAR MONTH GRID (Col Span 8) */}
        <div className="xl:col-span-8 space-y-4">
          <div className="bg-[#12121A] border border-white/5 rounded-3xl p-5 shadow-xl space-y-4">
            
            {/* Calendar Month Selector */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarIcon className="w-5 h-5 text-purple-400" />
                <h3 className="text-base font-bold font-display text-white">
                  {monthNames[month]} {year}
                </h3>
              </div>
              <div className="flex gap-1.5 bg-[#08080C] p-1 rounded-xl border border-white/5">
                <button
                  onClick={handlePrevMonth}
                  className="p-1.5 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white cursor-pointer transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNextMonth}
                  className="p-1.5 hover:bg-gray-800 rounded-lg text-gray-400 hover:text-white cursor-pointer transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Weekdays Title Headers */}
            <div className="grid grid-cols-7 text-center text-[10px] font-bold font-mono text-gray-500 uppercase tracking-wider">
              <div>Sun</div>
              <div>Mon</div>
              <div>Tue</div>
              <div>Wed</div>
              <div>Thu</div>
              <div>Fri</div>
              <div>Sat</div>
            </div>

            {/* Monthly grid squares */}
            <div className="grid grid-cols-7 gap-1">
              {calendarSquares}
            </div>

            {/* Legend indicators */}
            <div className="flex gap-4 text-[10px] font-semibold text-gray-400 font-mono justify-end pt-2">
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-purple-500 block"></span>
                <span>Scheduled</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 block"></span>
                <span>Published</span>
              </div>
            </div>

          </div>
        </div>

        {/* TIMELINE VIEW FOR SELECTED DAY (Col Span 4) */}
        <div className="xl:col-span-4 space-y-4">
          <div className="bg-[#12121A] border border-white/5 rounded-3xl p-5 shadow-xl space-y-4 min-h-[300px]">
            <div className="border-b border-white/5 pb-3">
              <span className="text-[10px] font-bold font-mono text-purple-400 uppercase tracking-wider block">Timeline Slots</span>
              <h3 className="text-sm font-bold text-white mt-1">
                {selectedDay ? `${monthNames[month]} ${selectedDay}, ${year}` : "Select a Day on Grid"}
              </h3>
            </div>

            {selectedDay === null ? (
              <div className="text-center py-12 text-gray-500 text-xs space-y-2">
                <CalendarIcon className="w-8 h-8 mx-auto text-gray-600" />
                <p>Click on any square date to inspect its posting slots.</p>
              </div>
            ) : activeDayPosts.length === 0 ? (
              <div className="text-center py-12 text-gray-500 text-xs space-y-2">
                <Layers className="w-8 h-8 mx-auto text-gray-600" />
                <p>No content scheduled for this date.</p>
              </div>
            ) : (
              <div className="space-y-3.5">
                {activeDayPosts.map((post) => (
                  <div 
                    key={post.id}
                    onClick={() => setActivePost(post)}
                    className={`
                      p-3.5 rounded-xl border transition-all cursor-pointer text-left space-y-2
                      ${activePost?.id === post.id 
                        ? "bg-purple-600/10 border-purple-500/50" 
                        : "bg-[#08080C] border-white/5 hover:border-white/10"
                      }
                    `}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex flex-wrap gap-1">
                        {post.platforms.map(p => (
                          <span key={p} className="text-[8px] bg-purple-600/15 text-purple-300 font-mono font-bold px-1.5 py-0.5 rounded">
                            {p}
                          </span>
                        ))}
                      </div>
                      <span className={`text-[8px] font-mono font-bold uppercase px-1.5 py-0.5 rounded ${
                        post.status === "Published" 
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                          : "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                      }`}>
                        {post.status}
                      </span>
                    </div>

                    <p className="text-xs text-gray-200 line-clamp-2 leading-relaxed">
                      {post.caption}
                    </p>

                    <div className="flex justify-between items-center text-[10px] font-mono font-medium text-gray-500 border-t border-gray-900/80 pt-2">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-purple-400" /> 
                        {new Date(post.scheduledTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      {post.aiAssisted && (
                        <span className="text-purple-400 flex items-center gap-0.5 font-bold">
                          <Sparkles className="w-3 h-3" /> AI Optimized
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>

          {/* DETAILED OVERVIEW DRAWER (If a post is selected) */}
          {activePost && (
            <div className="glass-card p-5 border border-purple-900/20 shadow-xl bg-purple-950/5 relative overflow-hidden animate-fadeIn">
              <button
                onClick={() => setActivePost(null)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <h4 className="text-xs font-bold font-mono text-purple-400 uppercase tracking-wider mb-3">Inspect Slot details</h4>
              
              <div className="space-y-4">
                <p className="text-xs text-gray-200 whitespace-pre-wrap leading-relaxed bg-gray-950/60 p-3 rounded-lg border border-gray-800">
                  {activePost.caption}
                </p>

                {activePost.mediaUrl && (
                  <div className="rounded-lg overflow-hidden border border-gray-800 max-h-36">
                    <img src={activePost.mediaUrl} alt="" className="w-full h-full object-cover" />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                  <div className="bg-gray-900/40 p-2 rounded border border-gray-800/80">
                    <span className="text-[9px] text-gray-500 uppercase block">Platforms</span>
                    <span className="text-gray-200 font-bold">{activePost.platforms.join(", ")}</span>
                  </div>
                  <div className="bg-gray-900/40 p-2 rounded border border-gray-800/80">
                    <span className="text-[9px] text-gray-500 uppercase block">Status</span>
                    <span className="text-gray-200 font-bold">{activePost.status}</span>
                  </div>
                </div>

                {activePost.status === "Published" ? (
                  <div className="bg-emerald-950/20 border border-emerald-900/30 p-3.5 rounded-xl space-y-2">
                    <div className="flex items-center gap-1 text-emerald-400 font-bold text-xs">
                      <TrendingUp className="w-4 h-4" /> Live Performance
                    </div>
                    <div className="grid grid-cols-3 text-center text-xs font-mono">
                      <div>
                        <span className="text-[9px] text-gray-500 block">Likes</span>
                        <span className="text-white font-bold">{activePost.engagement.likes}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-gray-500 block">Shares</span>
                        <span className="text-white font-bold">{activePost.engagement.shares}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-gray-500 block">Clicks</span>
                        <span className="text-white font-bold">{activePost.engagement.clicks}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleBoost(activePost.id)}
                      className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] py-1.5 rounded-lg cursor-pointer transition-all uppercase tracking-wider block text-center"
                    >
                      🚀 Boost Engagement Metrics
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <button
                      onClick={() => handlePublishNow(activePost)}
                      className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs py-2 rounded-lg cursor-pointer transition-colors flex items-center justify-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5" /> Publish Immediately
                    </button>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => openRescheduleModal(activePost)}
                        className="bg-gray-900 hover:bg-gray-800 border border-gray-800 text-gray-300 font-bold text-xs py-2 rounded-lg cursor-pointer transition-colors text-center"
                      >
                        Reschedule
                      </button>
                      <button
                        onClick={() => handleDelete(activePost.id)}
                        className="bg-red-950/40 hover:bg-red-950/60 border border-red-900/30 text-red-300 font-bold text-xs py-2 rounded-lg cursor-pointer transition-colors text-center"
                      >
                        Delete Post
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

        </div>

      </div>

      {/* RESCHEDULE MODAL */}
      {showEditModal && activePost && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 select-none animate-fadeIn">
          <div className="glass-card p-6 border border-gray-800 shadow-2xl max-w-sm w-full space-y-4 bg-gray-950">
            <h3 className="text-sm font-bold text-white font-display flex items-center gap-2">
              <Clock className="w-4 h-4 text-purple-400" /> Reschedule Content Slot
            </h3>
            
            <div className="space-y-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold font-mono text-gray-400 uppercase">New Date</label>
                <input
                  type="date"
                  value={rescheduleDate}
                  onChange={(e) => setRescheduleDate(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-800 rounded-lg p-2 text-xs text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold font-mono text-gray-400 uppercase">New Time</label>
                <input
                  type="time"
                  value={rescheduleTime}
                  onChange={(e) => setRescheduleTime(e.target.value)}
                  className="w-full bg-gray-900 border border-gray-800 rounded-lg p-2 text-xs text-white"
                />
              </div>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                onClick={() => setShowEditModal(false)}
                className="flex-1 bg-gray-900 hover:bg-gray-800 text-gray-300 font-bold text-xs py-2 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={saveReschedule}
                className="flex-1 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs py-2 rounded-lg cursor-pointer"
              >
                Save Slot
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
