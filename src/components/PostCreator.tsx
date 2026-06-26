import React, { useState, useEffect } from "react";
import { useAuth } from "../lib/AuthContext";
import { savePost, logAPICall } from "../lib/dbService";
import { Platform, Post } from "../types";
import { 
  Sparkles, 
  Send, 
  Clock, 
  Image as ImageIcon, 
  X, 
  Check, 
  AlertCircle, 
  HelpCircle, 
  Hash, 
  Heart, 
  MessageCircle, 
  Repeat, 
  Bookmark, 
  ExternalLink,
  ThumbsUp,
  Share2,
  RefreshCw,
  Eye
} from "lucide-react";
import { motion } from "motion/react";

interface PostCreatorProps {
  posts: Post[];
  connectedAccounts: any[];
  onSuccess: () => void;
}

export default function PostCreator({ posts, connectedAccounts, onSuccess }: PostCreatorProps) {
  const { user, userProfile, refreshProfile } = useAuth();
  
  // Form States
  const [caption, setCaption] = useState("");
  const [selectedPlatforms, setSelectedPlatforms] = useState<Platform[]>(["X"]);
  const [mediaUrl, setMediaUrl] = useState("");
  const [scheduledDate, setScheduledDate] = useState("");
  const [scheduledTime, setScheduledTime] = useState("");
  const [postStatus, setPostStatus] = useState<"Draft" | "Scheduled">("Draft");
  
  // AI Assist States
  const [aiTone, setAiTone] = useState("Professional");
  const [aiPlatform, setAiPlatform] = useState<Platform>("X");
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([]);
  const [isTagLoading, setIsTagLoading] = useState(false);

  // Active platform preview tab
  const [previewPlatform, setPreviewPlatform] = useState<Platform>("X");

  // Notifications
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Auto-set default date and time (tomorrow at 9:00 AM)
  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const yyyy = tomorrow.getFullYear();
    const mm = String(tomorrow.getMonth() + 1).padStart(2, "0");
    const dd = String(tomorrow.getDate()).padStart(2, "0");
    
    setScheduledDate(`${yyyy}-${mm}-${dd}`);
    setScheduledTime("09:00");
  }, []);

  const handlePlatformToggle = (platform: Platform) => {
    if (selectedPlatforms.includes(platform)) {
      if (selectedPlatforms.length > 1) {
        setSelectedPlatforms(selectedPlatforms.filter(p => p !== platform));
      }
    } else {
      setSelectedPlatforms([...selectedPlatforms, platform]);
    }
  };

  // Check if target platform is actually connected
  const isPlatformConnected = (platform: Platform) => {
    const matched = connectedAccounts.find(acc => acc.platform === platform);
    return matched && matched.status === "Connected";
  };

  // AI Copywriter: Rewrite Caption
  const handleAIRewrite = async () => {
    if (!caption.trim()) {
      setErrorMsg("Please enter a basic caption draft to rewrite.");
      return;
    }
    setIsAiLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const res = await fetch("/api/gemini/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          caption,
          platform: aiPlatform,
          tone: aiTone
        })
      });

      const data = await res.json();
      if (res.ok && data.rewrittenText) {
        setCaption(data.rewrittenText);
        setAiSuggestions(data.suggestions || []);
        
        // Log API call in Firestore & Increment usage
        if (user) {
          await logAPICall(user.uid, user.email || "", "/api/gemini/generate");
          await refreshProfile();
        }
        setSuccessMsg(`AI successfully optimized draft for ${aiPlatform}!`);
      } else {
        throw new Error(data.error || "Failed to generate AI rewrite");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Something went wrong with the AI Helper.");
    } finally {
      setIsAiLoading(false);
    }
  };

  // AI Copywriter: Hashtag Generator
  const handleAIHashtags = async () => {
    if (!caption.trim()) {
      setErrorMsg("Please type some draft text to base hashtags on.");
      return;
    }
    setIsTagLoading(true);
    setErrorMsg(null);

    try {
      const res = await fetch("/api/gemini/hashtags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ caption })
      });

      const data = await res.json();
      if (res.ok && data.hashtags) {
        const hashString = "\n\n" + data.hashtags.join(" ");
        setCaption(prev => prev + hashString);
        
        // Log API call
        if (user) {
          await logAPICall(user.uid, user.email || "", "/api/gemini/hashtags");
          await refreshProfile();
        }
        setSuccessMsg("Injected organic tags successfully.");
      } else {
        throw new Error(data.error || "Failed to generate tags");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to generate tags.");
    } finally {
      setIsTagLoading(false);
    }
  };

  // Submit Post
  const handlePublishOrSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!caption.trim()) {
      setErrorMsg("Post caption cannot be empty.");
      return;
    }

    if (!user) {
      setErrorMsg("You must be signed in to create posts.");
      return;
    }

    // Verify if any selected platform is not connected
    const disconnectedSelected = selectedPlatforms.filter(p => !isPlatformConnected(p));
    if (disconnectedSelected.length > 0) {
      setErrorMsg(`Warning: You have selected platforms (${disconnectedSelected.join(", ")}) that are currently disconnected. Please link them first.`);
      return;
    }

    try {
      // Calculate scheduling date ISO
      let finalScheduledTime = new Date().toISOString();
      if (postStatus === "Scheduled") {
        const combined = new Date(`${scheduledDate}T${scheduledTime}`);
        if (isNaN(combined.getTime())) {
          setErrorMsg("Please enter a valid schedule date and time.");
          return;
        }
        if (combined.getTime() < Date.now()) {
          setErrorMsg("Scheduled time must be in the future!");
          return;
        }
        finalScheduledTime = combined.toISOString();
      }

      const postData = {
        userId: user.uid,
        caption,
        platforms: selectedPlatforms,
        mediaUrl: mediaUrl || undefined,
        scheduledTime: finalScheduledTime,
        status: postStatus,
        createdAt: Date.now(),
        aiAssisted: caption.includes("✨") || caption.includes("#")
      };

      await savePost(postData);
      
      // Reset form
      setCaption("");
      setMediaUrl("");
      setPostStatus("Draft");
      setSuccessMsg(postStatus === "Scheduled" ? "Success! Post queued on the calendar." : "Success! Saved post as draft.");
      
      if (onSuccess) {
        onSuccess();
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Failed to create post.");
    }
  };

  // Simulated media upload
  const handleRandomMedia = () => {
    const urls = [
      "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=600&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=600&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&auto=format&fit=crop&q=60",
      "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=600&auto=format&fit=crop&q=60"
    ];
    const picked = urls[Math.floor(Math.random() * urls.length)];
    setMediaUrl(picked);
  };

  // Get Connected Account Handle for Preview
  const getAccountHandle = (p: Platform) => {
    const found = connectedAccounts.find(acc => acc.platform === p);
    return found ? found.handle : `@creative_mind`;
  };

  const getAccountName = (p: Platform) => {
    const found = connectedAccounts.find(acc => acc.platform === p);
    return found ? found.username : `Creative Mind`;
  };

  // Character limit alerts
  const isXOverLimit = caption.length > 280;  return (
    <div className="space-y-6 select-none">
      
      {/* Title block */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-light leading-none text-white font-display">
            Unified <span className="font-black italic text-gradient">Creator</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1.5">Plan, optimize, and distribute posts instantly across connected social channels.</p>
        </div>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 rounded-2xl text-xs flex items-center gap-2.5 animate-fadeIn">
          <Check className="w-4.5 h-4.5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-3.5 bg-red-500/10 border border-red-500/25 text-red-300 rounded-2xl text-xs flex items-center gap-2.5 animate-fadeIn">
          <AlertCircle className="w-4.5 h-4.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Grid Layout: Composer (Left) & Platform Previews (Right) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        
        {/* COMPOSER (Col span 7) */}
        <div className="xl:col-span-7 space-y-6">
          <form onSubmit={handlePublishOrSchedule} className="bg-[#12121A] border border-white/5 rounded-3xl p-6 shadow-xl space-y-5">
            
            {/* Target Platforms Picker */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider font-mono">Target Channels</label>
              <div className="flex flex-wrap gap-3">
                {(["X", "LinkedIn", "Instagram"] as Platform[]).map((p) => {
                  const active = selectedPlatforms.includes(p);
                  const connected = isPlatformConnected(p);
                  return (
                    <button
                      key={p}
                      type="button"
                      onClick={() => handlePlatformToggle(p)}
                      className={`
                        flex items-center gap-2 py-2 px-4 rounded-xl text-xs font-bold transition-all cursor-pointer border
                        ${active 
                          ? "bg-purple-500/15 text-purple-200 border-purple-500/40 shadow-sm" 
                          : "bg-[#08080C] text-gray-400 border-white/5 hover:border-white/10"
                        }
                      `}
                    >
                      <span className={`w-2 h-2 rounded-full ${connected ? "bg-emerald-400 glow-primary" : "bg-red-400"}`}></span>
                      {p}
                      {!connected && <span className="text-[9px] text-red-400 font-mono">(Offline)</span>}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Caption Textarea */}
            <div className="space-y-1.5 relative">
              <div className="flex justify-between items-center">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider font-mono">Caption Draft</label>
                <span className={`text-[10px] font-mono font-medium ${isXOverLimit ? "text-red-400 font-bold" : "text-gray-500"}`}>
                  {caption.length} characters {isXOverLimit && selectedPlatforms.includes("X") && "(Over X Limit)"}
                </span>
              </div>
              <textarea
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                rows={5}
                placeholder="What's the story today? Let AI refine it, or paste an update!"
                className="w-full bg-[#08080C] border border-white/5 rounded-2xl p-4 text-sm text-gray-100 focus:outline-none focus:border-purple-500 transition-colors leading-relaxed placeholder-slate-700"
              />
            </div>

            {/* Media Attachment URL */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider font-mono">Attach Media Image URL</label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <ImageIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="url"
                    value={mediaUrl}
                    onChange={(e) => setMediaUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/photo-..."
                    className="w-full bg-[#08080C] border border-white/5 rounded-xl py-2.5 pl-10 pr-4 text-xs text-gray-200 focus:outline-none focus:border-purple-500 transition-colors"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleRandomMedia}
                  className="bg-[#08080C] border border-white/5 hover:bg-[#12121A] text-gray-300 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer flex items-center gap-1.5 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Auto-Stock
                </button>
              </div>

              {mediaUrl && (
                <div className="relative mt-2 rounded-xl overflow-hidden max-h-44 border border-gray-800 group">
                  <img src={mediaUrl} alt="Attached attachment" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setMediaUrl("")}
                    className="absolute top-2.5 right-2.5 bg-black/80 hover:bg-black text-white p-1 rounded-full cursor-pointer transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Post Scheduling Status & Details */}
            <div className="border-t border-gray-900 pt-4 space-y-4">
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-300 select-none">
                  <input
                    type="radio"
                    name="status"
                    checked={postStatus === "Draft"}
                    onChange={() => setPostStatus("Draft")}
                    className="accent-purple-500 w-4 h-4"
                  />
                  <span>Save as Draft</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-300 select-none">
                  <input
                    type="radio"
                    name="status"
                    checked={postStatus === "Scheduled"}
                    onChange={() => setPostStatus("Scheduled")}
                    className="accent-purple-500 w-4 h-4"
                  />
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-purple-400" /> Queue on Calendar
                  </span>
                </label>
              </div>

              {postStatus === "Scheduled" && (
                <div className="grid grid-cols-2 gap-4 bg-gray-950/40 p-4 border border-gray-800/60 rounded-xl animate-fadeIn">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold font-mono text-gray-400 uppercase">Schedule Date</label>
                    <input
                      type="date"
                      value={scheduledDate}
                      onChange={(e) => setScheduledDate(e.target.value)}
                      className="w-full bg-gray-900/60 border border-gray-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold font-mono text-gray-400 uppercase">Schedule Time</label>
                    <input
                      type="time"
                      value={scheduledTime}
                      onChange={(e) => setScheduledTime(e.target.value)}
                      className="w-full bg-gray-900/60 border border-gray-800 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 pt-2">
              <button
                type="submit"
                className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs py-3 rounded-xl transition-all shadow-md hover:shadow-purple-500/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {postStatus === "Scheduled" ? "Confirm Scheduled Slot" : "Add to Drafts Pile"}
              </button>
            </div>

          </form>

          {/* AI COPYWRITING HELPER CARD */}
          <div className="glass-card p-6 border border-purple-900/20 relative overflow-hidden bg-purple-950/5">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl pointer-events-none"></div>
            
            <div className="flex items-center gap-2.5 mb-4">
              <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400">
                <Sparkles className="w-4.5 h-4.5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-white">AI Copywriter Assistant</h3>
                <p className="text-[10px] text-gray-400">Powered by Gemini - optimized captions, instant hashtags.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end bg-gray-900/30 p-4 border border-gray-800/40 rounded-xl">
              
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold font-mono text-gray-400 uppercase">Target Tone</label>
                  <select
                    value={aiTone}
                    onChange={(e) => setAiTone(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-lg p-2 text-xs text-gray-200 focus:outline-none focus:border-purple-500"
                  >
                    <option value="Professional">Professional &amp; Authority</option>
                    <option value="Casual">Casual &amp; Conversational</option>
                    <option value="Exciting">Exciting &amp; Hype</option>
                    <option value="Educational">Educational Breakdown</option>
                    <option value="Sarcastic">Sarcastic &amp; Witty</option>
                    <option value="Concise">Ultra Concise</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold font-mono text-gray-400 uppercase">Format For</label>
                  <div className="flex gap-1">
                    {(["X", "LinkedIn", "Instagram"] as Platform[]).map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setAiPlatform(p)}
                        className={`
                          flex-1 py-1.5 rounded text-[10px] font-bold cursor-pointer transition-colors
                          ${aiPlatform === p 
                            ? "bg-purple-600 text-white" 
                            : "bg-gray-950 text-gray-400 hover:text-gray-200 border border-gray-800"
                          }
                        `}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleAIRewrite}
                  disabled={isAiLoading}
                  className="w-full bg-purple-600 hover:bg-purple-500 text-white py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {isAiLoading ? "Writing..." : "Optimize Caption"}
                </button>
                <button
                  type="button"
                  onClick={handleAIHashtags}
                  disabled={isTagLoading}
                  className="w-full bg-gray-950 border border-gray-800 hover:bg-gray-800 text-gray-300 py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Hash className="w-3.5 h-3.5 text-purple-400" />
                  {isTagLoading ? "Tagging..." : "Generate Hashtags"}
                </button>
              </div>

            </div>

            {aiSuggestions.length > 0 && (
              <div className="mt-4 p-3 bg-indigo-950/20 border border-indigo-900/30 rounded-xl space-y-1.5">
                <span className="text-[10px] font-bold text-indigo-300 font-mono block">AI Strategy Suggestions:</span>
                <ul className="text-[10px] text-gray-400 space-y-1 list-disc list-inside">
                  {aiSuggestions.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* INTERACTIVE PREVIEW PANEL (Col span 5) */}
        <div className="xl:col-span-5 space-y-4">
          <div className="flex justify-between items-center px-1">
            <span className="text-xs font-bold text-gray-300 uppercase tracking-wider font-mono flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-purple-400" /> Live Feed Preview
            </span>
            <div className="flex bg-gray-900/50 p-1 rounded-xl border border-gray-800/80">
              {(["X", "LinkedIn", "Instagram"] as Platform[]).map((p) => (
                <button
                  key={p}
                  onClick={() => setPreviewPlatform(p)}
                  className={`
                    px-2.5 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-all
                    ${previewPlatform === p 
                      ? "bg-purple-600 text-white" 
                      : "text-gray-400 hover:text-gray-200"
                    }
                  `}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* X PREVIEW MOCK */}
          {previewPlatform === "X" && (
            <div className="glass-card p-5 border border-gray-800/80 shadow-lg space-y-4 animate-fadeIn">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center font-bold text-xs shrink-0 select-none">
                  X
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-white block truncate">{getAccountName("X")}</span>
                    <span className="w-3.5 h-3.5 rounded-full bg-blue-500 text-white flex items-center justify-center shrink-0">
                      <svg className="w-2.5 h-2.5" viewBox="0 0 24 24" fill="currentColor">
                        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                      </svg>
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono truncate">{getAccountHandle("X")}</span>
                    <span className="text-[10px] text-gray-500 font-mono shrink-0">· Just now</span>
                  </div>
                  
                  {/* Caption */}
                  <p className="text-xs text-gray-200 mt-2 whitespace-pre-wrap leading-relaxed">
                    {caption || "What is on your mind? Start composing your caption in the editor panel..."}
                  </p>

                  {/* Render attached image */}
                  {mediaUrl && (
                    <div className="mt-3 rounded-xl overflow-hidden border border-zinc-800 max-h-56">
                      <img src={mediaUrl} alt="Attached visual preview" className="w-full h-full object-cover" />
                    </div>
                  )}

                  {/* X Action Buttons */}
                  <div className="flex justify-between items-center text-zinc-500 text-[11px] mt-4 pt-1 border-t border-zinc-900">
                    <button type="button" className="flex items-center gap-1.5 hover:text-blue-400 transition-colors cursor-pointer">
                      <MessageCircle className="w-4 h-4" /> <span>0</span>
                    </button>
                    <button type="button" className="flex items-center gap-1.5 hover:text-green-400 transition-colors cursor-pointer">
                      <Repeat className="w-4 h-4" /> <span>0</span>
                    </button>
                    <button type="button" className="flex items-center gap-1.5 hover:text-pink-400 transition-colors cursor-pointer">
                      <Heart className="w-4 h-4" /> <span>0</span>
                    </button>
                    <button type="button" className="flex items-center gap-1.5 hover:text-blue-400 transition-colors cursor-pointer">
                      <Bookmark className="w-4 h-4" /> <span>0</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* LINKEDIN PREVIEW MOCK */}
          {previewPlatform === "LinkedIn" && (
            <div className="glass-card p-5 border border-gray-800/80 shadow-lg space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded bg-indigo-950 flex items-center justify-center font-bold text-xs shrink-0 select-none border border-indigo-900">
                    in
                  </div>
                  <div>
                    <div className="flex items-center gap-1">
                      <span className="text-xs font-bold text-white block truncate">{getAccountName("LinkedIn")}</span>
                      <span className="text-[9px] px-1 py-0.2 bg-zinc-800 text-zinc-400 rounded">1st</span>
                    </div>
                    <span className="text-[10px] text-gray-500 block truncate">Digital Marketing Specialist &amp; Tech Enthusiast</span>
                    <span className="text-[9px] text-gray-500 font-mono block">Just now · 🌍</span>
                  </div>
                </div>
              </div>

              {/* Caption */}
              <p className="text-xs text-gray-200 mt-1 whitespace-pre-wrap leading-relaxed">
                {caption || "Start drafting your professional thoughts to see how LinkedIn displays your content here..."}
              </p>

              {/* Media */}
              {mediaUrl && (
                <div className="mt-3 rounded-lg overflow-hidden border border-zinc-800">
                  <img src={mediaUrl} alt="Visual Attachment" className="w-full h-auto object-cover" />
                </div>
              )}

              {/* LinkedIn Actions */}
              <div className="flex items-center gap-6 text-zinc-500 text-[11px] mt-4 pt-2 border-t border-zinc-900 select-none">
                <button type="button" className="flex items-center gap-1.5 hover:text-blue-400 transition-colors cursor-pointer">
                  <ThumbsUp className="w-4 h-4" /> <span>Like</span>
                </button>
                <button type="button" className="flex items-center gap-1.5 hover:text-blue-400 transition-colors cursor-pointer">
                  <MessageCircle className="w-4 h-4" /> <span>Comment</span>
                </button>
                <button type="button" className="flex items-center gap-1.5 hover:text-blue-400 transition-colors cursor-pointer">
                  <Share2 className="w-4 h-4" /> <span>Share</span>
                </button>
              </div>
            </div>
          )}

          {/* INSTAGRAM PREVIEW MOCK */}
          {previewPlatform === "Instagram" && (
            <div className="glass-card border border-gray-800/80 shadow-lg overflow-hidden animate-fadeIn">
              
              {/* Header */}
              <div className="p-4 border-b border-zinc-900 flex items-center justify-between bg-zinc-950/60">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-pink-900 flex items-center justify-center font-bold text-xs shrink-0 border border-pink-700">
                    IG
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white block">{getAccountName("Instagram")}</span>
                    <span className="text-[9px] text-gray-400 block">Sponsored / Creative Platform</span>
                  </div>
                </div>
                <button type="button" className="text-white text-xs hover:text-pink-400">•••</button>
              </div>

              {/* Main Media Visualizer */}
              <div className="aspect-square bg-zinc-900 flex items-center justify-center relative border-b border-zinc-900">
                {mediaUrl ? (
                  <img src={mediaUrl} alt="Instagram visual preview" className="w-full h-full object-cover" />
                ) : (
                  <div className="p-6 text-center text-zinc-500 space-y-2">
                    <ImageIcon className="w-8 h-8 mx-auto text-zinc-600" />
                    <p className="text-[10px] uppercase font-bold font-mono tracking-wider">No Visual Attached</p>
                    <p className="text-[9px] text-zinc-500 max-w-xs">Instagram is a visually-driven channel. Attach an image URL to simulate high-fidelity previews.</p>
                  </div>
                )}
              </div>

              {/* Action Bar */}
              <div className="p-4 space-y-2.5">
                <div className="flex justify-between items-center text-white">
                  <div className="flex gap-4">
                    <Heart className="w-5 h-5 hover:text-pink-500 cursor-pointer" />
                    <MessageCircle className="w-5 h-5 hover:text-pink-400 cursor-pointer" />
                    <Send className="w-5 h-5 hover:text-indigo-400 cursor-pointer" />
                  </div>
                  <Bookmark className="w-5 h-5 hover:text-yellow-400 cursor-pointer" />
                </div>

                {/* Likes count */}
                <span className="text-[11px] font-bold text-white block">872 likes</span>

                {/* Caption description */}
                <div className="text-xs leading-relaxed">
                  <span className="font-bold text-white mr-1.5">{getAccountHandle("Instagram").replace("@", "")}</span>
                  <span className="text-gray-200 whitespace-pre-wrap">{caption || "Enter a beautiful caption details..."}</span>
                </div>

                <span className="text-[9px] text-gray-500 font-mono uppercase block mt-1">Just now</span>
              </div>
            </div>
          )}

          {/* Offline Warning banner if platform disconnected */}
          {!isPlatformConnected(previewPlatform) && (
            <div className="bg-red-500/10 border border-red-500/20 p-3 rounded-xl flex items-start gap-2 text-[10px] text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block">Channel is Offline</span>
                <span>Your {previewPlatform} account is currently unlinked. Drafts won't be synchronizable to live streams until you reconnect in Linked Channels.</span>
              </div>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
