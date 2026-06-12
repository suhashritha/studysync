import React, { useState } from "react";
import { Award, Trophy, Star, Sparkles, CheckCircle2, Lock, Flame, ShieldAlert, Heart } from "lucide-react";
import { User } from "../types";
import { motion, AnimatePresence } from "motion/react";

interface RewardsBadgesProps {
  currentUser: User | null;
  onThemeUnlocked?: (themeId: string) => void;
}

const MILESTONES_LIST = [
  {
    id: "First Session",
    title: "Break the Inertia",
    requirement: "Complete your first focused study session.",
    rewardTheme: "emerald",
    desc: "You entered the Study Cabin and successfully completed a Pomodoro run.",
    badgeIcon: "🌱",
  },
  {
    id: "5 Hours Studied",
    title: "Deep Focus Novice",
    requirement: "Log at least 300 minutes (5 hours) of cumulative study.",
    rewardTheme: "abyss",
    desc: "Your cognitive consistency index begins to compound.",
    badgeIcon: "🔥",
  },
  {
    id: "10 Days Consistent",
    title: "Habitual Master",
    requirement: "Achieve a Study Sync Streak of 10 consecutive daily logs.",
    rewardTheme: "cosmic",
    desc: "Consistency flattening your memory curves. Excellent job!",
    badgeIcon: "🧠",
  },
  {
    id: "Fifty Hours Club",
    title: "Elite Workhorse",
    requirement: "Surpass 3,000 minutes (50 hours) of focused study.",
    rewardTheme: "gold_luxe",
    desc: "You have entered the top tier of international academic consistency.",
    badgeIcon: "🏆",
  },
  {
    id: "100 Hours Studied",
    title: "Grand scholar",
    requirement: "Surpass 6,000 minutes (100 hours) of cumulative focus.",
    rewardTheme: "nebula",
    desc: "Absolute dedication block. Legend level achieved.",
    badgeIcon: "👑",
  }
];

export default function RewardsBadges({ currentUser, onThemeUnlocked }: RewardsBadgesProps) {
  const [activeTab, setActiveTab] = useState<"achievements" | "themes">("achievements");
  const [selectedThemeId, setSelectedThemeId] = useState<string>("default");

  // Custom simulation particles for confetti
  const [particles, setParticles] = useState<any[]>([]);

  const handleConfettiSim = () => {
    // Generate 50 floating colorful particles
    const randomParticles = Array.from({ length: 45 }, (_, i) => ({
      id: i,
      left: Math.random() * 100, // percentage
      top: -10,
      size: Math.random() * 12 + 6,
      color: ["#a855f7", "#ec4899", "#3b82f6", "#10b981", "#fbbf24"][Math.floor(Math.random() * 5)],
      delay: Math.random()*2,
      duration: Math.random() * 3 + 2,
    }));
    
    setParticles(randomParticles);
    
    // Auto-remove particles after 5s
    setTimeout(() => {
      setParticles([]);
    }, 6000);
  };

  const unlockedCount = MILESTONES_LIST.filter((item) => currentUser?.badges.includes(item.id)).length;

  return (
    <div className="space-y-6" id="gamification-rewards-workspace">
      
      {/* Absolute floating confetti elements */}
      {particles.length > 0 && (
        <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
          {particles.map((p) => (
            <div
              key={p.id}
              className="absolute rounded-full animate-bounce"
              style={{
                left: `${p.left}%`,
                top: `${p.top}px`,
                width: `${p.size}px`,
                height: `${p.size}px`,
                backgroundColor: p.color,
                boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1)",
                animation: `drift-down ${p.duration}s linear ${p.delay}s forwards`,
              }}
            />
          ))}

          <style>{`
            @keyframes drift-down {
              0% {
                transform: translateY(-20px) rotate(0deg);
                opacity: 1;
              }
              100% {
                transform: translateY(110vh) rotate(360deg);
                opacity: 0;
              }
            }
          `}</style>
        </div>
      )}

      {/* Rewards Overview summary Card */}
      <div className="p-6 rounded-2xl bg-gradient-to-tr from-purple-950/20 via-slate-900 to-blue-950/20 border border-slate-800 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="space-y-2 text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-yellow-500/10 border border-yellow-500/20 text-yellow-300 text-[10px] font-bold uppercase tracking-wider font-mono">
            <Trophy className="w-3.5 h-3.5" />
            Consistency Score: Top 10% Learner
          </div>
          <h3 className="text-2xl font-bold font-display text-white">
            Level up with StudySync Badges
          </h3>
          <p className="text-slate-400 text-xs max-w-xl leading-relaxed">
            Unlocking badges earns you premium background skins and study perks. Finish focused sessions regularly to sustain your daily streaks!
          </p>
        </div>

        {/* Level metrics visualizer */}
        <div className="flex items-center gap-4 bg-slate-950 py-3 px-5 rounded-2xl border border-slate-850">
          <div className="relative flex items-center justify-center">
            {/* Simple Circular gauge */}
            <div className="w-16 h-16 rounded-full border-4 border-slate-850 border-t-purple-500 flex items-center justify-center text-lg font-mono font-bold text-white">
              {unlockedCount} / {MILESTONES_LIST.length}
            </div>
          </div>
          <div className="space-y-0.5">
            <span className="text-[10px] text-slate-500 font-bold uppercase font-mono block">Unlocks</span>
            <span className="text-xs font-bold text-slate-200">Consistency Badges</span>
            <button
              onClick={handleConfettiSim}
              className="text-[10px] text-purple-400 hover:text-white font-mono block transition-all underline cursor-pointer"
            >
              Trigger Celebration! 🎉
            </button>
          </div>
        </div>
      </div>

      {/* Selector layout tabs */}
      <div className="flex gap-4 border-b border-slate-900">
        <button
          onClick={() => setActiveTab("achievements")}
          className={`pb-3 text-xs uppercase tracking-wider font-bold transition-all relative cursor-pointer ${
            activeTab === "achievements" ? "text-purple-400 font-semibold" : "text-slate-500 hover:text-slate-300"
          }`}
        >
          🏆 Achievement Badges
          {activeTab === "achievements" && (
            <motion.div layoutId="rewards-tab-line" className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-500" />
          )}
        </button>

        <button
          onClick={() => setActiveTab("themes")}
          className={`pb-3 text-xs uppercase tracking-wider font-bold transition-all relative cursor-pointer ${
            activeTab === "themes" ? "text-purple-400 font-semibold" : "text-slate-500 hover:text-slate-300"
          }`}
        >
          🎨 Unlockable Ambient Themes
          {activeTab === "themes" && (
            <motion.div layoutId="rewards-tab-line" className="absolute bottom-0 left-0 right-0 h-0.5 bg-purple-500" />
          )}
        </button>
      </div>

      {activeTab === "achievements" ? (
        /* Achievements Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {MILESTONES_LIST.map((mile) => {
            const isUnlocked = currentUser?.badges.includes(mile.id) || false;

            return (
              <div
                key={mile.id}
                className={`p-5 rounded-xl border transition-all relative flex flex-col justify-between overflow-hidden ${
                  isUnlocked
                    ? "bg-slate-900 border-purple-900/40 hover:border-purple-600/40"
                    : "bg-slate-900/60 border-slate-950/80 grayscale opacity-60"
                }`}
              >
                {/* Visual sparkles for unlocked cards */}
                {isUnlocked && (
                  <Sparkles className="absolute top-3 right-3 w-4 h-4 text-purple-400 opacity-60 pointer-events-none" />
                )}

                <div className="space-y-3">
                  <div className="w-12 h-12 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-center text-2xl shadow">
                    {mile.badgeIcon}
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-purple-400 font-mono font-bold tracking-wide">
                      {isUnlocked ? "✅ Achievement Unlocked" : "🔒 Achievement Locked"}
                    </span>
                    <h4 className="text-base font-bold text-slate-100 font-display">
                      {mile.title}
                    </h4>
                  </div>

                  <p className="text-xs text-slate-400 font-sans leading-relaxed">
                    {mile.requirement}
                  </p>
                </div>

                <div className="pt-3.5 mt-3.5 border-t border-slate-950 text-[10px] text-slate-500 font-mono">
                  <span>{mile.desc}</span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* Premium background skins */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { id: "default", name: "🌌 Space Abyss (Slate CSS)", requirement: "Free preset for all registrants", unlocked: true, previewClass: "bg-slate-950 border-slate-800" },
            { id: "emerald", name: "🌲 Forest Solace (Greenish glow)", requirement: "Requires 'First Session' badge unlocked", unlocked: currentUser?.badges.includes("First Session") || false, previewClass: "bg-radial from-slate-950 via-emerald-950 to-slate-950 border-emerald-900/30" },
            { id: "cosmic", name: "👾 Nebula Pulse Theme (Purple aura)", requirement: "Requires '10 Days Consistent' badge unlocked", unlocked: currentUser?.badges.includes("10 Days Consistent") || false, previewClass: "bg-radial from-slate-950 via-purple-950 to-slate-950 border-purple-900/30" }
          ].map((theme) => (
            <div
              key={theme.id}
              className={`p-4 rounded-xl border flex flex-col justify-between gap-4 ${
                theme.unlocked ? "bg-slate-900 border-slate-800" : "bg-slate-900/40 border-slate-950 opacity-50"
              }`}
            >
              <div className="space-y-2">
                <div className={`h-24 w-full rounded-lg ${theme.previewClass} flex items-center justify-center`}>
                  <Star className={`w-6 h-6 ${theme.unlocked ? "text-slate-500" : "text-slate-800"}`} />
                </div>
                <h4 className="text-sm font-bold text-slate-200">{theme.name}</h4>
                <p className="text-[11px] text-slate-500 leading-normal font-sans select-none">
                  {theme.requirement}
                </p>
              </div>

              {theme.unlocked ? (
                <button
                  onClick={() => {
                    setSelectedThemeId(theme.id);
                    if (onThemeUnlocked) onThemeUnlocked(theme.id);
                    alert(`🌈 Background backdrop skin switched to: "${theme.name.split(" (")[0]}"!`);
                  }}
                  className={`w-full py-2 text-[10px] uppercase font-bold tracking-wider rounded-lg border transition-all cursor-pointer ${
                    selectedThemeId === theme.id ? "bg-purple-600 border-purple-500 text-white" : "bg-slate-950 border-slate-800 text-slate-400 hover:text-white"
                  }`}
                >
                  {selectedThemeId === theme.id ? "Active backdrop skin" : "Apply theme preset"}
                </button>
              ) : (
                <div className="py-2 bg-slate-950 border border-slate-900 rounded-lg text-center text-[10px] font-mono text-slate-600 uppercase tracking-widest leading-none flex items-center justify-center gap-1">
                  <Lock className="w-3 h-3" /> Locked
                </div>
              )}
            </div>
          ))}
        </div>
      )}

    </div>
  );
}
