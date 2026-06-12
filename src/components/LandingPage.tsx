import React from "react";
import { Users, Brain, Flame, Trophy, Award, BarChart3, ArrowRight, Heart, Eye } from "lucide-react";
import { motion } from "motion/react";

interface LandingPageProps {
  onGetStarted: () => void;
  onJoinGroup: () => void;
  onGuestMode?: () => void;
}

export default function LandingPage({ onGetStarted, onJoinGroup, onGuestMode }: LandingPageProps) {
  const features = [
    {
      icon: <Users className="w-6 h-6 text-purple-400" />,
      title: "Collaborative Study Groups",
      desc: "Assemble private rooms with voice accountability and shared pomodoro schedules."
    },
    {
      icon: <Brain className="w-6 h-6 text-blue-400" />,
      title: "Interactive Focus Mode",
      desc: "Simulate a locked ambient study workspace. Tab switching alerts you to persist."
    },
    {
      icon: <Award className="w-6 h-6 text-pink-400" />,
      title: "AI Study Mentor",
      desc: "Get fast explanations, mock conceptual quizzes, summaries and schedules on tap."
    },
    {
      icon: <Flame className="w-6 h-6 text-yellow-400" />,
      title: "Daily Study Streaks",
      desc: "Stay dedicated with streak systems that visualizes consistency calendars."
    },
    {
      icon: <BarChart3 className="w-6 h-6 text-emerald-400" />,
      title: "Beautiful Study Analytics",
      desc: "Heatmaps, weekly trend graphs, focus scores, and customized reviews."
    },
    {
      icon: <Trophy className="w-6 h-6 text-cyan-400" />,
      title: "Gamified Badges",
      desc: "Level up with StudySync consistency rankings and gorgeous awards."
    }
  ];

  const testimonials = [
    {
      quote: "My study consistency ballooned from 15 mins to a focused 3 hours daily. The streaks are addictive!",
      author: "Sarah Jenkins",
      school: "UC Berkeley, Bio-Engineering",
      avatar: "SJ"
    },
    {
      quote: "The group accountability Voice rooms are a lifesaver. No video fatigue, just raw focus beside peers.",
      author: "David Kim",
      school: "University of Toronto, CS",
      avatar: "DK"
    },
    {
      quote: "The AI Coach cleared major linear algebra doubts instantly, then drafted a custom quiz to check my recall.",
      author: "Meera Patel",
      school: "IIT Madras, Data Science",
      avatar: "MP"
    }
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-slate-100 flex flex-col justify-between" id="landing-page">
      {/* Hero Section */}
      <div className="relative py-24 px-4 md:px-8 max-w-7xl mx-auto w-full flex flex-col items-center text-center overflow-hidden">
        {/* Decorative ambient gradients matching the theme */}
        <div className="absolute top-1/4 left-1/4 w-[50%] h-[50%] bg-purple-600/10 blur-[130px] rounded-full pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-[40%] h-[40%] bg-blue-600/10 blur-[130px] rounded-full pointer-events-none" />

        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-8 max-w-4xl z-10"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.04] border border-white/[0.08] text-purple-300 text-xs font-semibold tracking-wide backdrop-blur-md">
            <Flame className="w-4 h-4 text-orange-400 animate-pulse" />
            Over 10,000+ Study Hours Tracked This Week
          </div>
          
          <h1 className="text-[3.25rem] md:text-[6rem] lg:text-[7.5rem] font-sans font-black leading-[0.85] tracking-tighter text-white uppercase text-center select-none">
            STAY <br /> CONSISTENT. <br />
            <span className="bg-gradient-to-r from-purple-500 via-violet-400 to-blue-500 bg-clip-text text-transparent">
              STUDY SMARTER
            </span>
          </h1>

          <p className="text-base md:text-lg text-slate-400 font-sans max-w-2xl mx-auto leading-relaxed">
            Maintain daily learning streaks, unlock focus rewards, collaborate in voice halls, and resolve tough concepts with our integrated AI assistant.
          </p>

          <div className="pt-6 flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              onClick={onGetStarted}
              id="btn-landing-cta"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white text-black hover:bg-slate-200 transition-all font-bold tracking-tight text-sm flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-white/10"
            >
              Get Started for Free
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </button>
            <button
              onClick={onJoinGroup}
              id="btn-landing-secondary"
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.08] hover:border-white/[0.15] text-slate-200 transition-all font-bold tracking-tight text-sm flex items-center justify-center gap-2 cursor-pointer backdrop-blur-sm"
            >
              Join Study Group
              <Users className="w-4 h-4 text-purple-400" />
            </button>
            {onGuestMode && (
              <button
                onClick={onGuestMode}
                id="btn-landing-guest-watch"
                className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-purple-600/10 border border-purple-500/35 hover:bg-purple-600/20 text-purple-300 transition-all font-bold tracking-tight text-sm flex items-center justify-center gap-2 cursor-pointer backdrop-blur-sm"
              >
                Watch in Guest Mode
                <Eye className="w-4 h-4 text-purple-400" />
              </button>
            )}
          </div>
        </motion.div>
      </div>

      {/* Grid of Features */}
      <div className="py-24 px-4 md:px-8 max-w-7xl mx-auto w-full border-t border-white/[0.06]">
        <div className="text-center space-y-4 mb-16">
          <span className="text-[10px] tracking-[0.25em] font-mono text-purple-400 uppercase font-black block">SYSTEM CAPABILITIES</span>
          <h2 className="text-3xl md:text-5xl font-sans font-black tracking-tight text-white uppercase">
            DESIGNED FOR COMPOUND CONSISTENCY
          </h2>
          <p className="text-slate-400 max-w-lg mx-auto text-sm font-sans" id="features-subtext">
            Everything you need to defeat distraction, monitor daily productivity, and earn long-term consistency.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05, ease: [0.16, 1, 0.3, 1] }}
              className="p-8 rounded-3xl bg-white/[0.03] border border-white/[0.06] shadow-2xl flex flex-col justify-between hover:border-purple-500/20 hover:bg-white/[0.05] transition-all duration-300 group"
            >
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center group-hover:scale-110 transition-transform">
                  {feat.icon}
                </div>
                <h3 className="text-lg font-black text-white font-sans uppercase tracking-tight">{feat.title}</h3>
                <p className="text-sm text-slate-400 font-sans leading-relaxed">{feat.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Testimonials */}
      <div className="py-24 px-4 md:px-8 max-w-7xl mx-auto w-full border-t border-white/[0.06]">
        <div className="text-center space-y-4 mb-16">
          <span className="text-[10px] tracking-[0.25em] font-mono text-blue-400 uppercase font-black block">USER TESTIMONIALS</span>
          <h2 className="text-3xl md:text-5xl font-sans font-black tracking-tight text-white uppercase">
            STUDENT TRANSFORMATIONS
          </h2>
          <p className="text-slate-400 max-w-lg mx-auto text-sm font-sans" id="testimonials-subtext">
            See how students globally are utilizing StudySync to change their study game.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((test, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="p-8 rounded-3xl bg-white/[0.02] border border-white/[0.05] flex flex-col justify-between space-y-6 hover:bg-white/[0.04] transition-all"
            >
              <p className="text-sm text-slate-300 italic leading-relaxed font-sans">
                "{test.quote}"
              </p>
              <div className="flex items-center gap-3 pt-4 border-t border-white/[0.06]">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-600 to-blue-500 flex items-center justify-center font-bold text-xs text-white">
                  {test.avatar}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white font-sans tracking-tight">{test.author}</h4>
                  <p className="text-xs text-purple-400 font-mono">{test.school}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer className="footer bg-black border-t border-white/[0.06] py-16 px-4 md:px-8 w-full mt-auto">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-12">
          <div className="space-y-4 col-span-2 md:col-span-1">
            <h3 className="text-lg font-black font-sans tracking-tight text-white flex items-center gap-2 uppercase">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-500"></span>
              StudySync
            </h3>
            <p className="text-xs text-slate-500 leading-relaxed font-sans">
              Your comprehensive desktop study partner. Engineered to gamify consistency, manage healthy focus boundaries, and remove daily study friction.
            </p>
          </div>
          <div className="space-y-3">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Product</h4>
            <ul className="space-y-2 text-xs text-slate-500 font-sans">
              <li><span className="hover:text-purple-400 cursor-pointer transition-colors">Pomodoro Engine</span></li>
              <li><span className="hover:text-purple-400 cursor-pointer transition-colors">Voice Study Rooms</span></li>
              <li><span className="hover:text-purple-400 cursor-pointer transition-colors">Interactive Assistant</span></li>
              <li><span className="hover:text-purple-400 cursor-pointer transition-colors">Leaderboards</span></li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Company</h4>
            <ul className="space-y-2 text-xs text-slate-500 font-sans">
              <li><span className="hover:text-purple-400 cursor-pointer transition-colors">About StudySync</span></li>
              <li><span className="hover:text-purple-400 cursor-pointer transition-colors">Contact Support</span></li>
              <li><span className="hover:text-purple-400 cursor-pointer transition-colors">Success Stories</span></li>
            </ul>
          </div>
          <div className="space-y-3">
            <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest font-mono">Privacy & Terms</h4>
            <ul className="space-y-2 text-xs text-slate-500 font-sans">
              <li><span className="hover:text-purple-400 cursor-pointer transition-colors">Privacy Policy</span></li>
              <li><span className="hover:text-purple-400 cursor-pointer transition-colors">Terms & Conditions</span></li>
              <li><span className="hover:text-purple-400 cursor-pointer transition-colors">SLA & Safety Measures</span></li>
            </ul>
          </div>
        </div>
        <div className="max-w-7xl mx-auto mt-16 pt-8 border-t border-white/[0.06] flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500 font-sans">
          <span>&copy; {new Date().getFullYear()} StudySync Technology Inc. All rights reserved.</span>
          <span className="flex items-center gap-1">
            Made with <Heart className="w-3.5 h-3.5 text-pink-500 fill-pink-500 animate-pulse" /> for lifelong learners.
          </span>
        </div>
      </footer>
    </div>
  );
}
