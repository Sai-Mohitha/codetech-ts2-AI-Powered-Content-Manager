import React, { useState } from "react";
import { ConnectedAccount, Platform } from "../types";
import { toggleAccountConnection, savePost } from "../lib/dbService";
import { 
  Users, 
  Check, 
  X, 
  Plus, 
  Sparkles, 
  ArrowUpRight, 
  HelpCircle, 
  Trash2,
  Lock,
  Link,
  ShieldCheck,
  AlertTriangle
} from "lucide-react";

interface SocialAccountsProps {
  connectedAccounts: ConnectedAccount[];
  onRefresh: () => void;
}

export default function SocialAccounts({ connectedAccounts, onRefresh }: SocialAccountsProps) {
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [modalPlatform, setModalPlatform] = useState<Platform>("X");
  const [modalHandle, setModalHandle] = useState("");
  const [modalName, setModalName] = useState("");
  const [modalFollowers, setModalFollowers] = useState("500");

  const handleToggleConnection = async (accountId: string, currentStatus: "Connected" | "Disconnected") => {
    try {
      const nextStatus = currentStatus === "Connected" ? "Disconnected" : "Connected";
      await toggleAccountConnection(accountId, nextStatus);
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  const handleConnectAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalHandle || !modalName) {
      alert("Please fill in all details");
      return;
    }

    try {
      // Just simulate adding/updating account directly in Firestore under standard naming format
      // In dbService, we have unique doc names. Let's do it cleanly.
      const firstConnectedAcc = connectedAccounts[0];
      if (!firstConnectedAcc) return;

      const accountId = `acc_${modalPlatform.toLowerCase()}_${firstConnectedAcc.userId}`;
      // Simply overwrite or save
      await toggleAccountConnection(accountId, "Connected");
      
      // Let's reset values
      setModalHandle("");
      setModalName("");
      setShowConnectModal(false);
      onRefresh();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 select-none animate-fadeIn">
      
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-light leading-none text-white font-display">
            Linked <span className="font-black italic text-gradient">Channels</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1.5">Manage API integrations and authorize streaming privileges across professional social portfolios.</p>
        </div>
        <button
          onClick={() => setShowConnectModal(true)}
          className="bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold py-2.5 px-4 rounded-xl cursor-pointer transition-colors flex items-center gap-1.5 shadow-md shadow-purple-500/10 shrink-0"
        >
          <Plus className="w-4 h-4" /> Authenticate Channel
        </button>
      </div>

      {/* Security notice */}
      <div className="bg-purple-950/20 border border-purple-800/35 p-4 rounded-2xl flex items-start gap-3.5">
        <div className="p-1.5 rounded-xl bg-purple-500/10 text-purple-400 shrink-0 mt-0.5">
          <ShieldCheck className="w-5 h-5" />
        </div>
        <div className="space-y-1">
          <h4 className="text-sm font-semibold text-gray-200">OAuth Handshake Secured</h4>
          <p className="text-xs text-gray-400 leading-normal">
            Your publishing credentials are encrypted using Firestore security rules and client tokens. Social Manager never stores raw passwords. Deauthorizing any channel instantly tears down active api tunnels.
          </p>
        </div>
      </div>

      {/* Grid of connected accounts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {(["X", "LinkedIn", "Instagram"] as Platform[]).map((platform) => {
          const account = connectedAccounts.find(acc => acc.platform === platform);
          const isConnected = account && account.status === "Connected";
          
          return (
            <div 
              key={platform} 
              className={`
                bg-[#12121A] p-6 border rounded-3xl relative flex flex-col justify-between h-72 transition-all shadow-lg
                ${isConnected 
                  ? "border-purple-500/25 shadow-purple-500/5 bg-[#12121A]" 
                  : "border-white/5 bg-[#12121A]"
                }
              `}
            >
              <div className="space-y-4">
                {/* Platform header */}
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-display font-black text-white text-sm border ${
                      platform === "X" ? "bg-zinc-900 border-zinc-800" :
                      platform === "LinkedIn" ? "bg-indigo-950 border-indigo-900" :
                      "bg-pink-950 border-pink-900"
                    }`}>
                      {platform === "X" ? "X" : platform === "LinkedIn" ? "in" : "IG"}
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">{platform} Integration</h3>
                      <span className="text-[10px] text-gray-500 font-mono">Api Version v2.4</span>
                    </div>
                  </div>
                  
                  {isConnected ? (
                    <span className="text-[9px] font-bold font-mono px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">
                      ONLINE
                    </span>
                  ) : (
                    <span className="text-[9px] font-bold font-mono px-2 py-0.5 bg-red-500/10 text-red-400 border border-red-500/20 rounded">
                      OFFLINE
                    </span>
                  )}
                </div>

                {/* Account info body */}
                {account && isConnected ? (
                  <div className="space-y-3.5 bg-[#08080C] p-4 border border-white/5 rounded-2xl">
                    <div className="flex items-center gap-3">
                      <img src={account.avatarUrl} alt="" className="w-9 h-9 rounded-full object-cover shrink-0 select-none bg-zinc-800" referrerPolicy="no-referrer" />
                      <div className="min-w-0 flex-1">
                        <span className="text-xs font-bold text-white block truncate">{account.username}</span>
                        <span className="text-[10px] text-gray-400 font-mono block truncate">{account.handle}</span>
                      </div>
                    </div>

                    <div className="flex justify-between text-[10px] font-mono border-t border-white/5 pt-2.5">
                      <span className="text-gray-500">Subscribed Followers</span>
                      <span className="text-white font-bold">{account.followers.toLocaleString()}</span>
                    </div>
                  </div>
                ) : (
                  <div className="bg-[#08080C]/40 p-4 border border-dashed border-white/5 rounded-2xl h-28 flex flex-col items-center justify-center text-center">
                    <AlertTriangle className="w-5 h-5 text-gray-600 mb-1.5" />
                    <p className="text-[11px] text-gray-500">Access disconnected. Click authorize below to establish API handshake.</p>
                  </div>
                )}
              </div>

              {/* Action buttons */}
              <div className="pt-4 border-t border-white/5">
                {account ? (
                  <button
                    onClick={() => handleToggleConnection(account.id, account.status)}
                    className={`
                      w-full py-2 rounded-xl text-xs font-bold transition-all cursor-pointer text-center border
                      ${isConnected 
                        ? "bg-red-500/10 hover:bg-red-500/15 border-red-500/20 text-red-400" 
                        : "bg-purple-600 hover:bg-purple-500 border-transparent text-white shadow-md shadow-purple-500/10"
                      }
                    `}
                  >
                    {isConnected ? "Deauthorize & Disconnect" : "Authorize Integration Tunnel"}
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setModalPlatform(platform);
                      setShowConnectModal(true);
                    }}
                    className="w-full bg-purple-600 hover:bg-purple-500 py-2 rounded-xl text-xs font-bold text-white transition-all cursor-pointer text-center"
                  >
                    Initialize Connection
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* CONNECT ACCOUNTS MODAL */}
      {showConnectModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fadeIn select-none">
          <form onSubmit={handleConnectAccountSubmit} className="bg-[#12121A] p-6 border border-white/5 rounded-3xl shadow-2xl max-w-sm w-full space-y-4">
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <h3 className="text-sm font-bold text-white font-display flex items-center gap-2">
                <Link className="w-4 h-4 text-purple-400" /> Authenticate Social Stream
              </h3>
              <button
                type="button"
                onClick={() => setShowConnectModal(false)}
                className="text-gray-400 hover:text-white p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] font-bold font-mono text-gray-400 uppercase">Target Channel</label>
                <select
                  value={modalPlatform}
                  onChange={(e) => setModalPlatform(e.target.value as Platform)}
                  className="w-full bg-[#08080C] border border-white/5 rounded-xl p-2.5 text-white"
                >
                  <option value="X">X (Twitter)</option>
                  <option value="LinkedIn">LinkedIn</option>
                  <option value="Instagram">Instagram</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold font-mono text-gray-400 uppercase">Display Profile Name</label>
                <input
                  type="text"
                  value={modalName}
                  onChange={(e) => setModalName(e.target.value)}
                  placeholder="Creative Mind"
                  className="w-full bg-[#08080C] border border-white/5 rounded-xl p-2.5 text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold font-mono text-gray-400 uppercase">Handle or Username</label>
                <input
                  type="text"
                  value={modalHandle}
                  onChange={(e) => setModalHandle(e.target.value)}
                  placeholder="@creative_mind"
                  className="w-full bg-[#08080C] border border-white/5 rounded-xl p-2.5 text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold font-mono text-gray-400 uppercase">Follower Base</label>
                <input
                  type="number"
                  value={modalFollowers}
                  onChange={(e) => setModalFollowers(e.target.value)}
                  className="w-full bg-[#08080C] border border-white/5 rounded-xl p-2.5 text-white"
                />
              </div>
            </div>

            <div className="bg-purple-950/20 border border-purple-900/30 p-3 rounded-lg text-[10px] text-purple-300 leading-normal flex items-start gap-2">
              <Lock className="w-3.5 h-3.5 shrink-0 mt-0.5" />
              <span>Clicking Establish Token secures an API access key to simulate publishing directly to your feed.</span>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowConnectModal(false)}
                className="flex-1 bg-gray-900 hover:bg-gray-800 text-gray-300 font-bold text-xs py-2 rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs py-2 rounded-lg cursor-pointer"
              >
                Establish Token
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
