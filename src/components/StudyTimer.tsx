import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, Sparkles, ChevronRight, Volume2, VolumeX, Monitor } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface StudyTimerProps {
  onSessionComplete: (minutes: number, score: number) => void;
  triggerFocusMode: (minutes: number) => void;
  isFocusModeActive: boolean;
  defaultGoal: number; // minutes
}

export default function StudyTimer({
  onSessionComplete,
  triggerFocusMode,
  isFocusModeActive,
  defaultGoal,
}: StudyTimerProps) {
  const [sessionType, setSessionType] = useState<"work" | "shortBreak" | "longBreak">("work");
  const [durationPreset, setDurationPreset] = useState<"25" | "50" | "custom">("25");
  const [customMinutes, setCustomMinutes] = useState<number>(30);
  
  // Seconds dynamic state
  const [secondsRemaining, setSecondsRemaining] = useState<number>(25 * 60);
  const [totalSessionSeconds, setTotalSessionSeconds] = useState<number>(25 * 60);
  const [isTicking, setIsTicking] = useState<boolean>(false);
  
  // Global Session counters for this visit
  const [completedSessions, setCompletedSessions] = useState<number>(0);
  const [accumulatedMinutes, setAccumulatedMinutes] = useState<number>(0);
  
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Synchronize timer duration upon preset changes
  useEffect(() => {
    if (isTicking) return; // Prevent overwriting a live ticking session
    let mins = 25;
    if (sessionType === "work") {
      if (durationPreset === "25") mins = 25;
      else if (durationPreset === "50") mins = 50;
      else mins = customMinutes;
    } else if (sessionType === "shortBreak") {
      mins = 5;
    } else {
      mins = 15;
    }
    setSecondsRemaining(mins * 60);
    setTotalSessionSeconds(mins * 60);
  }, [sessionType, durationPreset, customMinutes]);

  // Main ticking effect
  useEffect(() => {
    if (isTicking) {
      timerRef.current = setInterval(() => {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            handleTimerExpiration();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTicking, sessionType, totalSessionSeconds]);

  const handleTimerExpiration = () => {
    setIsTicking(false);
    if (timerRef.current) clearInterval(timerRef.current);

    // Audio beep simulation via Web Audio API browser synth
    try {
      if (soundEnabled) {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        
        // Dynamic motivational chime sequence
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, audioCtx.currentTime); // C5
        gainNode.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.6);
        
        osc.start();
        osc.stop(audioCtx.currentTime + 0.6);
      }
    } catch (e) {
      console.warn("Audio Context beep simulation failed:", e);
    }

    // Process minutes
    const elapsedMinutes = Math.round(totalSessionSeconds / 60);

    if (sessionType === "work") {
      setCompletedSessions((prev) => prev + 1);
      setAccumulatedMinutes((prev) => prev + elapsedMinutes);
      // Give feedback to user
      onSessionComplete(elapsedMinutes, 100); // 100% focus since completed normal run
      
      // Auto-switch to next logical state: short break
      alert(`🎉 Fantastic! You completed a ${elapsedMinutes}-minute Study Session. Let's rest for 5 minutes!`);
      setSessionType("shortBreak");
    } else {
      alert("🌴 Rest interval completed. Time to re-engage with your study materials!");
      setSessionType("work");
    }
  };

  const toggleTicking = () => {
    setIsTicking(!isTicking);
  };

  const resetTimer = () => {
    setIsTicking(false);
    let mins = 25;
    if (sessionType === "work") {
      if (durationPreset === "25") mins = 25;
      else if (durationPreset === "50") mins = 50;
      else mins = customMinutes;
    } else if (sessionType === "shortBreak") {
      mins = 5;
    } else {
      mins = 15;
    }
    setSecondsRemaining(mins * 60);
    setTotalSessionSeconds(mins * 60);
  };

  // Skip manual timer and record a custom direct study session (e.g. studied offline)
  const [offlineMins, setOfflineMins] = useState<string>("30");
  const handleOfflineSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const minutes = parseInt(offlineMins);
    if (!isNaN(minutes) && minutes > 0) {
      onSessionComplete(minutes, 90); // 90% default off-timer rating
      setAccumulatedMinutes((prev) => prev + minutes);
      setCompletedSessions((prev) => prev + 1);
      setOfflineMins("30");
      alert(`Successfully logged ${minutes} study minutes added to your daily progress!`);
    }
  };

  const formatTime = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const progressPercentage = ((totalSessionSeconds - secondsRemaining) / totalSessionSeconds) * 100;

  return (
    <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/[0.08] space-y-8 shadow-2xl backdrop-blur-md" id="study-timer-body">
      
      {/* Header section */}
      <div className="flex justify-between items-center">
        <div className="space-y-1">
          <span className="text-[10px] font-mono text-purple-400 font-extrabold uppercase tracking-[0.2em] block">
            FOCUS CATALYST
          </span>
          <h2 className="text-2xl font-black font-sans text-white uppercase flex items-center gap-2">
            Study Timer
            <Sparkles className="w-5 h-5 text-blue-400" />
          </h2>
        </div>

        {/* Audio feedback config */}
        <button
          onClick={() => setSoundEnabled(!soundEnabled)}
          className="p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-slate-400 hover:text-white hover:bg-white/[0.05] transition-all cursor-pointer"
          title={soundEnabled ? "Mute audio" : "Enable sound key"}
        >
          {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>
      </div>

      {/* Preset selections */}
      <div className="grid grid-cols-3 gap-3">
        <button
          onClick={() => {
            if (isTicking) return;
            setSessionType("work");
            setDurationPreset("25");
          }}
          className={`py-3 px-4 rounded-xl transition-all font-sans text-xs border font-extrabold uppercase tracking-wider cursor-pointer ${
            sessionType === "work" && durationPreset === "25"
              ? "bg-white border-white text-black font-black"
              : "bg-white/[0.02] border-white/[0.06] text-slate-400 hover:text-white"
          }`}
        >
          25 Mins
        </button>
        <button
          onClick={() => {
            if (isTicking) return;
            setSessionType("work");
            setDurationPreset("50");
          }}
          className={`py-3 px-4 rounded-xl transition-all font-sans text-xs border font-extrabold uppercase tracking-wider cursor-pointer ${
            sessionType === "work" && durationPreset === "50"
              ? "bg-white border-white text-black font-black"
              : "bg-white/[0.02] border-white/[0.06] text-slate-400 hover:text-white"
          }`}
        >
          50 Mins
        </button>
        <button
          onClick={() => {
            if (isTicking) return;
            setSessionType("work");
            setDurationPreset("custom");
          }}
          className={`py-3 px-4 rounded-xl transition-all font-sans text-xs border font-extrabold uppercase tracking-wider cursor-pointer ${
            sessionType === "work" && durationPreset === "custom"
              ? "bg-white border-white text-black font-black"
              : "bg-white/[0.02] border-white/[0.06] text-slate-400 hover:text-white"
          }`}
        >
          Custom
        </button>
      </div>

      {/* Custom minutes slider */}
      {durationPreset === "custom" && sessionType === "work" && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="space-y-3 bg-white/[0.02] p-4 rounded-2xl border border-white/[0.05]"
        >
          <div className="flex justify-between items-center text-xs font-mono text-slate-400">
            <span>Set Interval: {customMinutes} mins</span>
            <span>180 mins max</span>
          </div>
          <input
            type="range"
            min="5"
            max="180"
            step="5"
            disabled={isTicking}
            value={customMinutes}
            onChange={(e) => setCustomMinutes(Number(e.target.value))}
            className="w-full h-1 bg-white/[0.08] accent-purple-500 rounded-lg cursor-pointer"
          />
        </motion.div>
      )}

      {/* Mode quick toggles: Work vs Mini Break vs Big Break */}
      <div className="flex justify-center gap-3">
        <button
          onClick={() => { if (!isTicking) setSessionType("work"); }}
          className={`text-xs font-bold uppercase tracking-wider py-1.5 px-3 rounded-full border transition-all cursor-pointer ${
            sessionType === "work"
              ? "bg-purple-500/15 border-purple-500/30 text-purple-300Unified"
              : "border-transparent text-slate-500 hover:text-slate-300"
          }`}
        >
          💻 Focus
        </button>
        <button
          onClick={() => { if (!isTicking) setSessionType("shortBreak"); }}
          className={`text-xs font-bold uppercase tracking-wider py-1.5 px-3 rounded-full border transition-all cursor-pointer ${
            sessionType === "shortBreak"
              ? "bg-blue-500/15 border-blue-500/30 text-blue-300"
              : "border-transparent text-slate-500 hover:text-slate-300"
          }`}
        >
          ☕ Short Break
        </button>
        <button
          onClick={() => { if (!isTicking) setSessionType("longBreak"); }}
          className={`text-xs font-bold uppercase tracking-wider py-1.5 px-3 rounded-full border transition-all cursor-pointer ${
            sessionType === "longBreak"
              ? "bg-pink-500/15 border-pink-500/30 text-pink-300"
              : "border-transparent text-slate-500 hover:text-slate-300"
          }`}
        >
          🌳 Long Break
        </button>
      </div>

      {/* Main clock timer display */}
      <div className="relative py-12 flex flex-col items-center justify-center bg-black/60 rounded-3xl border border-white/[0.06] overflow-hidden">
        
        {/* Animated dynamic background grid */}
        <div className="absolute inset-0 bg-grid-white/[0.02] -z-10" />

        {/* Dynamic circular-like tracking progress bar border */}
        <div className="absolute top-0 left-0 h-1 bg-gradient-to-r from-purple-500 via-violet-500 to-blue-500 transition-all duration-300" style={{ width: `${progressPercentage}%` }} />

        <div className="text-center space-y-3">
          <span className="text-[10px] uppercase tracking-[0.25em] font-extrabold text-slate-500 font-mono">
            {sessionType === "work" ? "⏳ EFFORT ZONE ACTIVE" : "🌴 HEALING RECOVERY"}
          </span>
          <h3 className="text-7xl md:text-8xl font-mono font-black text-white tracking-widest select-none leading-none">
            {formatTime(secondsRemaining)}
          </h3>
          <p className="text-[11px] text-slate-500 font-mono">
            Target: {Math.round(totalSessionSeconds / 60)} minutes total.
          </p>
        </div>

        {/* Control Button Actions */}
        <div className="flex gap-4 mt-8">
          <button
            onClick={toggleTicking}
            id="btn-timer-toggle"
            className={`w-14 h-14 rounded-full flex items-center justify-center transition-all shadow-lg cursor-pointer ${
              isTicking
                ? "bg-red-600 hover:bg-red-500 text-white"
                : "bg-white hover:bg-slate-200 text-black hover:scale-105"
            }`}
          >
            {isTicking ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-1 fill-black" />}
          </button>
          <button
            onClick={resetTimer}
            id="btn-timer-reset"
            className="w-14 h-14 rounded-full bg-white/[0.03] border border-white/[0.08] text-slate-300 hover:text-white hover:bg-white/[0.06] transition-all flex items-center justify-center cursor-pointer"
            title="Reset timer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Fast Focus Mode Launcher */}
      <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-white/[0.04] border border-white/[0.08] text-purple-400 mt-0.5">
            <Monitor className="w-4 h-4" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-black uppercase text-slate-200 tracking-wide">Simulate Fullscreen Focus Cabin</h4>
            <p className="text-[11px] text-slate-500 leading-relaxed font-sans">
              Blocks external navigation menus, plays ambient music integration, and tracks distraction warnings instantly if you switch tabs.
            </p>
          </div>
        </div>
        <button
          onClick={() => {
            const mins = Math.round(totalSessionSeconds / 60);
            triggerFocusMode(mins);
          }}
          id="btn-trigger-focus-mode"
          className="w-full py-3 px-4 rounded-xl bg-white text-black hover:bg-slate-200 font-extrabold text-xs tracking-wide transition-all uppercase flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-white/5"
        >
          Enter Immersive Focus Cabin
          <ChevronRight className="w-4 h-4 stroke-[3]" />
        </button>
      </div>

      {/* Productivity stats this container session */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-black/40 p-3 rounded-2xl border border-white/[0.04]">
          <span className="text-[9px] text-slate-500 font-extrabold uppercase tracking-wider block mb-1">Sessions Finished</span>
          <span className="text-lg font-mono font-black text-purple-400">{completedSessions}</span>
        </div>
        <div className="bg-black/40 p-3 rounded-2xl border border-white/[0.04]">
          <span className="text-[9px] text-slate-500 font-extrabold uppercase tracking-wider block mb-1">Logged Minutes</span>
          <span className="text-lg font-mono font-black text-blue-400">{accumulatedMinutes} m</span>
        </div>
      </div>

      {/* Offline study log */}
      <form onSubmit={handleOfflineSubmit} className="pt-5 border-t border-white/[0.06] space-y-3">
        <h4 className="text-xs font-black text-slate-300 uppercase tracking-wider font-sans">Studied offline instead?</h4>
        <div className="flex gap-2">
          <input
            type="number"
            min="1"
            max="480"
            required
            value={offlineMins}
            onChange={(e) => setOfflineMins(e.target.value)}
            className="w-full bg-black border border-white/[0.08] text-xs font-mono rounded-xl px-4 py-3 text-center focus:border-white/20 outline-none text-white"
            placeholder="Mins studied"
          />
          <button
            type="submit"
            className="px-5 py-3 bg-white text-black font-extrabold hover:bg-slate-200 text-xs rounded-xl tracking-tight transition-all whitespace-nowrap cursor-pointer uppercase"
          >
            Log Activity
          </button>
        </div>
      </form>
    </div>
  );
}
