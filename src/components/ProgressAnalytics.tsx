import React, { useState } from "react";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { BarChart3, TrendingUp, Calendar, AlertCircle, PieChart as PieIcon, Award, Activity } from "lucide-react";
import { User } from "../types";

interface ProgressAnalyticsProps {
  currentUser: User | null;
}

export default function ProgressAnalytics({ currentUser }: ProgressAnalyticsProps) {
  // Weekly performance data
  const weeklyTrendData = [
    { day: "Mon", focusMinutes: currentUser?.studyHoursByDay?.[0] || 45, score: 85 },
    { day: "Tue", focusMinutes: currentUser?.studyHoursByDay?.[1] || 90, score: 92 },
    { day: "Wed", focusMinutes: currentUser?.studyHoursByDay?.[2] || 120, score: 90 },
    { day: "Thu", focusMinutes: currentUser?.studyHoursByDay?.[3] || 60, score: 86 },
    { day: "Fri", focusMinutes: currentUser?.studyHoursByDay?.[4] || 180, score: 95 },
    { day: "Sat", focusMinutes: currentUser?.studyHoursByDay?.[5] || 150, score: 94 },
    { day: "Sun", focusMinutes: currentUser?.studyHoursByDay?.[6] || 120, score: 92 },
  ];

  // Best Study Hours
  const hourlyIntensityData = [
    { hour: "08:00 AM", efficiency: 88 },
    { hour: "11:00 AM", efficiency: 95 },
    { hour: "02:00 PM", efficiency: 74 },
    { hour: "05:00 PM", efficiency: 86 },
    { hour: "08:00 PM", efficiency: 92 },
    { hour: "11:00 PM", efficiency: 65 },
  ];

  // Subject performance
  const subjectCompositionData = [
    { name: "Computer Science", value: 45, color: "#a855f7" },
    { name: "Physics", value: 25, color: "#3b82f6" },
    { name: "Mathematics", value: 18, color: "#ec4899" },
    { name: "Methods & Habits", value: 12, color: "#10b981" },
  ];

  // Simulated heatmap data (grid of 35 days: Mon - Sun rows)
  const heatmapGrid = Array.from({ length: 35 }, (_, idx) => {
    let minutes = 0;
    // Seeding some random realistic days
    if (idx % 3 === 0) minutes = 45;
    else if (idx % 4 === 0) minutes = 120;
    else if (idx % 7 === 0) minutes = 180;
    else if (idx % 2 === 0) minutes = 60;
    else minutes = 0;

    return {
      dayNo: idx + 1,
      minutes,
    };
  });

  const totalWeeklyMinutes = weeklyTrendData.reduce((acc, curr) => acc + curr.focusMinutes, 0);
  const averageFocusScore = Math.round(weeklyTrendData.reduce((acc, curr) => acc + curr.score, 0) / weeklyTrendData.length);

  return (
    <div className="space-y-6" id="analytics-insight-workspace">
      
      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col justify-between">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Today's Target Progress</span>
          <div className="py-2 flex items-baseline gap-2">
            <span className="text-3xl font-mono font-bold text-white">
              {currentUser?.todayStudyTime || 0}
            </span>
            <span className="text-slate-400 text-xs">/ {currentUser?.dailyGoal || 120} minutes</span>
          </div>
          <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-500"
              style={{ width: `${Math.min(100, (((currentUser?.todayStudyTime || 0) / (currentUser?.dailyGoal || 120)) * 100))}%` }}
            />
          </div>
        </div>

        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col justify-between">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Weekly Effort Log</span>
          <div className="py-2 flex items-baseline gap-2">
            <span className="text-3xl font-mono font-bold text-purple-400">
              {Math.round(totalWeeklyMinutes / 60)}h {totalWeeklyMinutes % 60}m
            </span>
          </div>
          <span className="text-xs text-slate-500 leading-normal">
            Your weekly focus is equivalent to top 15% of StudySync learners.
          </span>
        </div>

        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col justify-between">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Focus Quality Rating</span>
          <div className="py-1 flex items-baseline gap-2">
            <span className="text-3xl font-mono font-bold text-blue-400">
              {currentUser?.focusScore || averageFocusScore}%
            </span>
            <span className="text-[10px] bg-blue-900/15 text-blue-300 font-mono px-1.5 py-0.5 rounded">
              High
            </span>
          </div>
          <span className="text-xs text-slate-500 leading-normal">
            Calculated from distraction events, active Pomodoro intervals, and tab-lock compliance.
          </span>
        </div>

        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col justify-between">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Session Completion Rate</span>
          <div className="py-2 flex items-baseline gap-2">
            <span className="text-3xl font-mono font-bold text-pink-400">88.5%</span>
          </div>
          <span className="text-xs text-slate-500 leading-normal">
            Success rate in completing focus periods without exiting early.
          </span>
        </div>

      </div>

      {/* Grid: Charts Area */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Weekly Trend (Line Chart) */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-sm font-bold text-slate-200 font-display flex items-center gap-2">
              <TrendingUp className="w-4.5 h-4.5 text-purple-400" />
              Weekly Consistency Trend
            </h4>
            <span className="text-[10px] text-slate-500">Mon - Sun (Minutes studied)</span>
          </div>

          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="day" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", color: "#f8fafc", borderRadius: "10px", fontSize: "11px" }}
                />
                <Line
                  type="monotone"
                  dataKey="focusMinutes"
                  stroke="url(#colorPurpleBlue)"
                  strokeWidth={3}
                  dot={{ r: 4, stroke: "#a855f7", strokeWidth: 2, fill: "#0f172a" }}
                  name="Study Minutes"
                />
                <defs>
                  <linearGradient id="colorPurpleBlue" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#a855f7" />
                    <stop offset="100%" stopColor="#3b82f6" />
                  </linearGradient>
                </defs>
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Best Study Hours (Bar Chart) */}
        <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-4">
          <div className="flex justify-between items-center">
            <h4 className="text-sm font-bold text-slate-200 font-display flex items-center gap-2">
              <BarChart3 className="w-4.5 h-4.5 text-blue-400" />
              Focus Efficiency Hour Mapping
            </h4>
            <span className="text-[10px] text-slate-500">Efficiency rating</span>
          </div>

          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={hourlyIntensityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="hour" stroke="#64748b" fontSize={10} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", color: "#f8fafc", borderRadius: "10px", fontSize: "11px" }}
                />
                <Bar dataKey="efficiency" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Efficiency %">
                  {hourlyIntensityData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.efficiency > 85 ? "#a855f7" : "#3b82f6"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Grid: Subject performance & Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Heatmap Grid (Left - 8 Cols) */}
        <div className="lg:col-span-8 p-5 bg-slate-900 border border-slate-800 rounded-2xl space-y-5">
          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <h4 className="text-sm font-bold text-slate-200 font-display flex items-center gap-2">
                <Calendar className="w-4.5 h-4.5 text-pink-400" />
                Study Intensity Heatmap
              </h4>
              <p className="text-[11px] text-slate-500 select-none">
                30-day consistency visualizer. Deeper blocks represents intensive Pomodoro focus sessions logged.
              </p>
            </div>

            <div className="flex gap-2 text-[10px] items-center text-slate-500 font-mono">
              <span>Less</span>
              <span className="w-3.5 h-3.5 rounded bg-slate-950"></span>
              <span className="w-3.5 h-3.5 rounded bg-purple-950"></span>
              <span className="w-3.5 h-3.5 rounded bg-purple-800"></span>
              <span className="w-3.5 h-3.5 rounded bg-purple-600"></span>
              <span className="w-3.5 h-3.5 rounded bg-purple-400"></span>
              <span>More</span>
            </div>
          </div>

          {/* Grid Layout representing calendar days matrix */}
          <div className="grid grid-cols-7 gap-2">
            {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((header) => (
              <span key={header} className="text-[10px] text-center font-bold text-slate-500 select-none uppercase tracking-wider font-mono">
                {header}
              </span>
            ))}

            {heatmapGrid.map((day) => {
              // Decide backdrop shading depending on study minutes logged
              let bgShade = "bg-slate-950 border border-slate-900/60";
              if (day.minutes === 45) bgShade = "bg-purple-950 text-purple-300 border border-purple-900/30";
              else if (day.minutes === 60) bgShade = "bg-purple-850 text-purple-200 border border-purple-800/20";
              else if (day.minutes === 120) bgShade = "bg-purple-600 text-white";
              else if (day.minutes === 180) bgShade = "bg-purple-400 text-slate-950 font-bold";

              return (
                <div
                  key={day.dayNo}
                  className={`h-11 rounded-lg flex flex-col items-center justify-center text-[10px] font-mono transition-all hover:scale-105 group relative ${bgShade}`}
                >
                  <span>{day.dayNo}</span>
                  {day.minutes > 0 ? (
                    <span className="text-[8px] opacity-75 font-sans mt-0.5">{day.minutes}m</span>
                  ) : null}

                  {/* Bubble tooltip inside grid item */}
                  <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 p-2 bg-slate-950 text-slate-200 text-[10px] rounded-lg border border-slate-800 shadow-xl opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none z-10">
                    Day {day.dayNo}: {day.minutes} minutes logged.
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Subject Composition (Right - 4 Cols) */}
        <div className="lg:col-span-4 p-5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col justify-between">
          <div className="space-y-1">
            <h4 className="text-sm font-bold text-slate-200 font-display flex items-center gap-2">
              <PieIcon className="w-4.5 h-4.5 text-emerald-400" />
              Subject Share Weight
            </h4>
            <p className="text-[11px] text-slate-500 select-none">
              Proportion of total study logged.
            </p>
          </div>

          <div className="h-[180px] w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={subjectCompositionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={70}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {subjectCompositionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: "#0f172a", borderColor: "#334155", color: "#f8fafc", borderRadius: "10px", fontSize: "11px" }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Subject legends */}
          <div className="space-y-1.5 pt-3 border-t border-slate-850/60">
            {subjectCompositionData.map((sub, i) => (
              <div key={i} className="flex justify-between items-center text-xs">
                <div className="flex items-center gap-2 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: sub.color }} />
                  <span className="text-slate-300">{sub.name}</span>
                </div>
                <span className="font-mono text-slate-500 text-[11px] font-bold">{sub.value}%</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Structured Personalized Recommendation System */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-purple-950/20 via-slate-900 to-blue-950/20 border border-slate-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h4 className="text-xs font-bold uppercase tracking-wider text-purple-400 flex items-center gap-1.5 font-display">
            <Activity className="w-4 h-4" />
            AI Analytical Review & Tips
          </h4>
          <p className="text-xs text-slate-300 font-sans leading-relaxed">
            "Your peak performance occurs around **11:00 AM** with active focus scores averaging **95%**. Plan your hardest subjects during this zone. Friday is your most consistent day. Keep up Spaced Learning blocks to flattening memory decay curve!"
          </p>
        </div>

        <button
          onClick={() => alert("Recommendations refreshed based on your daily achievements!")}
          className="px-4 py-2 bg-slate-950 hover:bg-slate-900 text-xs text-slate-300 border border-slate-850 hover:text-white rounded-lg transition-all"
        >
          Refresh Data
        </button>
      </div>
    </div>
  );
}
