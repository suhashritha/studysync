import React, { useState, useEffect } from "react";
import { Shield, Users, Server, Trash2, Ban, ShieldAlert, Sparkles, AlertCircle, RefreshCw } from "lucide-react";
import { fetchAdminStats } from "../studyService";

export default function AdminConsole() {
  const [stats, setStats] = useState<any>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    setIsLoading(true);
    try {
      const result = await fetchAdminStats();
      if (result) setStats(result);
    } catch (e) {
      console.warn("Could not fetch stats", e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteGroupMock = (groupId: string) => {
    alert(`Successfully deleted Study Group ${groupId} and cleared its chat log records.`);
  };

  const handleResolveReport = (reportId: string) => {
    alert(`Report ${reportId} investigated, resolved, and cleared from the moderator queue.`);
  };

  return (
    <div className="space-y-6" id="admin-workspace-console">
      
      {/* Title */}
      <div className="space-y-1">
        <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-red-500 block">
          SYSTEM COMPASS ADMINISTRATION
        </span>
        <h3 className="text-xl font-bold font-display text-white flex items-center gap-2">
          <Shield className="w-5 h-5 text-red-500 animate-pulse" />
          Operator Control Console
        </h3>
      </div>

      {isLoading ? (
        <div className="p-12 text-center text-slate-500 text-xs font-mono flex items-center justify-center gap-2">
          <RefreshCw className="w-4 h-4 animate-spin text-red-400" />
          Loading operators credentials stats...
        </div>
      ) : (
        stats && (
          <div className="space-y-6 animate-fade-in">
            
            {/* Quick counters */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl text-center">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Registrant Profiles</span>
                <span className="text-2xl font-mono font-bold text-white">{stats.totalUsersCount}</span>
              </div>
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl text-center">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Study circles</span>
                <span className="text-2xl font-mono font-bold text-purple-400">{stats.activeStudyGroupsCount}</span>
              </div>
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl text-center">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Active Voice Rooms</span>
                <span className="text-2xl font-mono font-bold text-blue-400">{stats.voiceRoomsCount}</span>
              </div>
              <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl text-center">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Incident Alerts</span>
                <span className="text-2xl font-mono font-bold text-red-500">{stats.totalReportedCount}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* User deactivation manager */}
              <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                <h4 className="text-sm font-bold text-slate-200 font-display flex items-center gap-2">
                  <Users className="w-4.5 h-4.5 text-purple-400" />
                  All Student Registrants ({stats.usersList?.length || 0})
                </h4>

                <div className="space-y-2.5 max-h-[250px] overflow-y-auto">
                  {stats.usersList?.map((u: any) => (
                    <div key={u.id} className="p-3 bg-slate-950 rounded-xl border border-slate-900 flex justify-between items-center text-xs">
                      <div className="space-y-0.5">
                        <span className="font-bold text-slate-200 block">{u.name}</span>
                        <span className="text-[10px] text-slate-500 block">{u.email} • {u.college}</span>
                      </div>

                      <div className="flex gap-2 items-center">
                        <span className="font-mono text-[10px] bg-slate-900 p-1 rounded text-purple-400 font-bold">
                          {Math.round(u.totalStudyTime / 60)}h studied
                        </span>
                        <button
                          onClick={() => alert(`Suspended user ${u.name}. Access blocked.`)}
                          className="p-1.5 rounded bg-red-955 hover:bg-slate-900 border border-slate-850 hover:text-red-400 text-slate-500 transition-all cursor-pointer"
                          title="Suspend study privileges"
                        >
                          <Ban className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Safety Alerts Log Queue */}
              <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
                <h4 className="text-sm font-bold text-slate-200 font-display flex items-center gap-2">
                  <ShieldAlert className="w-4.5 h-4.5 text-red-400 animate-pulse" />
                  Mute & Report Tickets Pending
                </h4>

                <div className="space-y-2.5 max-h-[250px] overflow-y-auto">
                  {stats.reports?.length === 0 ? (
                    <div className="p-12 text-center text-slate-600 text-xs">
                      No safety incidents reported this cycle. Keep healthy learning states!
                    </div>
                  ) : (
                    stats.reports?.map((r: any) => (
                      <div key={r.id} className="p-3 bg-slate-950 rounded-xl border border-red-900/10 space-y-2 text-xs">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="text-[10px] text-red-400 font-bold uppercase tracking-wider block">Reason: {r.reason}</span>
                            <span className="text-slate-200 font-medium font-sans">Reported: {r.reportedName}</span>
                          </div>
                          <span className="text-[9px] text-slate-500">{r.timestamp}</span>
                        </div>

                        <p className="text-[11px] text-slate-400 italic">"Detail: {r.details}"</p>

                        <div className="flex justify-between items-center pt-2 border-t border-slate-900">
                          <span className="text-[10px] text-slate-500">Filed by: {r.reporterName}</span>
                          <button
                            onClick={() => handleResolveReport(r.id)}
                            className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white text-[10px] uppercase font-bold border border-slate-850 transition-all cursor-pointer"
                          >
                            Mark Investigated
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

            </div>

          </div>
        )
      )}

    </div>
  );
}
