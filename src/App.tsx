import React, { useState, useEffect } from "react";
import { 
  Flame, Sparkles, Timer, Users, Brain, BookOpen, 
  Award, Trophy, Settings, Shield, Bell, LogOut, 
  ChevronRight, Calendar, UserCheck, Play, ArrowRight, Mail, Lock, User, Info, Smartphone, Eye 
} from "lucide-react";
import { User as UserType } from "./types";
import { trackStudyTrack } from "./studyService";
import LandingPage from "./components/LandingPage";
import StudyTimer from "./components/StudyTimer";
import FocusModeOverlay from "./components/FocusModeOverlay";
import StudyGroups from "./components/StudyGroups";
import AIAssistant from "./components/AIAssistant";
import ProgressAnalytics from "./components/ProgressAnalytics";
import WorkspaceNotes from "./components/WorkspaceNotes";
import RewardsBadges from "./components/RewardsBadges";
import LeaderboardPanel from "./components/LeaderboardPanel";
import ProfileSettings from "./components/ProfileSettings";
import AdminConsole from "./components/AdminConsole";
import { motion, AnimatePresence } from "motion/react";

// Initial empty/default notifications state
const PRESEED_NOTIFICATIONS = [
  { id: "notif-1", title: "Streak Protection Active!", desc: "Complete 2 sessions today to preserve your 15-day study record.", timestamp: "20 mins ago", read: false },
  { id: "notif-2", title: "ML Group Invitation", desc: "Priya Sharma invited you to join 'Al & ML Mastery' study circle.", timestamp: "1 hour ago", read: false },
  { id: "notif-3", title: "Milestone Accomplished", desc: "Congratulations! You unlocked the 'Consistent Master' tier reward.", timestamp: "Yesterday", read: true }
];

const defaultStudentUser: UserType = {
  id: "student-user",
  name: "Focused Student",
  email: "student@studysync.edu",
  college: "Stanford University",
  branch: "Computer Science",
  year: "3rd Year",
  streak: 3,
  longestStreak: 5,
  todayStudyTime: 15,
  dailyGoal: 120,
  totalStudyTime: 120,
  focusScore: 85,
  studyHoursByDay: [10, 20, 15, 30, 10, 15, 20],
  bio: "Focused on mastering machine learning and algorithmic principles inside my custom learning session. Consistent days ahead!",
  badges: ["First Session"],
  isGuest: false
};

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserType>(() => {
    const savedUser = localStorage.getItem("studysync_user");
    if (savedUser) {
      try {
        return JSON.parse(savedUser);
      } catch (e) {
        // Fallback
      }
    }
    return defaultStudentUser;
  });
  const [showLanding, setShowLanding] = useState<boolean>(() => {
    return localStorage.getItem("studysync_visited") !== "true";
  });
  const [activeTab, setActiveTab] = useState<string>("dashboard");

  // Focus Cabin overlay state
  const [isFocusOverlayActive, setIsFocusOverlayActive] = useState<boolean>(false);
  const [focusCabinMinutes, setFocusCabinMinutes] = useState<number>(30);

  // Notifications
  const [notifications, setNotifications] = useState<any[]>(PRESEED_NOTIFICATIONS);
  const [showNotificationPanel, setShowNotificationPanel] = useState<boolean>(false);

  // Unlockable themes (default, emerald, cosmic)
  const [appTheme, setAppTheme] = useState<string>("default");

  // On mount notification message
  useEffect(() => {
    if (currentUser) {
      addNotification(`Welcome, ${currentUser.name}!`, `Engage in study zones, draft notebooks, and preserve focus streaks.`);
    }
  }, []);

  const saveUserSession = (user: UserType) => {
    setCurrentUser(user);
    localStorage.setItem("studysync_user", JSON.stringify(user));
  };

  const handleGetStarted = () => {
    localStorage.setItem("studysync_visited", "true");
    setShowLanding(false);
  };

  const addNotification = (title: string, desc: string) => {
    const fresh = {
      id: `notif-${Date.now()}`,
      title,
      desc,
      timestamp: "Just now",
      read: false,
    };
    setNotifications((prev) => [fresh, ...prev]);
  };

  // Triggers when and after exit Immersive Focus Mode Cabin
  const handleTriggerFocusCabin = (minutes: number) => {
    setFocusCabinMinutes(minutes);
    setIsFocusOverlayActive(true);
  };

  const handleExitFocusOverlay = async (achievedMinutes: number, focusScore: number) => {
    setIsFocusOverlayActive(false);
    if (currentUser) {
      const localUpdated = {
        ...currentUser,
        todayStudyTime: currentUser.todayStudyTime + achievedMinutes,
        totalStudyTime: currentUser.totalStudyTime + achievedMinutes,
        focusScore: Math.round((currentUser.focusScore + focusScore) / 2),
      };
      saveUserSession(localUpdated);
      addNotification(`Session Registered: +${achievedMinutes} mins!`, `Logged with Focus Score ${focusScore}%. Keep consistent!`);

      if (localUpdated.totalStudyTime >= 300) {
        addNotification("🏆 Badge Unlocked!", "You unlocked '5 Hours Studied'. Keep it up!");
      }
    }
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // Determine active color backdrop tags depending on rewards unlocked skin selection
  let themeBackdropStyle = "bg-[#050505] text-slate-100 selection:bg-purple-500/30";
  if (appTheme === "emerald") {
    themeBackdropStyle = "bg-gradient-to-tr from-[#050505] via-[#022c22]/10 to-[#050505] text-slate-100 selection:bg-emerald-500/30";
  } else if (appTheme === "cosmic") {
    themeBackdropStyle = "bg-gradient-to-tr from-[#050505] via-purple-950/20 to-[#050505] text-[#f1f5f9] selection:bg-purple-500/30";
  }

  return (
    <div className={`min-h-screen flex flex-col font-sans transition-all duration-700 relative overflow-hidden ${themeBackdropStyle}`}>
      
      {/* Dynamic ambient blur decorative backgrounds to style consistency */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-600/5 blur-[125px] rounded-full pointer-events-none -z-20" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-600/5 blur-[125px] rounded-full pointer-events-none -z-20" />

      {/* Immersive Focus Mode Shield overlay */}
      {isFocusOverlayActive && (
        <FocusModeOverlay
          minutesToStudy={focusCabinMinutes}
          onExitFocus={handleExitFocusOverlay}
        />
      )}

      {/* TOP HEADER NAVIGATION AREA */}
      <header className="sticky top-0 z-40 bg-[#050505]/60 backdrop-blur-md border-b border-white/[0.06] px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          
          <div className="flex items-center gap-2.5">
            {/* Logo */}
            <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-purple-500 to-blue-500 animate-pulse"></span>
            <h1
              onClick={() => {
                if (!showLanding) setActiveTab("dashboard");
                else handleGetStarted();
              }}
              className="text-lg font-black font-sans tracking-widest text-white uppercase cursor-pointer select-none"
            >
              StudySync
            </h1>
          </div>

          <div className="flex items-center gap-4">
            
            {showLanding && (
              <button
                onClick={handleGetStarted}
                className="text-xs px-4 py-2.5 rounded-xl bg-white text-black hover:bg-slate-200 font-extrabold cursor-pointer transition-all uppercase tracking-wider"
              >
                Launch Console
              </button>
            )}

            {!showLanding && (
              <button
                onClick={() => setShowLanding(true)}
                className="text-xs font-bold text-slate-400 hover:text-white transition-colors"
              >
                Landing Page
              </button>
            )}

            {currentUser && (
              <>
                {/* Gold streak indicator */}
                <div
                  className="flex items-center gap-1.5 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 py-1.5 px-3.5 rounded-full text-xs font-bold font-mono hover:scale-105 transition-transform cursor-pointer"
                  onClick={() => {
                    setActiveTab("rewards");
                    setShowLanding(false);
                  }}
                  title={`Active Consistency Streak: ${currentUser.streak} days`}
                >
                  <Flame className="w-4 h-4 fill-yellow-500 text-yellow-500 animate-pulse" />
                  <span>{currentUser.streak} Day streak</span>
                </div>

                {/* Target daily target progress widget */}
                <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-400 bg-white/[0.03] py-1.5 px-3.5 rounded-full border border-white/[0.08] font-mono">
                  <span className="text-[10px] uppercase font-bold text-slate-500 font-sans tracking-wide">Goal:</span>
                  <span className="text-purple-400 font-bold">{currentUser.todayStudyTime}/{currentUser.dailyGoal}m</span>
                </div>

                {/* Alert Notification bell */}
                <div className="relative">
                  <button
                    onClick={() => setShowNotificationPanel(!showNotificationPanel)}
                    className="p-2 rounded-xl bg-white/[0.03] border border-white/[0.08] text-slate-400 hover:text-white relative cursor-pointer hover:bg-white/[0.05] transition-colors"
                  >
                    <Bell className="w-4 h-4" />
                    {notifications.some((item) => !item.read) && (
                      <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-ping" />
                    )}
                  </button>

                  <AnimatePresence>
                    {showNotificationPanel && (
                      <div className="absolute right-0 mt-2 w-72 bg-[#0d0d0d] border border-white/[0.08] rounded-2xl p-4 shadow-2xl z-50 text-xs space-y-3">
                        <div className="flex justify-between items-center pb-2 border-b border-white/[0.04]">
                          <span className="font-extrabold uppercase text-[10px] tracking-wider text-slate-200">Alert Center</span>
                          <button
                            onClick={markAllNotificationsRead}
                            className="text-[10px] text-purple-400 hover:text-white"
                          >
                            Mark read
                          </button>
                        </div>

                        <div className="space-y-2.5 max-h-[220px] overflow-y-auto pt-1">
                          {notifications.map((n) => (
                            <div key={n.id} className={`p-3 rounded-xl border flex flex-col gap-1 transition-all ${n.read ? "bg-black/40 border-transparent" : "bg-purple-950/20 border-purple-500/25"}`}>
                              <span className="font-extrabold text-slate-100">{n.title}</span>
                              <p className="text-slate-400 text-[11px] font-sans leading-relaxed">{n.desc}</p>
                              <span className="text-[9px] text-slate-500 block text-right mt-1 font-mono tracking-tighter">{n.timestamp}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            )}

          </div>

        </div>
      </header>

      {/* PRIMARY CONTAINER PORTAL */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:px-8">
        
        {/* VIEW 1: LANDING PAGE */}
        {showLanding && (
          <LandingPage
            onGetStarted={handleGetStarted}
            onJoinGroup={handleGetStarted}
            onGuestMode={handleGetStarted}
          />
        )}

        {/* VIEW 2: MAIN SYSTEM VIEWPORTS */}
        {!showLanding && currentUser && (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 py-4">
            
            {/* SIDEBAR NAVIGATION RAIL (3 Cols) */}
            <aside className="lg:col-span-3 space-y-4">
              
              {/* Profile Card Summary */}
              <div className="p-6 bg-white/[0.03] border border-white/[0.08] rounded-3xl space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-blue-500 font-bold font-sans text-white text-xs flex items-center justify-center">
                    {currentUser.name.split(" ").map(n => n[0]).join("")}
                  </div>
                  <div className="space-y-0.5 min-w-0">
                    <h3 className="text-sm font-black text-slate-100 uppercase tracking-tight truncate">{currentUser.name}</h3>
                    <span className="text-[10px] text-slate-500 font-mono block leading-tight truncate">
                      {currentUser.college}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-3 border-t border-white/[0.06] text-center text-xs">
                  <div className="bg-black/50 border border-white/[0.04] p-3 rounded-2xl">
                    <span className="text-[9px] text-slate-500 uppercase tracking-widest font-mono block mb-1">Finished</span>
                    <span className="text-xs font-mono font-bold text-purple-400">{currentUser.todayStudyTime}m today</span>
                  </div>
                  <div className="bg-black/50 border border-white/[0.04] p-3 rounded-2xl">
                    <span className="text-[9px] text-slate-500 uppercase tracking-widest font-mono block mb-1">Focus IQ</span>
                    <span className="text-xs font-mono font-bold text-blue-400">{currentUser.focusScore}% IQ</span>
                  </div>
                </div>
              </div>

              {/* Sidebar Tabs Selectors */}
              <ul className="space-y-1.5 bg-white/[0.01] p-2.5 rounded-3xl border border-white/[0.06]">
                
                {[
                  { id: "dashboard", label: "Dashboard Space", icon: <Calendar className="w-4 h-4" /> },
                  { id: "timer", label: "Pomodoro Engine", icon: <Timer className="w-4 h-4" /> },
                  { id: "groups", label: "Study Group rooms", icon: <Users className="w-4 h-4" /> },
                  { id: "assistant", label: "AI Study Coach", icon: <Brain className="w-4 h-4" /> },
                  { id: "notes", label: "Notebook & Doubts", icon: <BookOpen className="w-4 h-4" /> },
                  { id: "rewards", label: "Rewards & Streaks", icon: <Award className="w-4 h-4" /> },
                  { id: "leaderboard", label: "Friendly Rankings", icon: <Trophy className="w-4 h-4" /> },
                  { id: "settings", label: "Profile Settings", icon: <Settings className="w-4 h-4" /> },
                  { id: "admin_console", label: "Operator Console", icon: <Shield className="w-3.5 h-3.5 text-red-500" /> }
                ].map((tab) => {
                  const isCur = activeTab === tab.id;

                  return (
                    <li key={tab.id}>
                      <button
                        onClick={() => {
                          setActiveTab(tab.id);
                          setShowLanding(false);
                        }}
                        className={`w-full text-left font-sans text-xs px-4 py-3 rounded-2xl transition-all font-bold flex items-center justify-between cursor-pointer ${
                          isCur
                            ? "bg-white text-black font-extrabold shadow-lg shadow-white/5"
                            : "hover:bg-white/[0.03] text-slate-400 hover:text-slate-100 border border-transparent"
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          {tab.icon}
                          {tab.label}
                        </span>
                        <ChevronRight className={`w-3.5 h-3.5 opacity-0 ${isCur ? "opacity-100 text-black" : ""}`} />
                      </button>
                    </li>
                  );
                })}

              </ul>

            </aside>

            {/* VIEWPORT PANEL CONTENT (9 Cols) */}
            <div className="lg:col-span-9 space-y-4">
              
              {/* TAB 1: DASHBOARD MAIN SCREEN */}
              {activeTab === "dashboard" && (
                <div className="space-y-6">
                  
                  {/* Glassmorphic Welcome Card */}
                  <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/[0.08] flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden shadow-2xl select-none backdrop-blur-md">
                    <Sparkles className="absolute top-4 right-4 w-10 h-10 text-purple-400 opacity-20 pointer-events-none" />

                    <div className="space-y-3 text-center md:text-left">
                      <span className="text-[10px] font-mono tracking-[0.25em] font-black uppercase text-purple-400 block">
                        🌱 WORKSPACE ACTIVE
                      </span>
                      <h2 className="text-3xl md:text-4xl font-sans font-black tracking-tight text-white uppercase leading-none">
                        Greetings, {currentUser.name}!
                      </h2>
                      <p className="text-xs text-slate-400 max-w-lg font-sans leading-relaxed">
                        You have attained a Streak of **{currentUser.streak} days**. Expand your understanding today with Pomodoros. Need answers? Ask Synapse Coach!
                      </p>
                    </div>

                    <button
                      onClick={() => setActiveTab("timer")}
                      className="px-6 py-3.5 rounded-2xl bg-white text-black hover:bg-slate-200 font-extrabold text-xs tracking-wide transition-all shadow-lg shadow-white/5 flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5 fill-black" />
                      Engage Pomodoro
                    </button>
                  </div>

                  {/* Study Progress overview panel (line charts / heatmaps) */}
                  <ProgressAnalytics currentUser={currentUser} />

                </div>
              )}

              {/* TAB 2: POMODORO TIMER PANEL */}
              {activeTab === "timer" && (
                <StudyTimer
                  onSessionComplete={handleExitFocusOverlay}
                  triggerFocusMode={handleTriggerFocusCabin}
                  isFocusModeActive={isFocusOverlayActive}
                  defaultGoal={currentUser.dailyGoal}
                />
              )}

              {/* TAB 3: STUDY GROUPS & CHATS */}
              {activeTab === "groups" && (
                <StudyGroups
                  currentUser={currentUser}
                  onStudyTrackLogged={(mins) => handleExitFocusOverlay(mins, 100)}
                />
              )}

              {/* TAB 4: AI STUDY ASSISTANT GEMINI CHAT */}
              {activeTab === "assistant" && (
                <AIAssistant
                  currentUser={currentUser}
                  selectedSubject={currentUser.branch}
                />
              )}

              {/* TAB 5: NOTES & DOUBTS BOARD */}
              {activeTab === "notes" && (
                <WorkspaceNotes
                  onDoubtResolved={() => addNotification("Doubt Resolved! 🎉", "You completed a search-doubt with StudySync AI Companion.")}
                />
              )}

              {/* TAB 6: GAMIFICATION MILESTONES & THEMES */}
              {activeTab === "rewards" && (
                <RewardsBadges
                  currentUser={currentUser}
                  onThemeUnlocked={(themeId) => setAppTheme(themeId)}
                />
              )}

              {/* TAB 7: LEADERBOARD AND SOCIALS COMPARISON */}
              {activeTab === "leaderboard" && (
                <LeaderboardPanel currentUser={currentUser} />
              )}

              {/* TAB 8: PERSONAL STUDY SETTINGS */}
              {activeTab === "settings" && (
                <ProfileSettings
                  currentUser={currentUser}
                  onProfileUpdated={(user) => saveUserSession(user)}
                />
              )}

              {/* TAB 9: OPERATOR SYSTEM CONTROL PANEL */}
              {activeTab === "admin_console" && (
                <AdminConsole />
              )}

            </div>

          </div>
          </>
        )}

      </main>
    </div>
  );
}
