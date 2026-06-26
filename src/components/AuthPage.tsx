import React, { useState } from "react";
import { useAuth } from "../lib/AuthContext";
import { Lock, Mail, User, ShieldAlert, Sparkles, Check, ArrowRight } from "lucide-react";
import { motion } from "motion/react";

export default function AuthPage() {
  const { loginWithGoogle, loginWithEmail, registerWithEmail, loginAsDemo, error, loading } = useAuth();
  
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (!email || !password) {
      setValidationError("Please fill in all required fields.");
      return;
    }

    if (password.length < 6) {
      setValidationError("Password must be at least 6 characters.");
      return;
    }

    try {
      if (isSignUp) {
        if (!name) {
          setValidationError("Please enter your name.");
          return;
        }
        await registerWithEmail(email, password, name);
      } else {
        await loginWithEmail(email, password);
      }
    } catch (err) {
      // Handled by context
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0F] relative flex flex-col items-center justify-center p-4 overflow-hidden select-none animate-fadeIn">
      
      {/* Background Decorative Circles */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-indigo-600/15 rounded-full blur-[120px] pointer-events-none"></div>
 
      {/* Main Container */}
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center z-10">
        
        {/* Left Side: Brand Narrative */}
        <div className="lg:col-span-5 text-left space-y-6 px-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-purple-500/10 border border-purple-500/20 text-purple-300 rounded-full text-xs font-medium font-mono">
            <Sparkles className="w-3.5 h-3.5" /> Next-Gen Social Planner
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold font-display leading-tight text-white">
            Design, Optimize &amp; <span className="text-gradient">Automate</span> Your Social Reach.
          </h1>
          <p className="text-gray-400 text-sm md:text-base leading-relaxed">
            Create high-converting posts, instantly rewrite captions for X, LinkedIn, and Instagram using server-side Gemini AI, and schedule posts onto an interactive calendar.
          </p>
 
          <div className="space-y-3 pt-2">
            <div className="flex items-start gap-3">
              <div className="p-1 rounded-full bg-purple-500/10 text-purple-400 mt-0.5">
                <Check className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-gray-200">Unified Multi-Platform Previews</h4>
                <p className="text-xs text-gray-400">See your post exactly how X, LinkedIn, and Instagram render it.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="p-1 rounded-full bg-purple-500/10 text-purple-400 mt-0.5">
                <Check className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-gray-200">AI Copywriter &amp; Tag Generator</h4>
                <p className="text-xs text-gray-400">Instantly switch tones and auto-generate organic viral tags.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="p-1 rounded-full bg-purple-500/10 text-purple-400 mt-0.5">
                <Check className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-gray-200">Interactive Content Calendar</h4>
                <p className="text-xs text-gray-400">Queue drafts, track schedule timings, and simulate live clicks.</p>
              </div>
            </div>
          </div>
        </div>
 
        {/* Right Side: Action Forms */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#12121A] border border-white/5 rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-indigo-500 to-pink-500"></div>
 
            <div className="mb-6">
              <h2 className="text-2xl font-bold font-display text-white">
                {isSignUp ? "Create your account" : "Welcome back"}
              </h2>
              <p className="text-xs text-gray-400 mt-1">
                {isSignUp ? "Get started with your collaborative manager account" : "Log in to draft, schedule, and optimize your social feed"}
              </p>
            </div>
 
            {/* Error Message Box */}
            {(error || validationError) && (
              <div className="mb-4 p-3.5 bg-red-500/10 border border-red-500/25 rounded-xl flex items-start gap-2.5 text-xs text-red-300">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{validationError || error}</span>
              </div>
            )}
 
            {/* Main Auth Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignUp && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-gray-400 block">Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jane Doe"
                      className="w-full bg-[#08080C] border border-white/5 rounded-xl py-2.5 pl-10 pr-4 text-sm text-gray-100 focus:outline-none focus:border-purple-500 transition-colors"
                    />
                  </div>
                </div>
              )}
 
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400 block">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-[#08080C] border border-white/5 rounded-xl py-2.5 pl-10 pr-4 text-sm text-gray-100 focus:outline-none focus:border-purple-500 transition-colors"
                  />
                </div>
              </div>
 
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-400 block">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-[#08080C] border border-white/5 rounded-xl py-2.5 pl-10 pr-4 text-sm text-gray-100 focus:outline-none focus:border-purple-500 transition-colors"
                  />
                </div>
              </div>
 
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-500 text-white font-medium rounded-xl py-2.5 text-sm transition-colors cursor-pointer flex items-center justify-center gap-2 glow-primary disabled:opacity-50"
              >
                {loading ? "Processing..." : isSignUp ? "Sign Up" : "Sign In"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
 
            <div className="mt-4 text-center">
              <button
                onClick={() => {
                  setIsSignUp(!isSignUp);
                  setValidationError(null);
                }}
                className="text-xs text-purple-400 hover:text-purple-300 underline cursor-pointer"
              >
                {isSignUp ? "Already have an account? Sign In" : "Don't have an account? Sign Up"}
              </button>
            </div>
 
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-white/5"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-[#12121A] px-3 text-gray-500 font-mono">Or connect instantly</span>
              </div>
            </div>
 
            {/* Google Login (Standard) */}
            <button
              onClick={loginWithGoogle}
              disabled={loading}
              className="w-full bg-[#08080C] border border-white/5 hover:bg-[#12121A] text-gray-200 py-2.5 rounded-xl text-sm transition-colors cursor-pointer flex items-center justify-center gap-2.5 font-medium"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="currentColor"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="currentColor"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="currentColor"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="currentColor"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              Sign in with Google
            </button>
 
          </div>
        </div>
 
      </div>
    </div>
  );
}
