import React, { useState } from "react";
import { useAuth } from "../lib/AuthContext";
import { 
  PenTool, 
  Calendar, 
  BarChart3, 
  Users, 
  ShieldAlert, 
  LogOut, 
  Menu, 
  X, 
  User, 
  Sparkles
} from "lucide-react";

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function Sidebar({ activeTab, setActiveTab }: SidebarProps) {
  const { userProfile, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { id: "compose", label: "Compose Post", icon: PenTool },
    { id: "calendar", label: "Calendar View", icon: Calendar },
    { id: "analytics", label: "Engagement", icon: BarChart3 },
    { id: "accounts", label: "Linked Channels", icon: Users },
  ];

  // If user is admin, append Admin dashboard option
  const showAdminTab = userProfile?.role === "admin";
  const allItems = showAdminTab 
    ? [...menuItems, { id: "admin", label: "Admin Console", icon: ShieldAlert }] 
    : menuItems;

  const handleNav = (id: string) => {
    setActiveTab(id);
    setIsOpen(false);
  };

  return (
    <>
      {/* Mobile Header Toggle */}
      <div className="lg:hidden bg-[#08080C]/90 border-b border-white/5 px-4 py-3 flex items-center justify-between sticky top-0 z-40 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-500 via-pink-500 to-orange-400 flex items-center justify-center font-display font-bold text-white text-sm">
            V
          </div>
          <span className="font-display font-black tracking-tight bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent text-sm">VANTAGE AI</span>
        </div>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="text-gray-300 hover:text-white p-1 cursor-pointer focus:outline-none"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar Panel */}
      <div className={`
        fixed inset-y-0 left-0 transform ${isOpen ? "translate-x-0" : "-translate-x-full"}
        lg:relative lg:translate-x-0 transition-transform duration-200 ease-in-out
        w-64 bg-[#08080C] border-r border-white/5 flex flex-col justify-between z-30
        h-full min-h-screen select-none
      `}>
        
        {/* Header & Logo */}
        <div className="p-6">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-500 via-pink-500 to-orange-400 flex items-center justify-center font-display font-extrabold text-white text-sm shadow-lg shadow-purple-500/10">
              V
            </div>
            <div>
              <span className="font-display font-black tracking-tight text-white text-base block bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent">VANTAGE AI</span>
              <span className="text-[10px] text-pink-400/80 font-mono font-bold tracking-widest uppercase block">STUDIO</span>
            </div>
          </div>

          {/* User Status Bar */}
          {userProfile && (
            <div className="mb-6 p-3 rounded-2xl bg-[#12121A] border border-white/5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-600/10 text-purple-400 flex items-center justify-center font-bold text-sm border border-purple-500/20 uppercase">
                {userProfile.photoURL ? (
                  <img src={userProfile.photoURL} alt="" className="w-full h-full object-cover rounded-xl" referrerPolicy="no-referrer" />
                ) : (
                  userProfile.displayName.charAt(0)
                )}
              </div>
              <div className="min-w-0 flex-1">
                <span className="text-xs font-bold text-gray-200 block truncate">{userProfile.displayName}</span>
                <span className="text-[10px] text-gray-500 block truncate">{userProfile.email}</span>
                
                {/* Badge */}
                <div className="flex items-center gap-1 mt-1">
                  <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold font-mono uppercase ${
                    userProfile.subscriptionTier === "Enterprise" ? "bg-pink-500/10 text-pink-400 border border-pink-500/20" :
                    userProfile.subscriptionTier === "Pro" ? "bg-purple-500/10 text-purple-400 border border-purple-500/20" :
                    "bg-white/5 text-gray-400 border border-white/10"
                  }`}>
                    {userProfile.subscriptionTier}
                  </span>
                  
                  {userProfile.role === "admin" && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full font-bold font-mono uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-0.5">
                      Admin
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            {allItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`
                    w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide
                    transition-all duration-200 cursor-pointer text-left
                    ${isActive 
                      ? "bg-gradient-to-r from-purple-600 via-purple-600 to-pink-600 text-white shadow-md shadow-purple-500/15" 
                      : "text-slate-400 hover:text-white hover:bg-white/5"
                    }
                  `}
                >
                  <Icon className={`w-4 h-4 ${isActive ? "text-white animate-pulse" : "text-slate-400"}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer / Info / Logout */}
        <div className="p-6 border-t border-white/5 space-y-4">
          
          {/* API Limits Tracker */}
          {userProfile && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-[10px] text-gray-400 font-mono font-bold">
                <span>API LIMIT</span>
                <span>{userProfile.apiCallsUsed}/{userProfile.apiCallsLimit}</span>
              </div>
              <div className="w-full bg-[#12121A] rounded-full h-1.5 overflow-hidden border border-white/5">
                <div 
                  className="bg-gradient-to-r from-purple-500 to-pink-500 h-1.5 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min(100, (userProfile.apiCallsUsed / userProfile.apiCallsLimit) * 100)}%` }}
                ></div>
              </div>
            </div>
          )}

          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-xs font-semibold text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer text-left"
          >
            <LogOut className="w-4 h-4" />
            Log Out
          </button>
        </div>

      </div>

      {/* Overlay backdrop for mobile */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm lg:hidden z-25"
        ></div>
      )}
    </>
  );
}
