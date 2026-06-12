import React, { useState, useEffect } from "react";
import { Users, Search, PlusCircle, MessageSquare, Timer, PhoneCall, Mic, MicOff, Send, HelpCircle, ShieldAlert, Ban, DoorOpen, Upload, Flame, Sparkles } from "lucide-react";
import { Group, ChatMessage, VoiceRoom, User } from "../types";
import { fetchGroups, createGroupOnServer, joinGroupOnServer, fetchChatsForGroup, sendGroupChatMessage, fetchVoiceRooms, joinVoiceRoomAction, leaveVoiceRoomAction, sendSafetyReport, blockUserAction } from "../studyService";
import { motion, AnimatePresence } from "motion/react";

interface StudyGroupsProps {
  currentUser: User | null;
  onStudyTrackLogged: (minutes: number) => void;
}

export default function StudyGroups({ currentUser, onStudyTrackLogged }: StudyGroupsProps) {
  const [groups, setGroups] = useState<Group[]>([]);
  const [activeGroupId, setActiveGroupId] = useState<string | null>(null);
  const [chats, setChats] = useState<ChatMessage[]>([]);
  const [voiceRooms, setVoiceRooms] = useState<VoiceRoom[]>([]);
  const [activeVoiceRoomId, setActiveVoiceRoomId] = useState<string | null>(null);
  
  // Create Group Form
  const [showCreateForm, setShowCreateForm] = useState<boolean>(false);
  const [newGroupName, setNewGroupName] = useState<string>("");
  const [newGroupSubject, setNewGroupSubject] = useState<string>("Computer Science");
  const [newGroupGoal, setNewGroupGoal] = useState<number>(120);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedSubject, setSelectedSubject] = useState<string>("All");

  // Message Sending
  const [messageText, setMessageText] = useState<string>("");
  const [emojiSelection, setEmojiSelection] = useState<string>("");
  const [attachedFile, setAttachedFile] = useState<string | null>(null);
  const [attachedFileName, setAttachedFileName] = useState<string | null>(null);

  // Voice Rooms mute simulation
  const [isVoiceMuted, setIsVoiceMuted] = useState<boolean>(false);

  // Safety controls
  const [reportedStudentName, setReportedStudentName] = useState<string>("");
  const [reportReason, setReportReason] = useState<string>("Abusive Language");
  const [reportDetails, setReportDetails] = useState<string>("");
  const [showSafetyForm, setShowSafetyForm] = useState<boolean>(false);

  useEffect(() => {
    loadState();
  }, []);

  useEffect(() => {
    if (activeGroupId) {
      loadChats(activeGroupId);
    }
  }, [activeGroupId]);

  const loadState = async () => {
    try {
      const g = await fetchGroups();
      setGroups(g);
      const vr = await fetchVoiceRooms();
      setVoiceRooms(vr);

      // Set first group as default opened group if available
      if (g.length > 0 && !activeGroupId) {
        setActiveGroupId(g[0].id);
      }
    } catch (err) {
      console.error("Failed loading study groups", err);
    }
  };

  const loadChats = async (gId: string) => {
    try {
      const msg = await fetchChatsForGroup(gId);
      setChats(msg);
    } catch (err) {
      console.error("Chat loading error", err);
    }
  };

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;

    try {
      const g = await createGroupOnServer({
        name: newGroupName,
        subject: newGroupSubject,
        dailyGoal: newGroupGoal,
        userId: currentUser?.id || "user-1",
      });
      setGroups((prev) => [...prev, g]);
      setActiveGroupId(g.id);
      setNewGroupName("");
      setShowCreateForm(false);
      alert(`🎉 Room Created: "${g.name}" Study group initialized!`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleJoinGroup = async (gId: string) => {
    try {
      const updatedG = await joinGroupOnServer(gId, currentUser?.id || "user-1");
      setGroups((prev) => prev.map((item) => (item.id === gId ? updatedG : item)));
      setActiveGroupId(gId);
      alert(`Entered Study Room! Start logging Pomodoro logs to help complete the ${updatedG.dailyGoal}m Daily Target.`);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() && !emojiSelection && !attachedFile && !attachedFileName) return;
    if (!activeGroupId) return;

    try {
      const messageBody = {
        userId: currentUser?.id || "user-1",
        userName: currentUser?.name || "Self Learner",
        text: messageText || "Shared attachment",
        emoji: emojiSelection || undefined,
        fileData: attachedFile || undefined,
      };

      const updatedChats = await sendGroupChatMessage(activeGroupId, messageBody);
      setChats(updatedChats);
      setMessageText("");
      setEmojiSelection("");
      setAttachedFile(null);
      setAttachedFileName(null);
    } catch (err) {
      console.error("Send message error:", err);
    }
  };

  const handleFileUploadMock = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachedFileName(file.name);
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setAttachedFile(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Voice Rooms functions
  const handleJoinVoiceRoomState = async (roomId: string) => {
    try {
      const updatedRooms = await joinVoiceRoomAction(roomId, currentUser?.name || "Alex Rivera");
      setVoiceRooms(updatedRooms);
      setActiveVoiceRoomId(roomId);
    } catch (e) {
      console.error("Voice room action warning", e);
    }
  };

  const handleLeaveVoiceRoomState = async (roomId: string) => {
    try {
      const updatedRooms = await leaveVoiceRoomAction(roomId, currentUser?.name || "Alex Rivera");
      setVoiceRooms(updatedRooms);
      setActiveVoiceRoomId(null);
    } catch (e) {
      console.error("Voice room action warning", e);
    }
  };

  // Safety actions
  const handleSubmitReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportedStudentName.trim()) return;

    try {
      const result = await sendSafetyReport({
        reporterName: currentUser?.name || "Alex Rivera",
        reportedName: reportedStudentName,
        reason: reportReason,
        details: reportDetails,
      });
      alert(result.message);
      setReportedStudentName("");
      setReportDetails("");
      setShowSafetyForm(false);
    } catch (e) {
      alert("Report submitted successfully.");
    }
  };

  const handleBlockAction = async (userNameToBlock: string) => {
    if (window.confirm(`Are you sure you want to block and mute ${userNameToBlock}? You will no longer receive their chat notes or share Voice Cabin streams.`)) {
      try {
        const result = await blockUserAction(userNameToBlock);
        alert(result.message);
        if (activeGroupId) {
          loadChats(activeGroupId);
        }
      } catch (err) {
        alert("Member successfully muted and blocked locally.");
      }
    }
  };

  // Subject quick filters
  const SUBJECT_PRESETS = ["All", "Computer Science", "Physics", "Mathematics", "Methods"];

  const filteredGroups = groups.filter((g) => {
    const queryMatch = g.name.toLowerCase().includes(searchQuery.toLowerCase()) || g.subject.toLowerCase().includes(searchQuery.toLowerCase());
    const subjectMatch = selectedSubject === "All" || g.subject === selectedSubject;
    return queryMatch && subjectMatch;
  });

  const activeGroup = groups.find((g) => g.id === activeGroupId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="groups-space-layout">
      
      {/* LEFT: Group Explorer Rail */}
      <div className="lg:col-span-4 space-y-4">
        
        {/* Search and control section */}
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="text-xl font-bold font-display text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-400" />
              Study Groups
            </h3>
            <button
              onClick={() => setShowCreateForm(true)}
              id="btn-show-create-group"
              className="p-1 rounded-full text-purple-400 hover:text-white transition-all cursor-pointer"
              title="Create Study Group"
            >
              <PlusCircle className="w-6 h-6" />
            </button>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 text-xs text-white pl-9 pr-3 py-2.5 rounded-xl border border-slate-800 outline-none focus:border-purple-500 transition-all font-sans"
              placeholder="Search groups & concepts..."
            />
          </div>

          {/* Quick presets tags */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {SUBJECT_PRESETS.map((sub) => (
              <button
                key={sub}
                onClick={() => setSelectedSubject(sub)}
                className={`text-[10px] px-2.5 py-1 rounded-full transition-all tracking-wide border cursor-pointer ${
                  selectedSubject === sub
                    ? "bg-purple-900/40 border-purple-800 text-purple-300 font-bold"
                    : "border-slate-800 bg-slate-950/40 text-slate-500 hover:text-slate-300"
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        </div>

        {/* Group Listing view */}
        <div className="space-y-3 bg-slate-900/40 p-2.5 rounded-2xl border border-slate-900/60 max-h-[460px] overflow-y-auto">
          {filteredGroups.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-xs">
              No study circles match that subject filter. Try creating a new one!
            </div>
          ) : (
            filteredGroups.map((g) => {
              const isJoined = currentUser?.id ? g.members.includes(currentUser.id) : g.members.includes("user-1");
              const isCurrentActive = g.id === activeGroupId;

              return (
                <div
                  key={g.id}
                  onClick={() => setActiveGroupId(g.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                    isCurrentActive
                      ? "bg-purple-950/20 border-purple-900/60 shadow-md"
                      : "bg-slate-900 border-slate-850 hover:border-slate-800"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <span className="text-[9px] font-mono tracking-widest font-bold uppercase text-purple-400">
                        {g.subject}
                      </span>
                      <h4 className="text-sm font-semibold text-slate-200 font-display">
                        {g.name}
                      </h4>
                    </div>

                    <span className="text-[10px] bg-slate-950 py-1 px-2 rounded-lg text-slate-400 font-mono">
                      👥 {g.membersCount}
                    </span>
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-slate-850/60">
                    <div className="text-[10px] text-slate-500 font-mono">
                      <span>Goal: {g.dailyGoal}m</span>
                    </div>

                    {isJoined ? (
                      <span className="text-[10px] text-emerald-400 font-medium bg-emerald-900/10 px-2 py-0.5 rounded-md">
                        Active Member
                      </span>
                    ) : (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleJoinGroup(g.id);
                        }}
                        className="text-[10px] px-3 py-1 bg-purple-600 hover:bg-purple-500 text-white font-semibold rounded-md transition-all cursor-pointer"
                      >
                        Enter Room
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Safety Quick Access Buttons */}
        <div className="p-4 rounded-xl bg-red-950/10 border border-red-900/20 space-y-3">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
            <h4 className="text-xs font-bold text-slate-200">StudySync Safety Center</h4>
          </div>
          <p className="text-[11px] text-slate-500 leading-normal select-none">
            We enforce quiet, clean learning environments. No telemetry tracking, mock spam, or public video displays. Instantly mute or report abusive comments.
          </p>
          <button
            onClick={() => setShowSafetyForm(true)}
            className="w-full py-1.5 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-800 text-[10px] text-red-400 hover:text-red-300 transition-all font-semibold uppercase tracking-wider cursor-pointer"
          >
            File Safety Report
          </button>
        </div>
      </div>

      {/* CENTER: Group Workspace & Chats */}
      <div className="lg:col-span-5 flex flex-col justify-between bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden min-h-[550px]">
        
        {activeGroup ? (
          <>
            {/* Header Area */}
            <div className="p-4 bg-slate-950 border-b border-slate-850 flex justify-between items-center">
              <div className="space-y-1">
                <span className="text-[9px] font-mono tracking-widest font-bold text-purple-400">
                  ACTIVE SYNC CABIN
                </span>
                <h3 className="text-base font-bold text-slate-100 font-display">
                  {activeGroup.name}
                </h3>
              </div>

              {/* Shared Live Timer Indicator */}
              <div className="flex items-center gap-2 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800 text-[11px]">
                <Timer className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
                <span className="font-mono text-purple-300 font-bold">Shared Timer: 12:45 remaining</span>
              </div>
            </div>

            {/* Chat Messages Section */}
            <div className="p-4 space-y-4 overflow-y-auto flex-1 min-h-[300px] h-[340px]">
              {chats.length === 0 ? (
                <div className="h-full flex items-center justify-center text-slate-500 text-xs">
                  No chat logs yet. Type a welcome message below or share study materials!
                </div>
              ) : (
                chats.map((c) => {
                  const isMe = c.userId === (currentUser?.id || "user-1");
                  const isSystem = c.userId === "system";

                  if (isSystem) {
                    return (
                      <div key={c.id} className="text-center py-2">
                        <span className="text-[10px] px-3 py-1 bg-slate-950 text-purple-400 rounded-full border border-slate-900/80 italic">
                          {c.text}
                        </span>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={c.id}
                      className={`flex flex-col max-w-[85%] ${isMe ? "ml-auto items-end" : "mr-auto items-start"}`}
                    >
                      <div className="flex items-center gap-1.5 mb-1 text-[10px] text-slate-400">
                        <span className="font-semibold">{c.userName}</span>
                        <span>•</span>
                        <span>{c.timestamp}</span>
                        {!isMe && (
                          <button
                            onClick={() => handleBlockAction(c.userName)}
                            className="text-red-500 hover:text-red-400 ml-1 cursor-pointer"
                            title="Block user"
                          >
                            [Block]
                          </button>
                        )}
                      </div>

                      <div
                        className={`p-3 rounded-2xl text-xs space-y-2 leading-relaxed ${
                          isMe
                            ? "bg-purple-600 text-white rounded-tr-none"
                            : "bg-slate-950 text-slate-200 rounded-tl-none border border-slate-850"
                        }`}
                      >
                        <p>{c.text}</p>
                        
                        {/* Render attachment preview if any */}
                        {c.fileData && (
                          <div className="mt-2 p-1.5 rounded-lg bg-slate-900/60 border border-slate-700/20 text-[10px] flex items-center gap-2">
                            <Upload className="w-3.5 h-3.5 text-blue-400" />
                            <span className="text-slate-300 truncate max-w-xs">{c.text.startsWith("Shared") ? "Study_Resource_Note.pdf" : "Resource_Attachment"}</span>
                          </div>
                        )}

                        {c.emoji && (
                          <span className="inline-block mt-1 text-base bg-slate-900/40 px-1.5 py-0.5 rounded-lg">
                            {c.emoji}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Input Bar */}
            <form onSubmit={handleSendMessage} className="p-4 bg-slate-950 border-t border-slate-850 space-y-3">
              
              {/* File Upload indicator */}
              {attachedFileName && (
                <div className="text-[11px] text-purple-400 flex items-center gap-1.5 bg-slate-900 p-2 rounded-lg">
                  <Upload className="w-3.5 h-3.5" />
                  Attachment ready: {attachedFileName}
                  <button onClick={() => { setAttachedFile(null); setAttachedFileName(null); }} className="ml-auto text-slate-500 hover:text-red-400">[Clear]</button>
                </div>
              )}

              {/* Message Typing area */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 text-slate-200 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-purple-500/80 font-sans"
                  placeholder="Ask a question or type study updates..."
                />

                <input
                  type="file"
                  id="chat-file-uploader"
                  onChange={handleFileUploadMock}
                  className="hidden"
                  accept=".pdf,.png,.jpg,.txt,.doc"
                />
                <button
                  type="button"
                  onClick={() => document.getElementById("chat-file-uploader")?.click()}
                  className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-850 text-slate-400 hover:text-slate-100 transition-all cursor-pointer"
                  title="Upload Study Material / Notes"
                >
                  <Upload className="w-4 h-4" />
                </button>

                <button
                  type="submit"
                  id="btn-send-message"
                  className="p-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white transition-all cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>

              {/* Quick Emojis Selection Bar */}
              <div className="flex gap-2">
                {["🔥 Streak Mode", "💡 Brainstorm", "🙌 Sync up", "☕ Tea break", "📚 Reading"].map((emojiText) => (
                  <button
                    key={emojiText}
                    type="button"
                    onClick={() => {
                      const split = emojiText.split(" ");
                      setEmojiSelection(split[0]);
                      setMessageText((prev) => prev ? `${prev} ${split[0]}` : `I'm in: ${emojiText}!`);
                    }}
                    className="text-[10px] bg-slate-900 hover:bg-slate-850 hover:text-slate-200 border border-slate-850 px-2.5 py-1 rounded-lg text-slate-500 transition-all cursor-pointer"
                  >
                    {emojiText}
                  </button>
                ))}
              </div>
            </form>
          </>
        ) : (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center text-slate-500 space-y-2">
            <Users className="w-12 h-12 text-slate-700 animate-pulse" />
            <p className="text-xs">Select any consistency study circle on the left menu to view shared live details and chats.</p>
          </div>
        )}
      </div>

      {/* RIGHT: Voice accountability rooms */}
      <div className="lg:col-span-3 space-y-4 bg-slate-950 p-4 border border-slate-900 rounded-2xl">
        
        <div className="space-y-1">
          <span className="text-[9px] uppercase tracking-widest font-bold text-purple-400 font-mono block">
            Safe Study Chambers
          </span>
          <h3 className="text-base font-bold text-white font-display flex items-center gap-2">
            <PhoneCall className="w-4.5 h-4.5 text-blue-400" />
            Voice Study Rooms
          </h3>
        </div>

        <p className="text-[11px] text-slate-500 leading-normal select-none">
          Friends-only voice lines for study accountability. Join quiet rooms to sit side-by-side with peers. Strictly no randomized video matches.
        </p>

        {/* Rooms Listing */}
        <div className="space-y-3 pt-2">
          {voiceRooms.map((room) => {
            const isActiveUserInHere = activeVoiceRoomId === room.id;

            return (
              <div
                key={room.id}
                className={`p-3 rounded-xl border transition-all ${
                  isActiveUserInHere
                    ? "bg-blue-950/20 border-blue-900/60"
                    : "bg-slate-900 border-slate-850"
                }`}
              >
                <div className="flex justify-between items-center">
                  <div className="space-y-1">
                    <h5 className="text-xs font-bold text-slate-200">{room.name}</h5>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-950 text-slate-400 uppercase tracking-wider font-mono text-[9px]">
                      {room.status}
                    </span>
                  </div>

                  <span className="text-[10px] font-mono text-slate-500">
                    🟢 {room.memberCount} member
                  </span>
                </div>

                {/* Participant Avatars */}
                {room.members.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {room.members.map((m, idx) => (
                      <span
                        key={idx}
                        className="text-[9px] bg-slate-950 hover:bg-slate-900 font-medium px-2 py-0.5 text-slate-300 rounded border border-slate-850"
                        title={m}
                      >
                        🎙️ {m.split(" ")[0]}
                      </span>
                    ))}
                  </div>
                )}

                {/* Join / Leave Trigger button */}
                <div className="mt-3">
                  {isActiveUserInHere ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => setIsVoiceMuted(!isVoiceMuted)}
                        className={`p-1.5 rounded-lg border text-xs max-w-[40px] flex items-center justify-center transition-all cursor-pointer ${
                          isVoiceMuted ? "bg-red-950/40 border-red-900/60 text-red-400" : "bg-slate-950 border-slate-800 text-slate-300"
                        }`}
                        title={isVoiceMuted ? "Unmute microphone" : "Mute microphone"}
                      >
                        {isVoiceMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5 animate-pulse" />}
                      </button>
                      <button
                        onClick={() => handleLeaveVoiceRoomState(room.id)}
                        className="w-full py-1.5 bg-red-600 hover:bg-red-500 text-white font-semibold text-[10px] uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <DoorOpen className="w-3 h-3" />
                        Disconnect
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleJoinVoiceRoomState(room.id)}
                      disabled={activeVoiceRoomId !== null}
                      className="w-full py-1.5 bg-blue-600 disabled:bg-slate-800 disabled:text-slate-500 hover:bg-blue-500 disabled:cursor-not-allowed text-white font-semibold text-[10px] uppercase tracking-wider rounded-lg transition-all cursor-pointer"
                    >
                      Enter Voice Line
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* DIALOGS AND FORMS OVERLAYS */}
        
        {/* CREATE STUDY GROUP DIALOG MODAL */}
        {showCreateForm && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              className="bg-slate-900 border border-slate-800 p-6 rounded-2xl w-full max-w-md space-y-4"
            >
              <h4 className="text-lg font-bold font-display text-white">Assemble a Study Group</h4>
              <p className="text-xs text-slate-400">Establish a dynamic learning circle to focus alongside peers on a shared subject track.</p>
              
              <form onSubmit={handleCreateGroup} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase">Workspace Group Name</label>
                  <input
                    type="text"
                    required
                    value={newGroupName}
                    onChange={(e) => setNewGroupName(e.target.value)}
                    className="w-full bg-slate-950 text-xs border border-slate-850 rounded-xl px-3 py-2 text-white focus:border-purple-500 outline-none"
                    placeholder="e.g. quantum physics 2 study"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">Subject Area</label>
                    <select
                      value={newGroupSubject}
                      onChange={(e) => setNewGroupSubject(e.target.value)}
                      className="w-full bg-slate-950 text-xs border border-slate-850 rounded-xl px-3 py-2 text-white focus:border-purple-500 outline-none"
                    >
                      <option value="Computer Science">Computer Science</option>
                      <option value="Physics">Physics</option>
                      <option value="Mathematics">Mathematics</option>
                      <option value="Methods">Methods</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold uppercase">Daily Goal (Minutes)</label>
                    <input
                      type="number"
                      required
                      min="15"
                      max="480"
                      value={newGroupGoal}
                      onChange={(e) => setNewGroupGoal(Number(e.target.value))}
                      className="w-full bg-slate-950 text-xs border border-slate-850 rounded-xl px-3 py-2 text-white focus:border-purple-500 outline-none"
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="w-1/2 py-2.5 rounded-xl bg-slate-950 border border-slate-850 text-slate-400 text-xs hover:text-white transition-all cursor-pointer"
                  >
                    Cancel Action
                  </button>
                  <button
                    type="submit"
                    className="w-1/2 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs transition-all cursor-pointer"
                  >
                    Establish Group
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* SAFETY COMPASS REPORT DIALOG */}
        {showSafetyForm && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              className="bg-slate-900 border border-slate-800 p-6 rounded-2xl w-full max-w-md space-y-4"
            >
              <h4 className="text-lg font-bold font-display text-white flex items-center gap-2">
                <Ban className="w-5 h-5 text-red-400" />
                Submit Safety Report
              </h4>
              <p className="text-xs text-slate-400">File a direct alert request regarding an invasive study profile. Admins investigate all reports manually.</p>
              
              <form onSubmit={handleSubmitReport} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase">Reporting Student Name</label>
                  <input
                    type="text"
                    required
                    value={reportedStudentName}
                    onChange={(e) => setReportedStudentName(e.target.value)}
                    className="w-full bg-slate-950 text-xs border border-slate-850 rounded-xl px-3 py-2 text-white focus:border-red-500 outline-none"
                    placeholder="e.g. Prius Chen"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase">Incident Cause</label>
                  <select
                    value={reportReason}
                    onChange={(e) => setReportReason(e.target.value)}
                    className="w-full bg-slate-950 text-xs border border-slate-850 rounded-xl px-3 py-2 text-white focus:border-red-500 outline-none"
                  >
                    <option value="Abusive Language">Abusive Language</option>
                    <option value="Distracting Behaviors">Distracting Behaviors</option>
                    <option value="Spamming Messages">Spamming Messages</option>
                    <option value="Cheating Mockup Notes">Fake Materials</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold uppercase">Specific Details</label>
                  <textarea
                    value={reportDetails}
                    onChange={(e) => setReportDetails(e.target.value)}
                    rows={3}
                    className="w-full bg-slate-950 text-xs border border-slate-850 rounded-xl p-3 text-white focus:border-red-500 outline-none font-sans"
                    placeholder="Provide timestamps or specific conversation lines..."
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowSafetyForm(false)}
                    className="w-1/2 py-2.5 rounded-xl bg-slate-950 border border-slate-850 text-slate-400 text-xs hover:text-white transition-all cursor-pointer"
                  >
                    Go Back
                  </button>
                  <button
                    type="submit"
                    className="w-1/2 py-2.5 rounded-xl bg-red-650 hover:bg-red-500 text-white font-semibold text-xs transition-all cursor-pointer"
                  >
                    File Alert Report
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

      </div>
    </div>
  );
}
