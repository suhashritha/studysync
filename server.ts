import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dns from "dns";
import dotenv from "dotenv";

dotenv.config();

// Ensure localhost resolves quickly
if (dns.setDefaultResultOrder) {
  dns.setDefaultResultOrder("ipv4first");
}

let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  try {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
    console.log("Gemini client initialized successfully.");
  } catch (error) {
    console.error("Failed to initialize Gemini client:", error);
  }
} else {
  console.log("GEMINI_API_KEY environment variable is missing; running AI in simulation mode.");
}

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "50mb" }));

// Pre-seeded database state
const INITIAL_USERS = [
  {
    id: "user-1",
    name: "Alex Rivera",
    email: "alex@studysync.edu",
    password: "password123",
    college: "Stanford University",
    branch: "Computer Science",
    year: "3rd Year",
    streak: 15,
    longestStreak: 28,
    todayStudyTime: 120, // minutes
    dailyGoal: 180, // minutes
    totalStudyTime: 5400, // minutes
    focusScore: 92,
    studyHoursByDay: [45, 90, 120, 60, 180, 150, 120], // Mon-Sun
    bio: "Dedicated CS major focused on machine learning. Always looking for study group partners!",
    badges: ["First Session", "5 Hours Studied", "10 Days Consistent", "Focused Learner"],
  },
  {
    id: "user-2",
    name: "Priya Sharma",
    email: "priya@studysync.edu",
    college: "IIT Bombay",
    branch: "Electrical Engineering",
    year: "4th Year",
    streak: 22,
    longestStreak: 30,
    todayStudyTime: 160,
    dailyGoal: 150,
    totalStudyTime: 8200,
    focusScore: 95,
    badges: ["First Session", "5 Hours Studied", "10 Days Consistent", "Fifty Hours Club", "Consistent Master"],
  },
  {
    id: "user-3",
    name: "Elena Rostova",
    email: "elena@studysync.edu",
    college: "MIT",
    branch: "Physics",
    year: "2nd Year",
    streak: 8,
    longestStreak: 14,
    todayStudyTime: 75,
    dailyGoal: 120,
    totalStudyTime: 3100,
    focusScore: 88,
    badges: ["First Session", "5 Hours Studied", "Focused Learner"],
  },
  {
    id: "user-4",
    name: "Marcus Chen",
    email: "marcus@studysync.edu",
    college: "Berkeley",
    branch: "Mechanical Engineering",
    year: "1st Year",
    streak: 4,
    longestStreak: 9,
    todayStudyTime: 40,
    dailyGoal: 90,
    totalStudyTime: 1400,
    focusScore: 85,
    badges: ["First Session"],
  }
];

const INITIAL_GROUPS = [
  {
    id: "group-1",
    name: "Al & ML Mastery",
    subject: "Computer Science",
    membersCount: 14,
    dailyGoal: 180, // minutes
    members: ["user-1", "user-2", "user-3"],
    sharedTimerState: {
      active: true,
      timeRemaining: 1520, // seconds (approx 25 mins)
      sessionType: "work",
      sessionCount: 2,
    },
    progress: 82, // percentage completed today
  },
  {
    id: "group-2",
    name: "Quantum Mechanics study",
    subject: "Physics",
    membersCount: 8,
    dailyGoal: 120,
    members: ["user-1", "user-3"],
    sharedTimerState: {
      active: false,
      timeRemaining: 3000,
      sessionType: "work",
      sessionCount: 1,
    },
    progress: 55,
  },
  {
    id: "group-3",
    name: "Cal Math Prep Group",
    subject: "Mathematics",
    membersCount: 22,
    dailyGoal: 150,
    members: ["user-2"],
    sharedTimerState: {
      active: false,
      timeRemaining: 1500,
      sessionType: "work",
      sessionCount: 0,
    },
    progress: 40,
  }
];

const INITIAL_CHATS: Record<string, any[]> = {
  "group-1": [
    { id: "msg-1", userId: "user-2", userName: "Priya Sharma", text: "Hey everyone! Ready for the Pomodoro push today?", timestamp: "10:24 AM", emoji: "🔥" },
    { id: "msg-2", userId: "user-3", userName: "Elena Rostova", text: "Yes! Currently reviewing neural network architectures. Let's sync.", timestamp: "10:25 AM" },
    { id: "msg-3", userId: "user-1", userName: "Alex Rivera", text: "Starting a 50/10 custom session. Let's join the shared timer!", timestamp: "10:26 AM", emoji: "🙌" }
  ],
  "group-2": [
    { id: "msg-1b", userId: "user-3", userName: "Elena Rostova", text: "The Schrödinger formulation notes have been added to the doubts board. Please review them.", timestamp: "Yesterday" }
  ],
  "group-3": []
};

// In-Memory database
let db = {
  users: [...INITIAL_USERS],
  groups: [...INITIAL_GROUPS],
  chats: { ...INITIAL_CHATS },
  voiceRooms: [
    { id: "room-1", name: "CS Core Room 💻", memberCount: 3, members: ["Alex Rivera", "Priya Sharma", "Elena Rostova"], status: "Active" },
    { id: "room-2", name: "Quiet Study Hub 🤫", memberCount: 1, members: ["Marcus Chen"], status: "Silent Work" }
  ],
  reports: [] as any[],
  blockedUsers: [] as string[]
};

// ----------------------------------------------------
// API ROUTES
// ----------------------------------------------------

// 1. Auth routes
app.post("/api/auth/register", (req: Request, res: Response) => {
  const { name, email, password, college, branch, year } = req.body;

  if (!email || !password) {
    res.status(400).json({ error: "Email and password are required." });
    return;
  }

  const existing = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    // If already registered, update their parameters and allow login anyway!
    if (name) existing.name = name;
    existing.password = password;
    if (college) existing.college = college;
    if (branch) existing.branch = branch;
    if (year) existing.year = year;
    res.status(200).json({ message: "Login successful (already registered)!", user: existing });
    return;
  }

  const defaultName = name || (email.includes("@") ? email.split("@")[0].split(".")[0] : email);
  const formattedName = defaultName.charAt(0).toUpperCase() + defaultName.slice(1);

  const newUser = {
    id: `user-${Date.now()}`,
    name: formattedName,
    email,
    password,
    college: college || "Self Study University",
    branch: branch || "General Education",
    year: year || "1st Year",
    streak: 1,
    longestStreak: 1,
    todayStudyTime: 0,
    dailyGoal: 120,
    totalStudyTime: 0,
    focusScore: 100,
    studyHoursByDay: [0, 0, 0, 0, 0, 0, 0],
    bio: "Passionate about learning new things with StudySync!",
    badges: ["First Session"],
  };

  db.users.push(newUser);
  res.status(201).json({ message: "Registration successful!", user: newUser });
});

app.post("/api/auth/login", (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ error: "Email and password are required." });
    return;
  }

  let user = db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());

  if (!user) {
    // Dynamically register on the scan! Allow ANY login combinations
    const defaultName = email.includes("@") ? email.split("@")[0].split(".")[0] : email;
    const formattedName = defaultName.charAt(0).toUpperCase() + defaultName.slice(1);
    
    user = {
      id: `user-${Date.now()}`,
      name: formattedName,
      email,
      password,
      college: "Self Study University",
      branch: "General Education",
      year: "1st Year",
      streak: 1,
      longestStreak: 1,
      todayStudyTime: 0,
      dailyGoal: 120,
      totalStudyTime: 0,
      focusScore: 100,
      studyHoursByDay: [0, 0, 0, 0, 0, 0, 0],
      bio: "Passionate about learning new things with StudySync!",
      badges: ["First Session"],
    };
    db.users.push(user);
  } else {
    // Allow login with any password - simply sync current password
    user.password = password;
  }

  res.status(200).json({ user });
});

// Update Profile
app.put("/api/auth/profile", (req: Request, res: Response) => {
  const { userId, bio, dailyGoal, name, college, branch, year } = req.body;
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  if (bio !== undefined) user.bio = bio;
  if (dailyGoal !== undefined) user.dailyGoal = Number(dailyGoal);
  if (name !== undefined) user.name = name;
  if (college !== undefined) user.college = college;
  if (branch !== undefined) user.branch = branch;
  if (year !== undefined) user.year = year;

  res.status(200).json({ message: "Profile updated successfully!", user });
});

// Update Study Time / Focus
app.post("/api/auth/study-track", (req: Request, res: Response) => {
  const { userId, minutesAdded, focusScore } = req.body;
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    res.status(404).json({ error: "User not found" });
    return;
  }

  user.todayStudyTime += minutesAdded;
  user.totalStudyTime += minutesAdded;

  // Append minutes to today's entry (simulate last element in array represent today)
  const todayIdx = new Date().getDay() === 0 ? 6 : new Date().getDay() - 1; // Mon-Sun index
  if (user.studyHoursByDay && user.studyHoursByDay[todayIdx] !== undefined) {
    user.studyHoursByDay[todayIdx] += minutesAdded;
  } else {
    user.studyHoursByDay = [0, 0, 0, 0, 0, 0, minutesAdded];
  }

  // Focus score rolling calculation
  if (focusScore) {
    user.focusScore = Math.round((user.focusScore * 4 + focusScore) / 5);
  }

  // Badge unlock check
  if (user.totalStudyTime >= 300 && !user.badges.includes("5 Hours Studied")) {
    user.badges.push("5 Hours Studied");
  }
  if (user.totalStudyTime >= 3000 && !user.badges.includes("Fifty Hours Club")) {
    user.badges.push("Fifty Hours Club");
  }
  if (user.totalStudyTime >= 6000 && !user.badges.includes("100 Hours Studied")) {
    user.badges.push("100 Hours Studied");
  }

  res.status(200).json({ user });
});

// Admin Stats
app.get("/api/admin/stats", (req: Request, res: Response) => {
  res.status(200).json({
    totalUsersCount: db.users.length,
    activeStudyGroupsCount: db.groups.length,
    totalReportedCount: db.reports.length,
    voiceRoomsCount: db.voiceRooms.length,
    usersList: db.users.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      college: u.college,
      streak: u.streak,
      totalStudyTime: u.totalStudyTime,
    })),
    reports: db.reports,
  });
});

// Admin Moderation / Safety
app.post("/api/admin/report", (req: Request, res: Response) => {
  const { reporterName, reportedName, reason, details } = req.body;
  if (!reportedName || !reason) {
    res.status(400).json({ error: "Report requires candidate name and valid reason." });
    return;
  }

  const reportId = `rep-${Date.now()}`;
  const newReport = {
    id: reportId,
    reporterName: reporterName || "Anonymous Student",
    reportedName,
    reason,
    details: details || "No details provided.",
    status: "Pending Investigation",
    timestamp: new Date().toLocaleString(),
  };

  db.reports.push(newReport);
  res.status(201).json({ message: "Safety Alert submitted. Admins will review immediately.", report: newReport });
});

app.post("/api/admin/block-user", (req: Request, res: Response) => {
  const { userName } = req.body;
  if (!userName) {
    res.status(400).json({ error: "User name required to block" });
    return;
  }

  if (!db.blockedUsers.includes(userName)) {
    db.blockedUsers.push(userName);
  }
  res.status(200).json({ message: `${userName} has been muted and blocked from messaging or study groups.`, blockedUsers: db.blockedUsers });
});

app.get("/api/admin/blocked", (req: Request, res: Response) => {
  res.status(200).json({ blockedUsers: db.blockedUsers });
});

// 2. Groups API
app.get("/api/groups", (req: Request, res: Response) => {
  res.status(200).json({ groups: db.groups });
});

app.post("/api/groups/create", (req: Request, res: Response) => {
  const { name, subject, dailyGoal, userId } = req.body;
  if (!name || !subject || !dailyGoal) {
    res.status(400).json({ error: "Group name, subject and daily target minutes are required." });
    return;
  }

  const groupId = `group-${Date.now()}`;
  const newGroup = {
    id: groupId,
    name,
    subject,
    membersCount: 1,
    dailyGoal: Number(dailyGoal),
    members: userId ? [userId] : ["user-1"],
    sharedTimerState: {
      active: false,
      timeRemaining: 1500,
      sessionType: "work",
      sessionCount: 0,
    },
    progress: 0,
  };

  db.groups.push(newGroup);
  db.chats[groupId] = [
    {
      id: `msg-welcome`,
      userId: "system",
      userName: "StudySync System",
      text: `Study Room Group created on theme: ${subject}. Welcome study partners!`,
      timestamp: "Now",
    }
  ];

  res.status(201).json({ message: "Group Study Room established!", group: newGroup });
});

app.post("/api/groups/join", (req: Request, res: Response) => {
  const { groupId, userId } = req.body;
  const group = db.groups.find((g) => g.id === groupId);
  if (!group) {
    res.status(404).json({ error: "Study group not found." });
    return;
  }

  if (userId && !group.members.includes(userId)) {
    group.members.push(userId);
    group.membersCount += 1;

    // Post system joined alert
    const userObj = db.users.find((u) => u.id === userId);
    const uName = userObj ? userObj.name : "New Student";
    db.chats[groupId] = db.chats[groupId] || [];
    db.chats[groupId].push({
      id: `msg-join-${Date.now()}`,
      userId: "system",
      userName: "StudySync System",
      text: `${uName} entered the Study Cabin. Keep the streak up!`,
      timestamp: "Now",
    });
  }

  res.status(200).json({ message: "Joined group successfully!", group });
});

// Chats
app.get("/api/chats/:groupId", (req: Request, res: Response) => {
  const { groupId } = req.params;
  const chats = db.chats[groupId] || [];
  res.status(200).json({ chats });
});

app.post("/api/chats/:groupId/send", (req: Request, res: Response) => {
  const { groupId } = req.params;
  const { userId, userName, text, emoji, fileData } = req.body;

  if (!userId || !text) {
    res.status(400).json({ error: "User ID and text message required." });
    return;
  }

  db.chats[groupId] = db.chats[groupId] || [];

  const newMsg = {
    id: `msg-${Date.now()}`,
    userId,
    userName: userName || "Anonymous Student",
    text,
    timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    emoji,
    fileData, // optional base64 representation or custom simulation url
  };

  db.chats[groupId].push(newMsg);
  res.status(201).json({ message: "Message sent!", chats: db.chats[groupId] });
});

// Voice rooms APIs
app.get("/api/voice-rooms", (req: Request, res: Response) => {
  res.status(200).json({ rooms: db.voiceRooms });
});

app.post("/api/voice-rooms/join", (req: Request, res: Response) => {
  const { roomId, studentName } = req.body;
  if (!roomId || !studentName) {
    res.status(400).json({ error: "Room ID and member name are required." });
    return;
  }

  const room = db.voiceRooms.find((r) => r.id === roomId);
  if (room) {
    if (!room.members.includes(studentName)) {
      room.members.push(studentName);
      room.memberCount = room.members.length;
    }
  }

  res.status(200).json({ rooms: db.voiceRooms });
});

app.post("/api/voice-rooms/leave", (req: Request, res: Response) => {
  const { roomId, studentName } = req.body;
  if (!roomId || !studentName) {
    res.status(400).json({ error: "Room ID and member name required." });
    return;
  }

  const room = db.voiceRooms.find((r) => r.id === roomId);
  if (room) {
    room.members = room.members.filter((m) => m !== studentName);
    room.memberCount = room.members.length;
  }

  res.status(200).json({ rooms: db.voiceRooms });
});

// 3. AI Study Assistant Gemini Call
app.post("/api/gemini/assistant", async (req: Request, res: Response) => {
  const { prompt, chatHistory, subjectContext, doubtMode } = req.body;

  if (!prompt) {
    res.status(400).json({ error: "Prompt message is empty." });
    return;
  }

  // Predefine beautiful supportive default answers if no Gemini API Key is loaded
  if (!ai) {
    console.log("No Gemini API Key loaded. Responding with mock/fallback educational reply.");
    let mockContent = "";

    const userPromptLower = prompt.toLowerCase();
    if (doubtMode) {
      mockContent = `**💡 Simulated Doubt Solving:**\n\nI can see you are asking about: "${prompt}". Since I'm currently running in local demonstration mode, here is a general structured explanation:
      
1. **Key Concept:** That touches upon core principles of study optimization and system design.
2. **Step-by-Step Breakdown:**
   - Review base definitions.
   - Contrast with other popular approaches (e.g., active recall vs passive reading).
   - Test by applying to a sample test problem.
3. **Suggested Study Plan:** Allocate 45-minute sessions to practice active recall.

*To activate live, real-time Gemini AI explanations, please go to the 'Settings > Secrets' panel and inject a valid \`GEMINI_API_KEY\`.*`;
    } else if (userPromptLower.includes("quiz")) {
      mockContent = `**📝 Quiz: Test Your Consistency Knowledge**
      
Here is a quick diagnostic quiz on study habits for you:

**Q1: What is the primary benefit of the Pomodoro technique?**
A) Complete procrastination block.
B) Keeping cognitive fatigue low by managing intermittent recovery breaks.
C) Multiplying baseline IQ by two.

*Try responding directly, and configure your **GEMINI_API_KEY** in the secrets manager to generate limitless dynamic topic courses!*`;
    } else if (userPromptLower.includes("summary") || userPromptLower.includes("summarize")) {
      mockContent = `**📌 Bullet Summary Generator:**
      
Here is a swift diagnostic summary of the study concepts specified:
• **Spaced Learning:** Reviewing material at expanding intervals reinforces critical active neural memory paths.
• **High Consistency:** 20 minutes daily yields higher structural comprehension decay protection than 5 hours once weekly.
• **Avoid Multitasking:** Context switching consumes working cognitive load.

*To synthesize custom texts dynamically, enter your **GEMINI_API_KEY** of Google AI Studio.*`;
    } else {
      mockContent = `**👋 Greetings from StudySync AI Companion!**

I am here to guide your learning adventures!
- You asked: "${prompt}"
- I can help with quizzes, summarization, explanation, and visual schedules.

**🌱 Helpful Tip today:** Try aligning hard subjects with your peak productivity hours. Stay focused and log those Pomodoro study logs! 
*(Configure your personal Google GEMINI_API_KEY in the secrets menu to unleash complete live dialogue)*`;
    }

    res.status(200).json({ reply: mockContent, simulated: true });
    return;
  }

  try {
    const formattedHistory = (chatHistory || []).map((h: any) => ({
      role: h.sender === "user" ? "user" : "model",
      parts: [{ text: h.text }],
    }));

    // Craft systemic instruction
    const systemInstruction = `You are "StudySync Companion", an expert AI study mentor and counselor. Your style is highly motivating, incredibly clear, friendly, and structured. 
    You are helping a college student study: ${subjectContext || "General Education/Science"}.
    You can solve doubts, teach concepts, make study schedules, create quizzes, summarize notes, and offer massive productivity boosts. Keep formatting elegant using Markdown. Do not give direct code structure unless asked, explain details logically.`;

    // Append standard prompt
    const contents = [...formattedHistory, { role: "user", parts: [{ text: prompt }] }];

    const result = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const reply = result.text || "I apologize. I processed the data but generated no response text.";
    res.status(200).json({ reply, simulated: false });
  } catch (error: any) {
    console.error("Gemini API calling error:", error);
    res.status(500).json({
      error: "Error contacting Gemini API. Running on mock capability to rescue flow.",
      reply: `**⚠️ Gemini Connection Status:**
      \nI had trouble completing the API request due to standard server constraints. Here is a simulated response based on your query:
      \n*"${prompt}"*
      \nTry checking your network settings and verify the validity of your \`GEMINI_API_KEY\`!`,
    });
  }
});

// ----------------------------------------------------
// VITE OR STATIC FILE FALLBACKS
// ----------------------------------------------------
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`StudySync Fullstack app ready on port ${PORT}`);
  });
}

startServer();
