import React, { useState, useEffect, useRef } from "react";
import { Maximize2, ShieldAlert, Sparkles, Volume2, VolumeX, Eye, Info, XCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface FocusModeOverlayProps {
  minutesToStudy: number;
  onExitFocus: (minutesAchieved: number, focusScore: number) => void;
}

const BEAUTIFUL_QUOTES = [
  "The secret of getting ahead is getting started. — Mark Twain",
  "Consistency is what transforms average into excellence.",
  "Deep work isn't an elite status; it's a hard-earned mental discipline.",
  "Focus is a muscle. Every second you resist a distraction, you strengthen it.",
  "Success isn't owned. It's leased, and rent is due every single day.",
  "Your mind is for having ideas, not holding them. Stay on track! — David Allen",
  "It always seems impossible until it is done. — Nelson Mandela",
  "Do something today that your future self will thank you for."
];

// Aesthetic ambient designs
const THEMES = [
  { id: "cosmic", name: "🌌 Cosmic Slate", bg: "bg-radial from-slate-950 via-purple-950 to-slate-950" },
  { id: "emerald", name: "🌲 Forest Solace", bg: "bg-radial from-slate-950 via-emerald-950 to-slate-950" },
  { id: "abyss", name: "🌊 Ocean Abyss", bg: "bg-radial from-slate-950 via-blue-950 to-slate-950" }
];

export default function FocusModeOverlay({ minutesToStudy, onExitFocus }: FocusModeOverlayProps) {
  const [secondsRemaining, setSecondsRemaining] = useState<number>(minutesToStudy * 60);
  const [totalSeconds, setTotalSeconds] = useState<number>(minutesToStudy * 60);
  const [distractionsCount, setDistractionsCount] = useState<number>(0);
  const [focusTheme, setFocusTheme] = useState<string>("cosmic");
  const [currentQuoteIdx, setCurrentQuoteIdx] = useState<number>(0);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);

  // Timer Ref
  const countRef = useRef<NodeJS.Timeout | null>(null);

  // Ticking effect
  useEffect(() => {
    countRef.current = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          handleFocusCompleted();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (countRef.current) clearInterval(countRef.current);
    };
  }, []);

  // Distraction event listener effect
  useEffect(() => {
    // 1. Detect tab switching / Page Visibility
    const handleVisibilityChange = () => {
      if (document.hidden) {
        triggerDistractionAlert("Tab switched detected!");
      }
    };

    // 2. Detect window blur (minimization, clicking outside workspace)
    const handleWindowBlur = () => {
      triggerDistractionAlert("Window focus lost!");
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    window.addEventListener("blur", handleWindowBlur);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("blur", handleWindowBlur);
    };
  }, []);

  // Quotes cycling effect
  useEffect(() => {
    const quoteInterval = setInterval(() => {
      setCurrentQuoteIdx((prev) => (prev + 1) % BEAUTIFUL_QUOTES.length);
    }, 12000); // cycle every 12s
    return () => clearInterval(quoteInterval);
  }, []);

  const triggerDistractionAlert = (context: string) => {
    setDistractionsCount((prev) => prev + 1);
    setWarningMessage(`Stay Focused! Your active study session is still running. (${context})`);
    
    // Automatically fade warning out after 4 seconds
    setTimeout(() => {
      setWarningMessage(null);
    }, 4500);

    // Audio chime warning
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      osc.type = "triangle";
      osc.frequency.setValueAtTime(220, audioCtx.currentTime); // Low warning A3 pitch
      gainNode.gain.setValueAtTime(0.15, audioCtx.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.01, audioCtx.currentTime + 0.5);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.5);
    } catch (e) {
      // safe fallback
    }
  };

  const handleFocusCompleted = () => {
    if (countRef.current) clearInterval(countRef.current);
    const score = calculateFocusScore();
    const minutesAchieved = Math.round(totalSeconds / 60);
    alert(`🎉 Brilliant! Study session completed. You maintained high focus for ${minutesAchieved} minutes with a Focus Rating of ${score}%.`);
    onExitFocus(minutesAchieved, score);
  };

  const handleInterruptExit = () => {
    const confirmQuit = confirm("Are you sure you want to exit? Your progress for the current focus interval will be saved up to this point.");
    if (confirmQuit) {
      if (countRef.current) clearInterval(countRef.current);
      const secondsPassed = totalSeconds - secondsRemaining;
      const minutesPassed = Math.max(1, Math.round(secondsPassed / 60));
      const score = calculateFocusScore();
      onExitFocus(minutesPassed, score);
    }
  };

  const calculateFocusScore = () => {
    // Focus score starts at 100%, drops by 8% per distraction, minimum 10%
    const score = 100 - distractionsCount * 8;
    return Math.max(10, score);
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const activeThemeClass = THEMES.find((t) => t.id === focusTheme)?.bg || THEMES[0].bg;

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-between p-6 transition-all duration-700 ${activeThemeClass}`}
      id="focus-cabin-overlay"
    >
      
      {/* Top Bar inside Overlay */}
      <div className="w-full max-w-5xl flex justify-between items-center text-slate-400">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse"></span>
          <span className="text-xs uppercase font-mono font-bold tracking-widest text-slate-300">
            Immersive Study Cabin Active
          </span>
        </div>

        {/* Backdrop themes selection */}
        <div className="flex items-center gap-2 bg-slate-900/60 p-1.5 rounded-xl border border-slate-800">
          {THEMES.map((theme) => (
            <button
              key={theme.id}
              onClick={() => setFocusTheme(theme.id)}
              className={`text-xs px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                focusTheme === theme.id ? "bg-purple-600 font-medium text-white shadow-sm" : "hover:text-slate-200"
              }`}
            >
              {theme.name.split(" ")[1]}
            </button>
          ))}
        </div>
      </div>

      {/* Main Focus Center */}
      <div className="w-full max-w-3xl flex flex-col items-center text-center space-y-12 my-auto">
        
        {/* Warning notification container */}
        <AnimatePresence>
          {warningMessage && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="p-4 rounded-xl bg-orange-950/90 border border-orange-500 text-orange-200 shadow-2xl flex items-center gap-3 max-w-md mx-auto text-left"
            >
              <ShieldAlert className="w-5 h-5 text-orange-400 shrink-0 animate-bounce" />
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider">Distraction Indicator</h4>
                <p className="text-xs mt-0.5">{warningMessage}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating immersive timer card (Glassmorphic) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="p-10 md:p-14 rounded-3xl bg-slate-900/30 backdrop-blur-md border border-slate-700/20 shadow-2xl space-y-6 w-full max-w-xl relative"
        >
          {/* Sparkle details */}
          <Sparkles className="absolute -top-4 -right-4 w-10 h-10 text-purple-400 animate-pulse pointer-events-none" />

          <span className="text-xs font-bold text-purple-400 uppercase tracking-widest font-mono">
            Time Remaining
          </span>
          <h2 className="text-7xl md:text-8xl font-mono font-bold tracking-widest text-slate-100 select-none drop-shadow">
            {formatTimer(secondsRemaining)}
          </h2>

          <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-500 via-violet-500 to-blue-500 transition-all duration-1000"
              style={{ width: `${(secondsRemaining / totalSeconds) * 100}%` }}
            />
          </div>

          <p className="text-slate-400 text-sm font-sans px-4">
            "Your workspace is locked. Stay inside this window in the quiet zone to complete this consistency block."
          </p>
        </motion.div>

        {/* Motivational rotating quotes section */}
        <div className="h-12 flex items-center justify-center max-w-2xl px-4">
          <AnimatePresence mode="wait">
            <motion.p
              key={currentQuoteIdx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.4 }}
              className="text-slate-400 text-sm md:text-base italic select-none text-center"
            >
              {BEAUTIFUL_QUOTES[currentQuoteIdx]}
            </motion.p>
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Bar Metrics */}
      <div className="w-full max-w-5xl flex flex-col sm:flex-row justify-between items-center gap-4 pt-6 border-t border-slate-950">
        
        {/* Real-time stats */}
        <div className="flex gap-6 text-sm text-slate-400 font-sans">
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-wider text-slate-300 font-bold">Total Target:</span>
            <span className="font-mono text-purple-400 font-bold">{minutesToStudy} mins</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-wider text-slate-300 font-bold">Distractions:</span>
            <span className="font-mono text-red-400 font-bold">{distractionsCount}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs uppercase tracking-wider text-slate-300 font-bold">Estimated Focus:</span>
            <span className="font-mono text-blue-400 font-bold">{calculateFocusScore()}%</span>
          </div>
        </div>

        {/* Exit Cabin controls */}
        <button
          onClick={handleInterruptExit}
          id="btn-quit-focus"
          className="px-6 py-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-red-950/40 hover:border-red-900/60 transition-all text-xs font-semibold uppercase tracking-wider flex items-center gap-2 cursor-pointer"
        >
          <XCircle className="w-4 h-4 text-red-500" />
          Terminate Study Cabin
        </button>
      </div>
    </div>
  );
}
