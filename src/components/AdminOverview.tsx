import React, { useEffect, useState } from "react";
import { UserProfile, APILog } from "../types";
import { getAllUsers, getAllAPILogs, updateUserSubscription } from "../lib/dbService";
import { 
  ShieldCheck, 
  Users, 
  Terminal, 
  Cpu, 
  Activity, 
  Clock, 
  UserCog, 
  Sparkles, 
  Check, 
  Globe, 
  TrendingUp, 
  DollarSign 
} from "lucide-react";

export default function AdminOverview() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [logs, setLogs] = useState<APILog[]>([]);
  const [loading, setLoading] = useState(true);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const allUsers = await getAllUsers();
      const allLogs = await getAllAPILogs();
      setUsers(allUsers);
      setLogs(allLogs);
    } catch (err) {
      console.error("Error loading admin overview data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdateSubscription = async (uid: string, nextTier: "Free" | "Pro" | "Enterprise") => {
    try {
      setSuccessMsg(null);
      await updateUserSubscription(uid, nextTier);
      setSuccessMsg(`User subscription upgraded to ${nextTier} successfully.`);
      await loadData();
    } catch (err) {
      console.error(err);
    }
  };

  // Compile calculations
  const totalUsersCount = users.length;
  const totalApiCallsAllUsers = users.reduce((acc, u) => acc + (u.apiCallsUsed || 0), 0);
  const proUsersCount = users.filter(u => u.subscriptionTier === "Pro").length;
  const entUsersCount = users.filter(u => u.subscriptionTier === "Enterprise").length;
  
  // Calculate platform MRR estimate ($15/Pro, $99/Enterprise)
  const simulatedMRR = (proUsersCount * 15) + (entUsersCount * 99);

  return (
    <div className="space-y-6 select-none animate-fadeIn">
      
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-light leading-none text-white font-display flex items-center gap-2">
            <ShieldCheck className="w-8 h-8 text-purple-400" /> Admin <span className="font-black italic text-gradient">Console</span>
          </h1>
          <p className="text-xs text-gray-400 mt-1.5">Cross-platform telemetry, subscription management tiers, and serverless API proxy auditing.</p>
        </div>
        <button
          onClick={loadData}
          className="bg-[#08080C] hover:bg-white/5 border border-white/5 text-gray-300 text-xs font-bold py-2.5 px-4 rounded-xl cursor-pointer transition-all flex items-center gap-1.5"
        >
          <Activity className="w-4 h-4 text-purple-400" /> Refresh Telemetry
        </button>
      </div>

      {successMsg && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 rounded-xl text-xs flex items-center gap-2.5">
          <Check className="w-4.5 h-4.5 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* PLATFORM METRICS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        <div className="bg-[#12121A] border border-white/5 rounded-3xl p-5 flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <span className="text-[10px] font-bold font-mono text-gray-400 uppercase tracking-wider block">Global Platform Users</span>
            <span className="text-2xl font-extrabold text-white font-mono block">{totalUsersCount}</span>
            <span className="text-[9px] text-emerald-400 font-bold block">100% active state</span>
          </div>
          <div className="p-3 rounded-xl bg-purple-600/10 text-purple-400">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#12121A] border border-white/5 rounded-3xl p-5 flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <span className="text-[10px] font-bold font-mono text-gray-400 uppercase tracking-wider block">Aggregate API Loads</span>
            <span className="text-2xl font-extrabold text-white font-mono block">{totalApiCallsAllUsers}</span>
            <span className="text-[9px] text-purple-400 font-bold block">Gemini serverless cycles</span>
          </div>
          <div className="p-3 rounded-xl bg-indigo-600/10 text-indigo-400">
            <Cpu className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#12121A] border border-white/5 rounded-3xl p-5 flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <span className="text-[10px] font-bold font-mono text-gray-400 uppercase tracking-wider block">Active Pro Channels</span>
            <span className="text-2xl font-extrabold text-white font-mono block">{proUsersCount + entUsersCount}</span>
            <span className="text-[9px] text-emerald-400 font-bold block">Premium conversion tier</span>
          </div>
          <div className="p-3 rounded-xl bg-pink-600/10 text-pink-400">
            <Globe className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#12121A] border border-white/5 rounded-3xl p-5 flex items-center justify-between shadow-lg">
          <div className="space-y-1">
            <span className="text-[10px] font-bold font-mono text-gray-400 uppercase tracking-wider block">Simulated Monthly MRR</span>
            <span className="text-2xl font-extrabold text-emerald-400 font-mono block">${simulatedMRR}</span>
            <span className="text-[9px] text-gray-400 block font-mono">Based on active plans</span>
          </div>
          <div className="p-3 rounded-xl bg-emerald-600/10 text-emerald-400">
            <DollarSign className="w-5 h-5" />
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        
        {/* SUBSCRIPTION MANAGEMENT TABS (Col span 7) */}
        <div className="xl:col-span-7 space-y-4">
          <div className="bg-[#12121A] border border-white/5 rounded-3xl p-5 shadow-xl space-y-4">
            <div className="border-b border-white/5 pb-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <UserCog className="w-4 h-4 text-purple-400" /> Subscription &amp; Limit Matrix
                </h3>
                <p className="text-[11px] text-gray-400 mt-0.5">Edit subscription tiers and review individual server request usage.</p>
              </div>
            </div>

            {loading ? (
              <div className="py-12 text-center text-xs text-gray-500 font-mono">
                Loading database schemas...
              </div>
            ) : users.length === 0 ? (
              <div className="py-12 text-center text-xs text-gray-500">
                No active users registered on the node.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead>
                    <tr className="border-b border-white/5 text-gray-500 uppercase tracking-wider text-[10px] font-bold">
                      <th className="py-2.5">User</th>
                      <th className="py-2.5">Tier Plan</th>
                      <th className="py-2.5">AI Requests</th>
                      <th className="py-2.5 text-right">Adjust Tier</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {users.map((u) => (
                      <tr key={u.uid} className="hover:bg-white/5">
                        <td className="py-3 pr-3">
                          <span className="font-bold text-gray-200 block truncate max-w-[150px]">{u.displayName}</span>
                          <span className="text-[10px] text-gray-500 block truncate max-w-[150px]">{u.email}</span>
                        </td>
                        <td className="py-3">
                          <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                            u.subscriptionTier === "Enterprise" ? "bg-pink-500/10 text-pink-400 border border-pink-500/20" :
                            u.subscriptionTier === "Pro" ? "bg-purple-500/10 text-purple-400 border border-purple-500/20" :
                            "bg-white/5 text-gray-400 border border-white/10"
                          }`}>
                            {u.subscriptionTier}
                          </span>
                        </td>
                        <td className="py-3">
                          <span className="text-gray-300 font-bold">{u.apiCallsUsed}</span>
                          <span className="text-gray-500"> / {u.apiCallsLimit}</span>
                        </td>
                        <td className="py-3 text-right">
                          <div className="inline-flex gap-1 bg-[#08080C] p-1 rounded-xl border border-white/5">
                            {(["Free", "Pro", "Enterprise"] as const).map((tier) => (
                              <button
                                key={tier}
                                onClick={() => handleUpdateSubscription(u.uid, tier)}
                                className={`
                                  px-2 py-1 rounded text-[9px] font-bold cursor-pointer transition-colors
                                  ${u.subscriptionTier === tier 
                                    ? "bg-purple-600 text-white" 
                                    : "bg-transparent text-gray-400 hover:text-gray-200"
                                  }
                                `}
                              >
                                {tier.substring(0, 3)}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

          </div>
        </div>

        {/* API TRANSACTION LOG TIMELINE (Col span 5) */}
        <div className="xl:col-span-5 space-y-4">
          <div className="bg-[#12121A] border border-white/5 rounded-3xl p-5 shadow-xl space-y-4 min-h-[400px]">
            <div className="border-b border-white/5 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-purple-400" /> Platform API Proxy Logs
              </h3>
              <p className="text-[11px] text-gray-400 mt-0.5">Audit log of real-time serverless AI request handshakes.</p>
            </div>

            {loading ? (
              <div className="py-12 text-center text-xs text-gray-500 font-mono">
                Streaming live sockets...
              </div>
            ) : logs.length === 0 ? (
              <div className="py-12 text-center text-xs text-gray-500 font-mono">
                No api transaction events.
              </div>
            ) : (
              <div className="space-y-3 font-mono text-[10px] max-h-96 overflow-y-auto pr-1">
                {logs.map((log) => (
                  <div key={log.id} className="p-2.5 bg-[#08080C] border border-white/5 rounded-2xl space-y-1">
                    <div className="flex justify-between items-center text-gray-500">
                      <span className="truncate max-w-[150px] font-bold text-purple-400">{log.userEmail}</span>
                      <span className="text-[9px]">{new Date(log.timestamp).toLocaleTimeString()}</span>
                    </div>
                    <div className="flex justify-between items-center font-mono">
                      <span className="text-gray-300 font-bold">{log.endpoint}</span>
                      <span className="text-[9px] px-1 py-0.2 bg-emerald-500/10 text-emerald-400 rounded">200 OK</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

          </div>
        </div>

      </div>

    </div>
  );
}
