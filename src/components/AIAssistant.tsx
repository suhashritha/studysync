import React, { useState, useRef, useEffect } from "react";
import { Brain, Send, Flame, Clipboard, Sparkles, BookOpen, Lightbulb, HelpCircle, CheckCircle, RefreshCw } from "lucide-react";
import { User } from "../types";
import { askGemini } from "../studyService";
import { motion, AnimatePresence } from "motion/react";

interface AIAssistantProps {
  currentUser: User | null;
  selectedSubject?: string;
}

interface ChatHistoryItem {
  sender: "user" | "ai";
  text: string;
  simulated?: boolean;
}

export default function AIAssistant({ currentUser, selectedSubject = "Computer Science" }: AIAssistantProps) {
  const [messages, setMessages] = useState<ChatHistoryItem[]>([
    {
      sender: "ai",
      text: `**👋 Greetings, ${currentUser?.name || "Student"}!**

I am your **StudySync AI Companion**, backed by latest Gemini AI. Tell me what subject you are studying or click one of the quick actions below:
* **Explain a complex doubt** clearly
* **Generate a recall concept quiz**
* **Summarize active notes**
* **Create a daily productivity outline**`,
    }
  ]);
  const [inputText, setInputText] = useState<string>("");
  const [isCallingAPI, setIsCallingAPI] = useState<boolean>(false);
  const [subjectContext, setSubjectContext] = useState<string>(selectedSubject);
  
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isCallingAPI]);

  const handleSendPrompt = async (e?: React.FormEvent, customPrompt?: string) => {
    if (e) e.preventDefault();
    const promptToSend = (customPrompt || inputText).trim();
    if (!promptToSend || isCallingAPI) return;

    // Append user message
    setMessages((prev) => [...prev, { sender: "user", text: promptToSend }]);
    setInputText("");
    setIsCallingAPI(true);

    try {
      const chatHistoryForAPI = messages.map((m) => ({
        sender: m.sender,
        text: m.text,
      }));

      // Call studyService proxy
      const result = await askGemini(promptToSend, chatHistoryForAPI, subjectContext);
      
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: result.reply,
          simulated: result.simulated,
        },
      ]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: `**⚠️ Network Failure:**\nI couldn't contact my server backend to analyze that prompt. Please check your Gemini key configs!`,
        },
      ]);
    } finally {
      setIsCallingAPI(false);
    }
  };

  const handlesQuickTrigger = (topicType: "explain" | "quiz" | "summary" | "schedule" | "motivation") => {
    let prompt = "";
    if (topicType === "explain") {
      prompt = `Explain the core concept of Spaced Repetition vs Active Recall in the context of studying ${subjectContext}, referencing practical student examples.`;
    } else if (topicType === "quiz") {
      prompt = `Generate a 3-question conceptual quiz under ${subjectContext} with multiple choices (A, B, C) and clear explanations for answers.`;
    } else if (topicType === "summary") {
      prompt = `Please generate an easy-to-read bullet summary outlining the best study rules to build long-term consistency and memory retention.`;
    } else if (topicType === "schedule") {
      prompt = `Draft a realistic 4-hour mock Study Roster incorporating 50/10 Pomodoro blocks for preparing a final semester test on ${subjectContext}.`;
    } else {
      prompt = `Provide a powerful, highly encouraging motivational quote and positive mental frames to help a student who is feeling tired and distracted.`;
    }
    handleSendPrompt(undefined, prompt);
  };

  const handleCopy = (textToCopy: string) => {
    navigator.clipboard.writeText(textToCopy);
    alert("📝 Response layout copied to clipboard successfully!");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6" id="ai-coach-workspace">
      
      {/* Subject Context Selector (Left) */}
      <div className="lg:col-span-1 space-y-4 bg-slate-950 p-4 border border-slate-900 rounded-2xl block">
        <div className="space-y-1">
          <span className="text-[9px] uppercase tracking-widest font-mono text-purple-400 font-bold block">
            Target Focus Area
          </span>
          <h3 className="text-base font-bold text-white font-display flex items-center gap-2">
            <Brain className="w-4.5 h-4.5 text-purple-400" />
            AI Roster Config
          </h3>
        </div>

        <p className="text-[11px] text-slate-500 leading-normal select-none">
          Lock in your current major subject concept context. The AI Study Companion customizes its quiz layouts, explanations, and advice blocks based on this selector.
        </p>

        <div className="space-y-2 pt-2">
          <label className="text-[10px] text-slate-400 font-bold uppercase block">Current Subject Track</label>
          <select
            value={subjectContext}
            onChange={(e) => setSubjectContext(e.target.value)}
            className="w-full bg-slate-900 text-xs border border-slate-850 rounded-xl p-2.5 text-white focus:border-purple-500 outline-none"
          >
            <option value="Computer Science">Computer Science</option>
            <option value="Physics">Physics</option>
            <option value="Mathematics">Mathematics</option>
            <option value="Chemistry">Chemistry</option>
            <option value="Study Methods & Habit Science">Habit Science</option>
          </select>
        </div>

        {/* Suggestion Quick Chips */}
        <div className="pt-4 border-t border-slate-900 space-y-2.5">
          <label className="text-[10px] text-slate-400 font-bold uppercase block">Quick Action Prompts</label>
          
          <button
            onClick={() => handlesQuickTrigger("explain")}
            className="w-full text-left text-xs p-2.5 rounded-xl border border-slate-850 bg-slate-900/60 hover:bg-slate-900 hover:text-white text-slate-300 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Lightbulb className="w-4 h-4 text-purple-400 shrink-0" />
            Explain Concepts
          </button>
          
          <button
            onClick={() => handlesQuickTrigger("quiz")}
            className="w-full text-left text-xs p-2.5 rounded-xl border border-slate-850 bg-slate-900/60 hover:bg-slate-900 hover:text-white text-slate-300 transition-all flex items-center gap-2 cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-blue-400 shrink-0" />
            Generate Quiz
          </button>

          <button
            onClick={() => handlesQuickTrigger("summary")}
            className="w-full text-left text-xs p-2.5 rounded-xl border border-slate-850 bg-slate-900/60 hover:bg-slate-900 hover:text-white text-slate-300 transition-all flex items-center gap-2 cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-emerald-400 shrink-0" />
            Summarize Tips
          </button>

          <button
            onClick={() => handlesQuickTrigger("schedule")}
            className="w-full text-left text-xs p-2.5 rounded-xl border border-slate-850 bg-slate-900/60 hover:bg-slate-900 hover:text-white text-slate-300 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Clipboard className="w-4 h-4 text-yellow-400 shrink-0" />
            Draft Study Plan
          </button>

          <button
            onClick={() => handlesQuickTrigger("motivation")}
            className="w-full text-left text-xs p-2.5 rounded-xl border border-slate-850 bg-slate-900/60 hover:bg-slate-900 hover:text-white text-slate-300 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Flame className="w-4 h-4 text-orange-400 shrink-0" />
            Motivation Booster
          </button>
        </div>
      </div>

      {/* Main Chat Interface (Right) */}
      <div className="lg:col-span-3 flex flex-col justify-between bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden min-h-[500px]">
        
        {/* Chat Header */}
        <div className="p-4 bg-slate-950 border-b border-slate-850 flex justify-between items-center text-xs">
          <div className="space-y-1">
            <span className="text-[9px] font-mono tracking-widest font-bold text-purple-400">
              SYNAPSE CO-PILOT
            </span>
            <h4 className="text-base font-bold text-white font-display flex items-center gap-1.5">
              Chat Session with Companion
              <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
            </h4>
          </div>

          <span className="text-[10px] bg-slate-900 text-slate-400 px-2 py-1 rounded-lg">
            Context: {subjectContext}
          </span>
        </div>

        {/* Message Log */}
        <div className="p-4 space-y-4 overflow-y-auto max-h-[380px] min-h-[280px] flex-1">
          {messages.map((m, idx) => {
            const isAI = m.sender === "ai";

            return (
              <div
                key={idx}
                className={`flex flex-col max-w-[90%] space-y-1.5 ${isAI ? "mr-auto items-start animate-fade-in" : "ml-auto items-end"}`}
              >
                <span className="text-[10px] text-slate-500 font-mono">
                  {isAI ? "🤖 Companion AI" : "🧑 You"}
                </span>

                <div
                  className={`p-3.5 rounded-2xl text-xs leading-relaxed space-y-3 prose prose-invert font-sans max-w-full ${
                    isAI
                      ? "bg-slate-950 text-slate-200 border border-slate-850 rounded-tl-none"
                      : "bg-purple-600 text-white rounded-tr-none"
                  }`}
                >
                  {/* Clean Markdown manual simulation / render style spacing block */}
                  <div className="whitespace-pre-wrap leading-relaxed space-y-2">
                    {m.text}
                  </div>

                  {isAI && (
                    <div className="pt-2 border-t border-slate-850 flex items-center gap-3 text-[10px] text-slate-500 justify-between">
                      {m.simulated ? (
                        <span className="text-purple-400/80 font-mono">Simulated Mode</span>
                      ) : (
                        <span className="text-blue-400/80 font-mono">Active Gemini Line</span>
                      )}

                      <button
                        onClick={() => handleCopy(m.text)}
                        className="hover:text-slate-300 transition-all font-mono tracking-wider text-[9px] uppercase cursor-pointer"
                      >
                        [Copy text]
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Call Loader indicator */}
          {isCallingAPI && (
            <div className="mr-auto my-3 flex items-center gap-2 text-xs text-slate-500 font-mono">
              <RefreshCw className="w-3.5 h-3.5 animate-spin text-purple-400" />
              AI Study Companion is reading notes & conceptualizing explanations...
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Primary Prompt Form */}
        <form onSubmit={(e) => handleSendPrompt(e)} className="p-3 bg-slate-950 border-t border-slate-850 flex gap-2">
          <input
            type="text"
            required
            value={inputText}
            disabled={isCallingAPI}
            onChange={(e) => setInputText(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 text-slate-200 rounded-xl px-4 py-3 text-xs outline-none focus:border-purple-500 transition-all"
            placeholder={`Ask a doubt or request a quiz on ${subjectContext}...`}
          />
          <button
            type="submit"
            disabled={isCallingAPI}
            className="p-3 bg-purple-600 hover:bg-purple-500 disabled:bg-slate-800 disabled:text-slate-500 text-white rounded-xl transition-all cursor-pointer"
          >
            <Send className="w-4.5 h-4.5" />
          </button>
        </form>
      </div>
    </div>
  );
}
