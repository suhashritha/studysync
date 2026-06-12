import React, { useState, useEffect } from "react";
import { Folder, FileText, Pencil, Trash2, CheckCircle2, Circle, AlertCircle, HelpCircle, Sparkles, Brain, PlusCircle, Search, RefreshCw } from "lucide-react";
import { StudyNote, StudyDoubt } from "../types";
import { loadLocalNotes, saveLocalNotes, loadLocalDoubts, saveLocalDoubts, askGemini } from "../studyService";
import { motion, AnimatePresence } from "motion/react";

interface WorkspaceNotesProps {
  onDoubtResolved?: () => void;
}

export default function WorkspaceNotes({ onDoubtResolved }: WorkspaceNotesProps) {
  const [notes, setNotes] = useState<StudyNote[]>([]);
  const [doubts, setDoubts] = useState<StudyDoubt[]>([]);

  // Filtering & Folders
  const [activeSubject, setActiveSubject] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Create Note Form state
  const [isCreatingNote, setIsCreatingNote] = useState<boolean>(false);
  const [noteTitle, setNoteTitle] = useState<string>("");
  const [noteSubject, setNoteSubject] = useState<string>("Computer Science");
  const [noteContent, setNoteContent] = useState<string>("");
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);

  // Doubt form state
  const [doubtQuestion, setDoubtQuestion] = useState<string>("");
  const [doubtSubject, setDoubtSubject] = useState<string>("Computer Science");
  const [isSolvingDoubtId, setIsSolvingDoubtId] = useState<string | null>(null);

  useEffect(() => {
    setNotes(loadLocalNotes());
    setDoubts(loadLocalDoubts());
  }, []);

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;

    let updatedList: StudyNote[] = [];
    
    if (editingNoteId) {
      // Modify
      updatedList = notes.map((item) =>
        item.id === editingNoteId
          ? {
              ...item,
              title: noteTitle,
              subject: noteSubject,
              content: noteContent,
              updatedAt: new Date().toLocaleString([], { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }),
            }
          : item
      );
      setEditingNoteId(null);
    } else {
      // Create new
      const newNote: StudyNote = {
        id: `note-${Date.now()}`,
        title: noteTitle,
        subject: noteSubject,
        content: noteContent,
        updatedAt: new Date().toLocaleString([], { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }),
      };
      updatedList = [newNote, ...notes];
    }

    setNotes(updatedList);
    saveLocalNotes(updatedList);
    
    // Clear forms
    setNoteTitle("");
    setNoteContent("");
    setIsCreatingNote(false);
  };

  const handleEditNoteTrigger = (note: StudyNote) => {
    setNoteTitle(note.title);
    setNoteSubject(note.subject);
    setNoteContent(note.content);
    setEditingNoteId(note.id);
    setIsCreatingNote(true);
  };

  const handleDeleteNote = (id: string) => {
    if (window.confirm("Are you sure you want to delete this study note card?")) {
      const updated = notes.filter((item) => item.id !== id);
      setNotes(updated);
      saveLocalNotes(updated);
    }
  };

  // doubts actions
  const handleAddDoubtSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!doubtQuestion.trim()) return;

    const newDoubt: StudyDoubt = {
      id: `doubt-${Date.now()}`,
      question: doubtQuestion,
      subject: doubtSubject,
      resolved: false,
      createdAt: new Date().toISOString().split("T")[0],
    };

    const updated = [newDoubt, ...doubts];
    setDoubts(updated);
    saveLocalDoubts(updated);
    setDoubtQuestion("");
  };

  const handleToggleDoubtResolved = (doubtId: string) => {
    const updated = doubts.map((item) =>
      item.id === doubtId ? { ...item, resolved: !item.resolved } : item
    );
    setDoubts(updated);
    saveLocalDoubts(updated);
    
    const d = updated.find((item) => item.id === doubtId);
    if (d?.resolved && onDoubtResolved) {
      onDoubtResolved(); // Trigger milestone triggers if needed
    }
  };

  // Solve doubt directly using Gemini Assistant proxy!
  const handleSolveDoubtWithAI = async (doubt: StudyDoubt) => {
    if (isSolvingDoubtId) return;
    setIsSolvingDoubtId(doubt.id);

    try {
      const response = await askGemini(
        `Explain this specific concept/question and solve it clearly: "${doubt.question}"`,
        [],
        doubt.subject,
        true // doubt mode
      );

      const updated = doubts.map((item) =>
        item.id === doubt.id
          ? {
              ...item,
              answer: response.reply,
              resolved: true,
            }
          : item
      );

      setDoubts(updated);
      saveLocalDoubts(updated);
      
      if (onDoubtResolved) {
        onDoubtResolved();
      }

      alert(`🌱 Doubt Solved by Synapse Assistant! "${doubt.question.slice(0, 30)}..." answered and marked Resolved.`);
    } catch (e) {
      console.error(e);
      alert("Fail to access Gemini Companion to solve doubt. Falling back.");
    } finally {
      setIsSolvingDoubtId(null);
    }
  };

  const handleDeleteDoubt = (doubtId: string) => {
    const updated = doubts.filter((item) => item.id !== doubtId);
    setDoubts(updated);
    saveLocalDoubts(updated);
  };

  const SUBJECT_FOLDERS = ["All", "Computer Science", "Physics", "Mathematics", "Methods", "General"];

  const filteredNotes = notes.filter((n) => {
    const sMatch = activeSubject === "All" || n.subject === activeSubject;
    const qMatch = n.title.toLowerCase().includes(searchQuery.toLowerCase()) || n.content.toLowerCase().includes(searchQuery.toLowerCase());
    return sMatch && qMatch;
  });

  const filteredDoubts = doubts.filter((d) => {
    const sMatch = activeSubject === "All" || d.subject === activeSubject;
    const qMatch = d.question.toLowerCase().includes(searchQuery.toLowerCase());
    return sMatch && qMatch;
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="notes-workspace-grid">
      
      {/* Search & Subject Folders (Left Rail - 3 Cols) */}
      <div className="lg:col-span-3 space-y-4">
        
        {/* Workspace controls */}
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl space-y-3">
          <div className="flex justify-between items-center">
            <h3 className="text-base font-bold font-display text-white flex items-center gap-2">
              <Folder className="w-5 h-5 text-purple-400" />
              Notebook Folders
            </h3>
            <button
              onClick={() => {
                setEditingNoteId(null);
                setNoteTitle("");
                setNoteContent("");
                setIsCreatingNote(true);
              }}
              className="p-1 text-purple-400 hover:text-white transition-all cursor-pointer"
              title="Add New Note Card"
            >
              <PlusCircle className="w-5.5 h-5.5" />
            </button>
          </div>

          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 text-[11px] text-white pl-8 pr-3 py-2 rounded-xl border border-slate-850 outline-none focus:border-purple-500 transition-all font-sans"
              placeholder="Search notes & doubts..."
            />
          </div>
        </div>

        {/* Subjects list */}
        <div className="space-y-1.5 bg-slate-900/40 p-2.5 rounded-2xl border border-slate-900/60">
          {SUBJECT_FOLDERS.map((sub) => (
            <button
              key={sub}
              onClick={() => setActiveSubject(sub)}
              className={`w-full text-left text-xs px-3 py-2 rounded-xl flex items-center justify-between transition-all cursor-pointer ${
                activeSubject === sub
                  ? "bg-purple-950/40 border border-purple-900/40 text-purple-300 font-bold"
                  : "hover:bg-slate-900 text-slate-500 hover:text-slate-300 border border-transparent"
              }`}
            >
              <span className="flex items-center gap-2">
                <Folder className={`w-4 h-4 ${activeSubject === sub ? "text-purple-400" : "text-slate-600"}`} />
                {sub} folder
              </span>
              <span className="text-[10px] font-mono text-slate-600">
                {notes.filter((n) => sub === "All" || n.subject === sub).length}
              </span>
            </button>
          ))}
        </div>

      </div>

      {/* Primary Study Notes (Centre - 5 Cols) */}
      <div className="lg:col-span-5 space-y-4">
        
        {isCreatingNote ? (
          <form onSubmit={handleSaveNote} className="bg-slate-900 border border-slate-800 p-5 rounded-2xl space-y-4 font-sans">
            <div className="flex justify-between items-center">
              <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-display">
                {editingNoteId ? "Edit Study Note Card" : "Draft New Study Card"}
              </h4>
              <button
                type="button"
                onClick={() => setIsCreatingNote(false)}
                className="text-slate-500 hover:text-white text-xs"
              >
                Cancel
              </button>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Note Title</label>
              <input
                type="text"
                required
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                className="w-full bg-slate-950 text-xs border border-slate-850 rounded-xl px-3 py-2 text-white focus:border-purple-500 outline-none"
                placeholder="e.g. active recall schedules"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Subject area</label>
                <select
                  value={noteSubject}
                  onChange={(e) => setNoteSubject(e.target.value)}
                  className="w-full bg-slate-950 text-xs border border-slate-850 rounded-xl p-2 text-white focus:border-purple-500 outline-none"
                >
                  <option value="Computer Science">Computer Science</option>
                  <option value="Physics">Physics</option>
                  <option value="Mathematics">Mathematics</option>
                  <option value="Methods">Methods</option>
                  <option value="General">General</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Content Body (Markdown supported)</label>
              <textarea
                required
                value={noteContent}
                rows={8}
                onChange={(e) => setNoteContent(e.target.value)}
                className="w-full bg-slate-950 text-xs border border-slate-850 rounded-xl p-3 text-white focus:border-purple-500 outline-none font-sans"
                placeholder="Write your study logs, class materials, formulas or explanations here..."
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs rounded-xl transition-all cursor-pointer"
            >
              {editingNoteId ? "Update Note Card" : "Write into notebook"}
            </button>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-between items-center bg-slate-900/30 p-3 rounded-xl border border-slate-900/60">
              <h4 className="text-xs font-bold uppercase tracking-widest text-slate-400 font-mono">
                Study Cards ({filteredNotes.length})
              </h4>
              <button
                onClick={() => setIsCreatingNote(true)}
                className="text-[10px] text-purple-400 hover:text-white font-semibold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
              >
                + Add Note Card
              </button>
            </div>

            <div className="space-y-3 max-h-[440px] overflow-y-auto">
              {filteredNotes.length === 0 ? (
                <div className="p-12 text-center text-slate-500 text-xs border border-slate-900/40 rounded-xl bg-slate-900/20">
                  Folder is empty of study cards. Add your class notes here!
                </div>
              ) : (
                filteredNotes.map((note) => (
                  <div key={note.id} className="p-4 bg-slate-900 border border-slate-850 rounded-xl space-y-3 relative group hover:border-slate-800 transition-all">
                    
                    <div className="flex justify-between items-start">
                      <div className="space-y-0.5">
                        <span className="text-[8px] font-mono tracking-widest font-bold uppercase text-purple-400">
                          ⛳ {note.subject}
                        </span>
                        <h5 className="text-sm font-semibold text-slate-100 font-display">
                          {note.title}
                        </h5>
                      </div>

                      {/* Notes card custom controls */}
                      <div className="flex gap-1">
                        <button
                          onClick={() => handleEditNoteTrigger(note)}
                          className="p-1 text-slate-500 hover:text-slate-300 transition-all cursor-pointer"
                          title="Edit note"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteNote(note.id)}
                          className="p-1 text-slate-500 hover:text-red-400 transition-all cursor-pointer"
                          title="Delete note"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed font-sans whitespace-pre-wrap truncate max-h-[64px]">
                      {note.content}
                    </p>

                    <div className="pt-2 border-t border-slate-950 flex justify-between items-center text-[9px] text-slate-500">
                      <span>Saved: {note.updatedAt}</span>
                      <span className="font-mono text-purple-400">Synced</span>
                    </div>

                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* Doubt board (Right - 4 Cols) */}
      <div className="lg:col-span-4 bg-slate-950 p-4 border border-slate-900 rounded-2xl space-y-4">
        
        <div className="space-y-1">
          <span className="text-[9px] uppercase tracking-widest font-bold text-blue-400 font-mono block">
            Doubt Board
          </span>
          <h3 className="text-base font-bold text-white font-display flex items-center gap-1.5">
            <HelpCircle className="w-4.5 h-4.5 text-blue-400" />
            Resolve Study Doubts
          </h3>
        </div>

        <p className="text-[11px] text-slate-500 leading-normal select-none">
          List unresolved subject doubts. You can trigger Companion AI directly to solve and explain and mark the doubt solved.
        </p>

        {/* Add Doubt Simple form */}
        <form onSubmit={handleAddDoubtSubmit} className="space-y-2.5 p-3 rounded-xl bg-slate-900 border border-slate-850">
          <div className="space-y-1">
            <input
              type="text"
              required
              value={doubtQuestion}
              onChange={(e) => setDoubtQuestion(e.target.value)}
              className="w-full bg-slate-950 text-xs border border-slate-850 rounded-lg px-2.5 py-1.5 text-white outline-none focus:border-blue-500 transition-all font-sans"
              placeholder="e.g. explain HMR inside Vite?"
            />
          </div>

          <div className="flex gap-2 justify-between items-center pt-1">
            <select
              value={doubtSubject}
              onChange={(e) => setDoubtSubject(e.target.value)}
              className="bg-slate-950 text-[10px] border border-slate-800 rounded px-1.5 py-1 text-slate-300"
            >
              <option value="Computer Science">Computer Science</option>
              <option value="Physics">Physics</option>
              <option value="Mathematics">Mathematics</option>
              <option value="Methods">Methods</option>
            </select>

            <button
              type="submit"
              className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-[10px] uppercase rounded transition-all cursor-pointer"
            >
              Post Doubt
            </button>
          </div>
        </form>

        {/* Doubts lists */}
        <div className="space-y-3 pt-2 max-h-[300px] overflow-y-auto">
          {filteredDoubts.length === 0 ? (
            <div className="p-6 text-center text-slate-600 text-xs">
              No active study doubts currently cataloged. Excellent study state!
            </div>
          ) : (
            filteredDoubts.map((doubt) => {
              const isSolvingThis = isSolvingDoubtId === doubt.id;

              return (
                <div key={doubt.id} className="p-3 bg-slate-900 border border-slate-850 rounded-xl space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <button
                      onClick={() => handleToggleDoubtResolved(doubt.id)}
                      className="p-0.5 text-slate-500 hover:text-purple-400 mt-0.5 cursor-pointer"
                      title={doubt.resolved ? "Unmark solved" : "Mark resolved"}
                    >
                      {doubt.resolved ? (
                        <CheckCircle2 className="w-4.5 h-4.5 text-purple-400" />
                      ) : (
                        <Circle className="w-4.5 h-4.5 text-slate-600" />
                      )}
                    </button>

                    <div className="flex-1 space-y-1">
                      <div className="flex justify-between items-center">
                        <span className="text-[8px] font-mono tracking-widest font-bold uppercase text-slate-500">
                          {doubt.subject}
                        </span>
                        <div className="flex gap-1.5 text-[9px] text-slate-500">
                          <span>{doubt.createdAt}</span>
                          <button onClick={() => handleDeleteDoubt(doubt.id)} className="text-red-500 hover:text-red-400 cursor-pointer">[Delete]</button>
                        </div>
                      </div>
                      <p className={`text-xs ${doubt.resolved ? "line-through text-slate-500 font-light" : "text-slate-200 font-medium font-sans"}`}>
                        {doubt.question}
                      </p>
                    </div>
                  </div>

                  {/* Render Answer box if exists */}
                  {doubt.answer && (
                    <div className="p-2.5 rounded-lg bg-slate-950 text-[11px] leading-relaxed text-slate-400 border border-slate-900 whitespace-pre-wrap font-sans">
                      <strong className="text-[10px] uppercase font-mono text-purple-400 block mb-1">Companion explanation:</strong>
                      {doubt.answer}
                    </div>
                  )}

                  {/* ask AI Companion Solve button */}
                  {!doubt.resolved && (
                    <button
                      onClick={() => handleSolveDoubtWithAI(doubt)}
                      disabled={isSolvingThis}
                      className="w-full py-1.5 mt-2 bg-gradient-to-r from-purple-950/20 to-blue-950/20 hover:from-purple-900/30 hover:to-blue-900/30 border border-purple-900/30 text-purple-300 font-bold text-[10px] uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer"
                    >
                      {isSolvingThis ? (
                        <RefreshCw className="w-3 h-3 animate-spin text-purple-400" />
                      ) : (
                        <Brain className="w-3.5 h-3.5 text-purple-400 animate-pulse" />
                      )}
                      {isSolvingThis ? "Analyzing concept..." : "Resolve with Synapse Coach"}
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>

      </div>
    </div>
  );
}
