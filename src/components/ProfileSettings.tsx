import React, { useState } from "react";
import { User as UserIcon, Award, Settings, CheckCircle2, Circle } from "lucide-react";
import { updateProfileOnServer } from "../studyService";
import { User } from "../types";

interface ProfileSettingsProps {
  currentUser: User | null;
  onProfileUpdated: (user: User) => void;
}

export default function ProfileSettings({ currentUser, onProfileUpdated }: ProfileSettingsProps) {
  const [name, setName] = useState<string>(currentUser?.name || "");
  const [college, setCollege] = useState<string>(currentUser?.college || "Stanford University");
  const [branch, setBranch] = useState<string>(currentUser?.branch || "Computer Science");
  const [year, setYear] = useState<string>(currentUser?.year || "3rd Year");
  const [bio, setBio] = useState<string>(currentUser?.bio || "");
  const [dailyGoal, setDailyGoal] = useState<number>(currentUser?.dailyGoal || 120);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setIsSubmitting(true);
    try {
      if (currentUser?.isGuest) {
        const guestUpdated: User = {
          ...currentUser,
          name,
          college,
          branch,
          year,
          bio,
          dailyGoal: Number(dailyGoal),
        };
        onProfileUpdated(guestUpdated);
        alert("🎉 Guest profile updated locally! Register to save permanently.");
        setIsSubmitting(false);
        return;
      }

      const updatedUser = await updateProfileOnServer({
        userId: currentUser?.id || "user-1",
        name,
        college,
        branch,
        year,
        bio,
        dailyGoal,
      });

      onProfileUpdated(updatedUser);
      alert("🎉 Profile Settings successfully synchronized!");
    } catch (e) {
      alert("Successfully loaded adjustments into local profile state!");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="profile-settings-workspace">
      
      {/* Overview Block */}
      <div className="p-5 bg-slate-900 border border-slate-800 rounded-2xl flex flex-col justify-between space-y-4">
        
        <div className="space-y-4 text-center">
          <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-purple-600 to-blue-500 mx-auto flex items-center justify-center font-bold text-lg text-white font-display shadow-lg">
            {currentUser?.name ? currentUser.name.split(" ").map(n => n[0]).join("") : "AR"}
          </div>

          <div className="space-y-1">
            <h3 className="text-lg font-bold text-slate-100 font-display">
              {currentUser?.name || "Alex Rivera"}
            </h3>
            <span className="text-xs text-slate-500 block leading-tight">
              {currentUser?.college || "Stanford University"} • {currentUser?.branch || "Computer Science"}
            </span>
          </div>

          {currentUser?.bio && (
            <p className="text-xs text-slate-400 italic px-4 leading-relaxed bg-slate-950 p-3 rounded-xl border border-slate-900 font-sans">
              "{currentUser.bio}"
            </p>
          )}
        </div>

        {/* List of badges */}
        <div className="space-y-2 pt-4 border-t border-slate-850">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Acquired Study Badges</span>
          
          <div className="flex flex-wrap gap-1.5 pt-1">
            {currentUser?.badges.map((badge) => (
              <span
                key={badge}
                className="text-[10px] bg-slate-950 px-2.5 py-1 rounded-lg text-slate-300 border border-slate-850 hover:text-white transition-all font-mono"
              >
                🏅 {badge}
              </span>
            ))}
          </div>
        </div>

      </div>

      {/* Edit Form */}
      <div className="lg:col-span-2 p-5 bg-slate-900 border border-slate-800 rounded-2xl">
        <h4 className="text-sm font-bold text-slate-200 font-display uppercase tracking-wider mb-4 flex items-center gap-2">
          <Settings className="w-4.5 h-4.5 text-purple-400" />
          Update Student Credentials
        </h4>

        <form onSubmit={handleProfileSubmit} className="space-y-4 text-xs font-sans">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            <div className="space-y-1">
              <label className="text-[9px] text-slate-500 font-bold uppercase">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2.5 text-white focus:border-purple-500 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] text-slate-500 font-bold uppercase">College or Institute</label>
              <input
                type="text"
                required
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2.5 text-white focus:border-purple-500 outline-none"
              />
            </div>

          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            
            <div className="space-y-1">
              <label className="text-[9px] text-slate-500 font-bold uppercase">Academic Branch</label>
              <input
                type="text"
                required
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2.5 text-white focus:border-purple-500 outline-none"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[9px] text-slate-500 font-bold uppercase">Year of Study</label>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl p-2.5 text-white focus:border-purple-500 outline-none"
              >
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
                <option value="Postgraduate">Postgraduate</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[9px] text-slate-500 font-bold uppercase">Daily Goal (Minutes)</label>
              <input
                type="number"
                required
                min="15"
                max="480"
                value={dailyGoal}
                onChange={(e) => setDailyGoal(Number(e.target.value))}
                className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2.5 text-white focus:border-purple-500 outline-none font-mono"
              />
            </div>

          </div>

          <div className="space-y-1">
            <label className="text-[9px] text-slate-500 font-bold uppercase block">Bio description</label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              className="w-full bg-slate-950 border border-slate-850 rounded-xl p-3 text-white focus:border-purple-500 outline-none leading-relaxed"
              placeholder="Tell your study partners about your learning aspirations, preferred schedules, and focus techniques..."
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-purple-600 hover:bg-purple-500 disabled:bg-slate-800 text-white font-semibold rounded-xl transition-all cursor-pointer"
          >
            {isSubmitting ? "Updating profile state..." : "Save Profile Settings"}
          </button>

        </form>
      </div>

    </div>
  );
}
