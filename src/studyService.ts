import { User, Group, ChatMessage, VoiceRoom, StudyNote, StudyDoubt } from "./types";

const LOCAL_NOTES_KEY = "studysync_notes";
const LOCAL_DOUBTS_KEY = "studysync_doubts";

// Standard pre-filled items for study companion doubts and notes
const INITIAL_NOTES: StudyNote[] = [
  {
    id: "note-1",
    subject: "Computer Science",
    title: "Vite & React full-stack architectures",
    content: "Vite provides hot module replacement in development, while Express runs on port 3000 to manage api/gemini proxy endpoints securely. Using esbuild during production compiles our server securely into commonjs format.",
    updatedAt: "2026-06-11 11:15 AM",
  },
  {
    id: "note-2",
    subject: "Physics",
    title: "Quantum Entanglement & Superposition",
    content: "Energy states can reside in linear superpositions specified in quantum Hilbert space. Spooky action at a distance remains verified mathematically and physically through the Bell test experiments.",
    updatedAt: "2026-06-10 03:40 PM",
  }
];

const INITIAL_DOUBTS: StudyDoubt[] = [
  {
    id: "doubt-1",
    question: "Difference between Spaced Repetition and Active Recall?",
    subject: "Methods",
    answer: "Active recall forces your brain to retrieve knowledge directly from memory, while spaced repetition spaces those recall attempts progressively further apart to flatten the forgetting curve.",
    resolved: true,
    createdAt: "2026-06-09",
  },
  {
    id: "doubt-2",
    question: "How does Express middleware process routing chains?",
    subject: "Computer Science",
    resolved: false,
    createdAt: "2026-06-11",
  }
];

export async function askGemini(prompt: string, history: any[], subjectContext?: string, doubtMode?: boolean) {
  try {
    const res = await fetch("/api/gemini/assistant", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt, chatHistory: history, subjectContext, doubtMode }),
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || "Server issue responding");
    }
    return await res.json();
  } catch (err: any) {
    console.warn("Gemini fetch error, using simulator:", err);
    return {
      reply: `**🤖 StudySync offline fallback mode**\n\nI encountered a network or API configuration issue with Gemini. Here is some custom advice back:\n\n* Your core inquiry: **"${prompt}"**\n* Keep studying with small blocks, take a 5-minute break. Focus scores boost when you avoid window switching. Keep up the consistency block!`,
      simulated: true,
    };
  }
}

// User Profile Actions
export async function loginUser(email: string, password: string): Promise<User> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Invalid credentials" }));
    throw new Error(err.error || "Login connection failed.");
  }
  const data = await res.json();
  return data.user;
}

export async function registerUser(payload: any): Promise<User> {
  const res = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Email already taken" }));
    throw new Error(err.error || "Registration failed.");
  }
  const data = await res.json();
  return data.user;
}

export async function updateProfileOnServer(payload: { userId: string; [key: string]: any }): Promise<User> {
  const res = await fetch("/api/auth/profile", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error("Failed to update profile details");
  }
  const data = await res.json();
  return data.user;
}

export async function trackStudyTrack(userId: string, minutesAdded: number, focusScore?: number): Promise<User> {
  const res = await fetch("/api/auth/study-track", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, minutesAdded, focusScore }),
  });
  if (!res.ok) {
    throw new Error("Failed to record study updates on server");
  }
  const data = await res.json();
  return data.user;
}

// Group study rooms
export async function fetchGroups(): Promise<Group[]> {
  const res = await fetch("/api/groups");
  if (!res.ok) return [];
  const data = await res.json();
  return data.groups;
}

export async function createGroupOnServer(payload: { name: string; subject: string; dailyGoal: number; userId: string }): Promise<Group> {
  const res = await fetch("/api/groups/create", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error("Could not create study group");
  const data = await res.json();
  return data.group;
}

export async function joinGroupOnServer(groupId: string, userId: string): Promise<Group> {
  const res = await fetch("/api/groups/join", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ groupId, userId }),
  });
  if (!res.ok) throw new Error("Could not join specified study group");
  const data = await res.json();
  return data.group;
}

// Group chats
export async function fetchChatsForGroup(groupId: string): Promise<ChatMessage[]> {
  const res = await fetch(`/api/chats/${groupId}`);
  if (!res.ok) return [];
  const data = await res.json();
  return data.chats;
}

export async function sendGroupChatMessage(groupId: string, messagePayload: { userId: string; userName: string; text: string; emoji?: string; fileData?: string }): Promise<ChatMessage[]> {
  const res = await fetch(`/api/chats/${groupId}/send`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(messagePayload),
  });
  if (!res.ok) throw new Error("Failed sending chat message");
  const data = await res.json();
  return data.chats;
}

// Voice Study Rooms
export async function fetchVoiceRooms(): Promise<VoiceRoom[]> {
  const res = await fetch("/api/voice-rooms");
  if (!res.ok) return [];
  const data = await res.json();
  return data.rooms;
}

export async function joinVoiceRoomAction(roomId: string, studentName: string): Promise<VoiceRoom[]> {
  const res = await fetch("/api/voice-rooms/join", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ roomId, studentName }),
  });
  if (!res.ok) return [];
  const data = await res.json();
  return data.rooms;
}

export async function leaveVoiceRoomAction(roomId: string, studentName: string): Promise<VoiceRoom[]> {
  const res = await fetch("/api/voice-rooms/leave", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ roomId, studentName }),
  });
  if (!res.ok) return [];
  const data = await res.json();
  return data.rooms;
}

// Local Safety Alert & user mute block
export async function sendSafetyReport(payload: { reporterName: string; reportedName: string; reason: string; details: string }) {
  const res = await fetch("/api/admin/report", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return await res.json();
}

export async function blockUserAction(userName: string) {
  const res = await fetch("/api/admin/block-user", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userName }),
  });
  return await res.json();
}

// Local Storage Notes and doubts
export function loadLocalNotes(): StudyNote[] {
  const val = localStorage.getItem(LOCAL_NOTES_KEY);
  if (!val) {
    localStorage.setItem(LOCAL_NOTES_KEY, JSON.stringify(INITIAL_NOTES));
    return INITIAL_NOTES;
  }
  return JSON.parse(val);
}

export function saveLocalNotes(notes: StudyNote[]) {
  localStorage.setItem(LOCAL_NOTES_KEY, JSON.stringify(notes));
}

export function loadLocalDoubts(): StudyDoubt[] {
  const val = localStorage.getItem(LOCAL_DOUBTS_KEY);
  if (!val) {
    localStorage.setItem(LOCAL_DOUBTS_KEY, JSON.stringify(INITIAL_DOUBTS));
    return INITIAL_DOUBTS;
  }
  return JSON.parse(val);
}

export function saveLocalDoubts(doubts: StudyDoubt[]) {
  localStorage.setItem(LOCAL_DOUBTS_KEY, JSON.stringify(doubts));
}

// Admin Panel Fetch
export async function fetchAdminStats() {
  const res = await fetch("/api/admin/stats");
  if (!res.ok) return null;
  return await res.json();
}
