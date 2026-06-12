import React, { useState } from "react";
import { Trophy, Target, Award, Shield, Medal, Star, Sparkles, TrendingUp } from "lucide-react";
import { User } from "../types";

interface LeaderboardPanelProps {
  currentUser: User | null;
}

// Global mockup student profiles
const MOCK_LEADERBOARD_PROFILES = [
  { rank: 1, name: "Priya Sharma", college: "IIT Bombay", hours: 136, focusScore: 95, streak: 22, avatar: "PS", badge: "Consistent Master" },
  { rank: 2, name: "Alex Rivera", college: "Stanford University", hours: 90, focusScore: 92, streak: 15, avatar: "AR", badge: "First Session" },
  { rank: 3, name: "Jessica Taylor", college: "Oxford", hours: 82, focusScore: 91, streak: 18, avatar: "JT", badge: "Consistent Master" },
  { rank: 4, name: "Elena Rostova", college: "MIT", hours: 51, focusScore: 88, streak: 8, avatar: "ER", badge: "Focused Learner" },
  { rank: 5, name: "Michael Chang", college: "Tsinghua", hours: 48, focusScore: 86, streak: 12, avatar: "MC", badge: "First Session" },
  { rank: 6, name: "Marcus Chen", college: "Berkeley", hours: 23, focusScore: 85, streak: 4, avatar: "MC", badge: "First Session" }
];

export default function LeaderboardPanel({ currentUser }: LeaderboardPanelProps) {
  const [scope, setScope] = useState<"global" | "friends" | "group">("global");
  const [metric, setMetric] = useState<"hours" | "focus" | "streak">("hours");

  // Adjust hours or rankings depending on current user modifications
  let mergedRankings = [...MOCK_LEADERBOARD_PROFILES];
  const userProfileInList = mergedRankings.find((r) => r.name === (currentUser?.name || "Alex Rivera"));
  if (userProfileInList && currentUser) {
    userProfileInList.hours = Math.round(currentUser.totalStudyTime / 60) || 90;
    userProfileInList.streak = currentUser.streak;
    userProfileInList.focusScore = currentUser.focusScore;
  }

  // Sort rankings depending on metrics selection
  if (metric === "hours") {
    mergedRankings.sort((a, b) => b.hours - a.hours);
  } else if (metric === "focus") {
    mergedRankings.sort((a, b) => b.focusScore - a.focusScore);
  } else {
    mergedRankings.sort((a, b) => b.streak - a.streak);
  }

  // Assign updated ranks
  mergedRankings = mergedRankings.map((entity, index) => ({
    ...entity,
    rank: index + 1,
  }));

  // Podiums placement references (1st, 2nd, 3rd)
  const podiumTop3 = mergedRankings.slice(0, 3);
  const remainingRanks = mergedRankings.slice(3);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="leaderboard-workspace">
      
      {/* Podiums Visual Spotlight (Left - 5 Cols) */}
      <div className="lg:col-span-5 p-5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col justify-between space-y-6">
        
        <div className="space-y-1">
          <span className="text-[9px] font-mono tracking-widest font-bold uppercase text-purple-400">
            COMPETENCY PLATFORM
          </span>
          <h3 className="text-lg font-bold font-display text-slate-100 flex items-center gap-1.5">
            <Trophy className="w-5 h-5 text-yellow-400 animate-pulse" />
            Top Consistent Podiums
          </h3>
          <p className="text-[11px] text-slate-500 leading-normal">
            Weekly consistency rankings based on verified logged study minutes, active Pomodoro sessions, and Focus scores.
          </p>
        </div>

        {/* Podium visualization blocks */}
        <div className="flex justify-center items-end bg-slate-950/40 p-4 border border-slate-850/60 rounded-xl relative h-[220px]">
          
          {/* Sparkles details */}
          <Sparkles className="absolute top-4 left-6 w-5 h-5 text-yellow-400 rotate-12 pointer-events-none" />

          {/* 2nd Place */}
          {podiumTop3[1] && (
            <div className="flex flex-col items-center space-y-2 w-1/3">
              <span className="text-xl">🥈</span>
              <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-xs text-slate-300">
                {podiumTop3[1].avatar}
              </div>
              <span className="text-[10px] font-semibold text-slate-300 truncate max-w-[80px]">{podiumTop3[1].name.split(" ")[0]}</span>
              <div className="h-16 w-full bg-slate-800 rounded-t-lg flex flex-col items-center justify-center border border-slate-700/40 select-none">
                <span className="text-xs font-bold text-slate-400">Rank 2</span>
                <span className="text-[9px] font-mono font-medium text-slate-400">
                  {metric === "hours" ? `${podiumTop3[1].hours}h` : metric === "focus" ? `${podiumTop3[1].focusScore}%` : `${podiumTop3[1].streak}d`}
                </span>
              </div>
            </div>
          )}

          {/* 1st Place */}
          {podiumTop3[0] && (
            <div className="flex flex-col items-center space-y-2 w-1/3 z-10 -translate-y-4">
              <span className="text-2xl animate-bounce">👑</span>
              <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-yellow-500 to-amber-400 p-0.5 shadow-lg">
                <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center font-bold text-xs text-yellow-400">
                  {podiumTop3[0].avatar}
                </div>
              </div>
              <span className="text-xs font-bold text-yellow-400 truncate max-w-[90px]">{podiumTop3[0].name.split(" ")[0]}</span>
              <div className="h-24 w-full bg-yellow-500/10 rounded-t-lg flex flex-col items-center justify-center border border-yellow-500/30 select-none">
                <span className="text-xs font-bold text-yellow-400">Rank 1</span>
                <span className="text-[10px] font-mono font-extrabold text-yellow-300">
                  {metric === "hours" ? `${podiumTop3[0].hours}h` : metric === "focus" ? `${podiumTop3[0].focusScore}%` : `${podiumTop3[0].streak}d`}
                </span>
              </div>
            </div>
          )}

          {/* 3rd Place */}
          {podiumTop3[2] && (
            <div className="flex flex-col items-center space-y-2 w-1/3">
              <span className="text-lg">🥉</span>
              <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-750 flex items-center justify-center font-bold text-xs text-amber-600">
                {podiumTop3[2].avatar}
              </div>
              <span className="text-[10px] font-semibold text-slate-300 truncate max-w-[80px]">{podiumTop3[2].name.split(" ")[0]}</span>
              <div className="h-12 w-full bg-slate-850 rounded-t-lg flex flex-col items-center justify-center border border-slate-800/40 select-none">
                <span className="text-xs font-bold text-slate-500">Rank 3</span>
                <span className="text-[9px] font-mono text-slate-500">
                  {metric === "hours" ? `${podiumTop3[2].hours}h` : metric === "focus" ? `${podiumTop3[2].focusScore}%` : `${podiumTop3[2].streak}d`}
                </span>
              </div>
            </div>
          )}

        </div>

        {/* Personalized Rank Indicator card */}
        <div className="p-4 rounded-xl bg-purple-950/20 border border-purple-900/30 font-sans text-xs text-slate-300 flex justify-between items-center">
          <div className="space-y-0.5">
            <span className="font-bold text-slate-100 block">Your Current Placement</span>
            <p className="text-[11px] text-slate-400">Log 2 hours more to surpass PRIYA SHARMA!</p>
          </div>
          <span className="font-mono text-base font-extrabold text-purple-400">Rank #2</span>
        </div>

      </div>

      {/* List Rankings (Right - 7 Cols) */}
      <div className="lg:col-span-7 bg-slate-950 p-5 border border-slate-900 rounded-2xl flex flex-col justify-between space-y-4">
        
        {/* Controls toggles */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
          
          <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-850 w-fit">
            {["global", "friends", "group"].map((item) => (
              <button
                key={item}
                onClick={() => setScope(item as any)}
                className={`text-[10px] px-3 py-1.5 rounded-lg transition-all font-semibold uppercase tracking-wider cursor-pointer ${
                  scope === item ? "bg-purple-600 text-white" : "text-slate-500 hover:text-slate-300"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-850 w-fit">
            {["hours", "focus", "streak"].map((item) => (
              <button
                key={item}
                onClick={() => setMetric(item as any)}
                className={`text-[10px] px-2.5 py-1.5 rounded-lg transition-all font-semibold uppercase tracking-wider cursor-pointer ${
                  metric === item ? "bg-blue-600 text-white" : "text-slate-500 hover:text-slate-300"
                }`}
              >
                {item === "hours" ? "Hours Studied" : item === "focus" ? "Focus Score %" : "Streak days"}
              </button>
            ))}
          </div>

        </div>

        {/* List of profiles */}
        <div className="space-y-2 max-h-[360px] overflow-y-auto">
          {mergedRankings.map((member) => {
            const isMe = member.name === (currentUser?.name || "Alex Rivera");

            return (
              <div
                key={member.name}
                className={`p-3 rounded-xl border flex items-center justify-between gap-4 font-sans transition-all ${
                  isMe
                    ? "bg-purple-950/20 border-purple-900/60 shadow-inner"
                    : "bg-slate-900/60 border-slate-850/60 hover:border-slate-800"
                }`}
              >
                {/* Placement Rank and details */}
                <div className="flex items-center gap-3">
                  <span className={`w-6 text-center font-mono text-xs font-bold ${member.rank <= 3 ? "text-yellow-400 font-extrabold" : "text-slate-500"}`}>
                    #{member.rank}
                  </span>

                  <div className="w-8 h-8 rounded-full bg-slate-950 border border-slate-800 flex items-center justify-center font-bold text-xs text-slate-300">
                    {member.avatar}
                  </div>

                  <div className="space-y-0.5">
                    <h5 className="text-xs font-bold text-slate-200">
                      {member.name}
                      {isMe && <span className="ml-1.5 text-[9px] bg-purple-900/40 text-purple-300 px-1.5 py-0.5 rounded">You</span>}
                    </h5>
                    <span className="text-[10px] text-slate-500 block leading-tight">
                      {member.college} • {member.badge}
                    </span>
                  </div>
                </div>

                {/* Score value display depending on selected metric */}
                <div className="text-right">
                  <span className="font-mono text-xs font-bold text-slate-100">
                    {metric === "hours" ? (
                      <span className="text-purple-400 font-mono font-medium">{member.hours} hours Studied</span>
                    ) : metric === "focus" ? (
                      <span className="text-blue-400 font-mono font-medium">{member.focusScore}% Focus</span>
                    ) : (
                      <span className="text-orange-400 font-mono font-medium">{member.streak} Days 🔥</span>
                    )}
                  </span>
                </div>

              </div>
            );
          })}
        </div>

        {/* Competitive warning notice */}
        <div className="p-3 text-center text-[10px] text-slate-600 font-mono uppercase tracking-wider block border-t border-slate-900">
          🟢 Rankings update in real time with active study logs. Stay consistent!
        </div>

      </div>

    </div>
  );
}
