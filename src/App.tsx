import React, { useState, useEffect } from "react";
import { 
  Flame, Sparkles, Timer, Users, Brain, BookOpen, 
  Award, Trophy, Settings, Shield, Bell, LogOut, 
  ChevronRight, Calendar, UserCheck, Play, ArrowRight, Mail, Lock, User, Info, Smartphone, Eye 
} from "lucide-react";
import { User as UserType } from "./types";
import { loginUser, registerUser, trackStudyTrack } from "./studyService";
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

const defaultGuestUser: UserType = {
  id: "guest-user",
  name: "Guest Student",
  email: "guest@studysync.edu",
  college: "Guest Academy",
  branch: "Cognitive Science",
  year: "Guest Explorer",
  streak: 3,
  longestStreak: 5,
  todayStudyTime: 15,
  dailyGoal: 45,
  totalStudyTime: 120,
  focusScore: 85,
  studyHoursByDay: [10, 20, 15, 30, 10, 15, 20],
  bio: "Watching StudySync workspace as a guest viewer. Register to save persistent metrics!",
  badges: ["First Session"],
  isGuest: true
};

export default function App() {
  const [currentUser, setCurrentUser] = useState<UserType | null>(() => {
    const savedUser = localStorage.getItem("studysync_user");
    if (savedUser) {
      try {
        return JSON.parse(savedUser);
      } catch (e) {
        // Fallback to guest
      }
    }
    return defaultGuestUser;
  });
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(true);
  const [showLanding, setShowLanding] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [activeTab, setActiveTab] = useState<string>("dashboard");

  // Authentication states
  const [emailInput, setEmailInput] = useState<string>("");
  const [passwordInput, setPasswordInput] = useState<string>("");
  const [fullNameInput, setFullNameInput] = useState<string>("");
  const [collegeInput, setCollegeInput] = useState<string>("");
  const [branchInput, setBranchInput] = useState<string>("Computer Science");
  const [yearInput, setYearInput] = useState<string>("3rd Year");
  const [authError, setAuthError] = useState<string | null>(null);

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

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const user = await loginUser(emailInput, passwordInput);
      saveUserSession(user);
      setIsLoggedIn(true);
      setShowLanding(false);
      setActiveTab("dashboard");
      
      // Seed initial notification
      addNotification("Welcome back!", `StudySync dashboard loaded. Complete your ${user.dailyGoal}m daily study target today!`);
    } catch (err: any) {
      setAuthError(err.message || "Login credentials unauthorized.");
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const user = await registerUser({
        name: fullNameInput,
        email: emailInput,
        password: passwordInput,
        college: collegeInput,
        branch: branchInput,
        year: yearInput,
      });
      saveUserSession(user);
      setIsLoggedIn(true);
      setShowLanding(false);
      setActiveTab("dashboard");

      addNotification("Account Activated!", "Welcome to StudySync. Draft notes, organize doubts, and launch focus Pomodoros!");
    } catch (err: any) {
      setAuthError(err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("studysync_user");
    setCurrentUser(null);
    setIsLoggedIn(false);
    setShowLanding(true);
    setAuthMode("login");
  };

  const handleEnterGuestMode = () => {
    const guestUser: UserType = {
      id: "guest-user",
      name: "Guest Student",
      email: "guest@studysync.edu",
      college: "Guest Academy",
      branch: "Cognitive Science",
      year: "Guest Explorer",
      streak: 3,
      longestStreak: 5,
      todayStudyTime: 15,
      dailyGoal: 45,
      totalStudyTime: 120,
      focusScore: 85,
      studyHoursByDay: [10, 20, 15, 30, 10, 15, 20],
      bio: "Watching StudySync workspace as a guest viewer. Register to save persistent metrics!",
      badges: ["First Session"],
      isGuest: true
    };
    saveUserSession(guestUser);
    setIsLoggedIn(true);
    setShowLanding(false);
    setActiveTab("dashboard");
    addNotification("Guest session loaded!", "You are exploring in Guest Mode. Stream pomodoros or explore notebooks!");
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
      if (currentUser.isGuest) {
        const localUpdated = {
          ...currentUser,
          todayStudyTime: currentUser.todayStudyTime + achievedMinutes,
          totalStudyTime: currentUser.totalStudyTime + achievedMinutes,
          focusScore: Math.round((currentUser.focusScore + focusScore) / 2),
        };
        saveUserSession(localUpdated);
        addNotification(`Session Registered: +${achievedMinutes} mins!`, `Logged with Focus Score ${focusScore}%. Keep consistent!`);
        return;
      }
      try {
        // Track stats to server
        const updated = await trackStudyTrack(currentUser.id, achievedMinutes, focusScore);
        saveUserSession(updated);

        // Notify achievements
        addNotification(`Session Registered: +${achievedMinutes} mins!`, `Logged with Focus Score ${focusScore}%. Keep consistent!`);

        // Trigger milestone alerts depending on total study minutes
        if (updated.totalStudyTime >= 300) {
          addNotification("🏆 Badge Unlocked!", "You unlocked '5 Hours Studied'. Keep it up!");
        }
      } catch (err) {
        // Fallback profile logging
        const localUpdated = {
          ...currentUser,
          todayStudyTime: currentUser.todayStudyTime + achievedMinutes,
          totalStudyTime: currentUser.totalStudyTime + achievedMinutes,
          focusScore: Math.round((currentUser.focusScore + focusScore) / 2),
        };
        saveUserSession(localUpdated);
      }
    }
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  // Preseed fill credentials convenience buttons for quick visual play
  const injectPreseedCredentials = (index: number) => {
    setAuthMode("login");
    if (index === 1) {
      setEmailInput("alex@studysync.edu");
      setPasswordInput("password123");
    } else {
      setEmailInput("priya@studysync.edu");
      setPasswordInput("password123");
    }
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
                if (isLoggedIn) setActiveTab("dashboard");
                else setShowLanding(true);
              }}
              className="text-lg font-black font-sans tracking-widest text-white uppercase cursor-pointer select-none"
            >
              StudySync
            </h1>
          </div>

          <div className="flex items-center gap-4">
            
            {showLanding && !isLoggedIn && (
              <button
                onClick={() => { setShowLanding(false); setAuthMode("login"); }}
                className="text-xs px-4 py-2.5 rounded-xl bg-white text-black hover:bg-slate-200 font-extrabold cursor-pointer transition-all uppercase tracking-wider"
              >
                Launch Console
              </button>
            )}

            {!showLanding && !isLoggedIn && (
              <button
                onClick={() => setShowLanding(true)}
                className="text-xs font-bold text-slate-400 hover:text-white transition-colors"
              >
                Landing Page
              </button>
            )}

            {isLoggedIn && currentUser && (
              <>
                {/* Gold streak indicator */}
                <div
                  className="flex items-center gap-1.5 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 py-1.5 px-3.5 rounded-full text-xs font-bold font-mono hover:scale-105 transition-transform cursor-pointer"
                  onClick={() => setActiveTab("rewards")}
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
                              <span className="font-extrabold text-slate-200">{n.title}</span>
                              <p className="text-slate-400 text-[11px] font-sans leading-relaxed">{n.desc}</p>
                              <span className="text-[9px] text-slate-500 block text-right mt-1 font-mono tracking-tighter">{n.timestamp}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </AnimatePresence>
                </div>

                {/* LogOut action icon */}
                <button
                  onClick={handleLogout}
                  className="p-2 rounded-xl bg-white/[0.03] border border-white/[0.08] text-slate-400 hover:text-red-400 hover:bg-white/[0.05] transition-all cursor-pointer"
                  title="Logout Session"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </>
            )}

          </div>

        </div>
      </header>

      {/* PRIMARY CONTAINER PORTAL */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:px-8">
        
        {/* VIEW 1: LANDING PAGE */}
        {showLanding && !isLoggedIn && (
          <LandingPage
            onGetStarted={() => { setShowLanding(false); setAuthMode("login"); }}
            onJoinGroup={() => { setShowLanding(false); setAuthMode("login"); }}
            onGuestMode={handleEnterGuestMode}
          />
        )}

        {/* VIEW 2: AUTH MODES */}
        {!showLanding && !isLoggedIn && (
          <div className="py-12 flex flex-col items-center justify-center max-w-md mx-auto relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-purple-600/10 rounded-full blur-3xl -z-10" />

            <div className="w-full bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-2xl space-y-6">
              
              <div className="text-center space-y-2">
                <span className="text-xs font-mono text-purple-400 font-bold uppercase tracking-widest block">Welcome study partner</span>
                <h2 className="text-2xl font-bold font-display text-white">
                  {authMode === "login" ? "Sign In to StudySync" : "Create Student Account"}
                </h2>
                <p className="text-xs text-slate-500 font-sans">Assemble study blocks, preserve consistency logs, and train focus habits.</p>
              </div>

              {authError && (
                <div className="p-3 bg-red-950/20 border border-red-900/60 text-red-400 rounded-xl text-xs flex items-center gap-2">
                  <Info className="w-4.5 h-4.5 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              {/* AUTHENTICATION INPUT FORM */}
              <form onSubmit={authMode === "login" ? handleLoginSubmit : handleRegisterSubmit} className="space-y-4 text-xs font-medium">
                
                {authMode === "register" && (
                  <div className="space-y-1">
                    <label className="text-slate-400 block font-bold uppercase text-[9px] tracking-wider">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                      <input
                        type="text"
                        required
                        value={fullNameInput}
                        onChange={(e) => setFullNameInput(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 rounded-xl pl-9 pr-3 py-3 text-white focus:border-purple-500 outline-none font-sans"
                        placeholder="e.g. Prius Rivera"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[9px] tracking-wider">
                    <label className="text-slate-400 font-bold uppercase">Email or Username</label>
                    <span className="text-purple-400 font-mono font-bold lowercase">★ Any login works instantly</span>
                  </div>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="text"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl pl-9 pr-3 py-3 text-white focus:border-purple-500 outline-none font-sans"
                      placeholder="e.g. suhashritha@gmail.com"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[9px] tracking-wider">
                    <label className="text-slate-400 font-bold uppercase">Password</label>
                    {authMode === "login" && (
                      <span
                        onClick={() => alert("Write any password and it will be accepted!")}
                        className="text-purple-400 hover:text-white cursor-pointer hover:underline"
                      >
                        Forgot Password?
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                    <input
                      type="password"
                      required
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-850 rounded-xl pl-9 pr-3 py-3 text-white focus:border-purple-500 outline-none font-sans"
                      placeholder="Your chosen password"
                    />
                  </div>
                </div>

                {authMode === "register" && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-slate-400 block font-bold uppercase text-[9px] tracking-wider">College Name</label>
                      <input
                        type="text"
                        required
                        value={collegeInput}
                        onChange={(e) => setCollegeInput(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-3 text-white focus:border-purple-500 outline-none font-sans"
                        placeholder="e.g. Stanford University"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-slate-400 block font-bold uppercase text-[9px] tracking-wider">Branch Track</label>
                      <input
                        type="text"
                        required
                        value={branchInput}
                        onChange={(e) => setBranchInput(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-3 text-white focus:border-purple-500 outline-none font-sans"
                        placeholder="e.g. CS / Engineering"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  id="btn-auth-submit"
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 font-bold text-white tracking-wide transition-all shadow shadow-purple-500/20 cursor-pointer"
                >
                  {authMode === "login" ? "Sign In" : "Register and Start Streaking"}
                </button>
              </form>

              {/* Mode switch */}
              <div className="text-center">
                <span className="text-slate-500 font-sans">
                  {authMode === "login" ? "Don't have a profile yet? " : "Already study here? "}
                </span>
                <button
                  onClick={() => { setAuthMode(authMode === "login" ? "register" : "login"); setAuthError(null); }}
                  className="text-purple-400 hover:text-white font-bold transition-all ml-1 underline cursor-pointer"
                >
                  {authMode === "login" ? "Register Account" : "Sign In instead"}
                </button>
              </div>

              {/* Or watch as guest option */}
              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-slate-800"></div>
                <span className="flex-shrink mx-4 text-slate-500 text-[10px] uppercase font-bold tracking-widest">or</span>
                <div className="flex-grow border-t border-slate-800"></div>
              </div>

              <button
                type="button"
                onClick={handleEnterGuestMode}
                id="btn-auth-guest"
                className="w-full py-3 rounded-xl bg-purple-600/10 border border-purple-500/25 hover:bg-purple-600/20 text-purple-300 transition-all font-bold tracking-wider text-xs flex items-center justify-center gap-2 cursor-pointer uppercase"
              >
                <Eye className="w-4 h-4 text-purple-400" />
                Watch in Guest Mode
              </button>

              {/* Preseeded Demonstration Accounts for fast review */}
              <div className="pt-4 border-t border-slate-800 space-y-2.5">
                <h5 className="text-[10px] text-slate-500 font-bold uppercase text-center block">Quick preseed play accounts</h5>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => injectPreseedCredentials(1)}
                    className="py-1.5 px-2 bg-slate-950 hover:bg-slate-850 border border-slate-850 hover:border-slate-800 text-slate-400 text-[10px] rounded-lg text-center transition-all cursor-pointer font-sans"
                  >
                    Alex's CS profile 💻
                  </button>
                  <button
                    onClick={() => injectPreseedCredentials(2)}
                    className="py-1.5 px-2 bg-slate-950 hover:bg-slate-850 border border-slate-850 hover:border-slate-800 text-slate-400 text-[10px] rounded-lg text-center transition-all cursor-pointer font-sans"
                  >
                    Priya's EE profile ⚡
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

        {/* VIEW 3: MAIN LOGGED-IN SYSTEM VIEWPORTS */}
        {isLoggedIn && currentUser && (
          <>
            {currentUser.isGuest && (
              <div className="mb-6 p-5 rounded-3xl bg-white/[0.03] border border-white/[0.08] flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left shadow-2xl backdrop-blur-md">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
                    <Eye className="w-5 h-5 animate-pulse" />
                  </div>
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-black text-white uppercase tracking-wider">Workspace Guest Mode Active</h4>
                    <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                      You are exploring the StudySync environment as a Guest viewer. Create a persistent profile to track long-term streaks and climb the leaderboard!
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="px-4 py-2.5 bg-white text-black hover:bg-slate-200 font-black rounded-xl text-[10px] uppercase tracking-widest whitespace-nowrap cursor-pointer hover:scale-105 transition-all shadow-md"
                >
                  Register Profile
                </button>
              </div>
            )}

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
