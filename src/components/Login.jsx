import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { User, Lock, ArrowRight, Car, ShieldCheck, Building, ChevronDown } from "lucide-react";
import { cn } from "../lib/utils";
export default function Login({ onLogin, error, businessProfile }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetch("/api/branches")
      .then((res) => res.json())
      .then((data) => {
        setBranches(data || []);
        if (data && data.length > 0) {
          setSelectedBranch(data[0].name);
        }
      })
      .catch((err) => console.error("Error loading login branches", err));
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsLoading(true);
    setTimeout(() => {
      onLogin(username, password, selectedBranch);
      setIsLoading(false);
    }, 700);
  };
  return <div className="min-h-screen w-full relative flex items-center justify-center overflow-hidden bg-slate-950">
      {
    /* Premium Automotive Cinematic Background */
  }
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/80 via-slate-950/70 to-slate-950 z-10" />
        <motion.div
    animate={{ scale: [1.02, 1.08, 1.02], rotate: [0, 1, 0] }}
    transition={{ duration: 25, repeat: Infinity, ease: "easeInOut" }}
    className="w-full h-full"
  >
          <img
    src="https://images.unsplash.com/photo-1617814076367-b759c7d7e738?q=80&w=2340&auto=format&fit=crop"
    alt="Cinematic sports car background"
    className="w-full h-full object-cover opacity-60"
    referrerPolicy="no-referrer"
  />
        </motion.div>
      </div>

      {
    /* Decorative ambient lighting overlays */
  }
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-brand-500/10 rounded-full blur-[120px] pointer-events-none z-0" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none z-0" />

      {
    /* Glassmorphic Login Container */
  }
      <motion.div
    initial={{ opacity: 0, y: 30, scale: 0.98 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    transition={{ duration: 0.6, ease: "easeOut" }}
    className="relative z-10 w-full max-w-md mx-4"
  >
        <div className="bg-slate-900/55 backdrop-blur-xl border border-white/10 rounded-[32px] p-8 md:p-10 shadow-2xl shadow-slate-950/80 overflow-hidden">
          
          {
    /* Subtle reflection overlay */
  }
          <div className="absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />

          {
    /* Header/Logo Section */
  }
          <div className="flex flex-col items-center justify-center text-center mb-8">
            {businessProfile?.companyLogo ? (
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="w-16 h-16 bg-white/10 border border-white/10 rounded-2xl flex items-center justify-center shadow-lg mb-4 overflow-hidden p-1 bg-white"
              >
                <img
                  src={businessProfile.companyLogo}
                  alt="Logo"
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </motion.div>
            ) : (
              <motion.div
                whileHover={{ rotate: 360, scale: 1.05 }}
                transition={{ duration: 0.6 }}
                className="w-14 h-14 bg-gradient-to-tr from-brand-600 to-brand-500 rounded-2xl flex items-center justify-center shadow-lg shadow-brand-500/20 mb-4"
              >
                <Car className="text-white fill-white/10" size={28} />
              </motion.div>
            )}
            
            {businessProfile?.companyName ? (
              <h2 className="text-2xl font-black text-white leading-tight uppercase tracking-tight font-sans">
                {businessProfile.companyName}
              </h2>
            ) : (
              <h2 className="text-3xl font-black text-white leading-none uppercase italic tracking-tighter font-sans">
                Auto<span className="text-brand-500 font-extrabold">360</span>
              </h2>
            )}

            <div className="flex items-center gap-1.5 mt-2 bg-white/5 border border-white/10 px-2.5 py-0.5 rounded-full">
              <ShieldCheck size={12} className="text-brand-400" />
              <p className="text-[10px] font-extrabold text-slate-300 uppercase tracking-widest leading-none">
                {businessProfile?.companyName ? "Enterprise Management Portal" : "Auto Consultancy Suite"}
              </p>
            </div>
          </div>

          {
    /* Form container */
  }
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && <motion.div
    initial={{ opacity: 0, y: -4 }}
    animate={{ opacity: 1, y: 0 }}
    className="p-3.5 bg-rose-500/15 border border-rose-500/20 text-rose-350 text-xs font-semibold rounded-xl flex items-center gap-2.5"
  >
                <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                <span>{error}</span>
              </motion.div>}

            <div className="space-y-1.5 font-sans">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block">Username</label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-400 transition-colors">
                  <User size={18} />
                </div>
                <input
    type="text"
    required
    value={username}
    onChange={(e) => setUsername(e.target.value)}
    className="w-full pl-11 pr-4 py-3 bg-slate-950/45 border border-white/5 rounded-2xl outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500/30 transition-all text-sm font-semibold text-white placeholder:text-slate-600"
    placeholder="Enter employee / admin username"
  />
              </div>
            </div>

            <div className="space-y-1.5 font-sans">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block">Secret Passkey</label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-400 transition-colors">
                  <Lock size={18} />
                </div>
                <input
    type="password"
    required
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    className="w-full pl-11 pr-4 py-3 bg-slate-950/45 border border-white/5 rounded-2xl outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500/30 transition-all text-sm font-semibold text-white placeholder:text-slate-600"
    placeholder="••••••••"
  />
              </div>
            </div>

            <div className="space-y-1.5 font-sans">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1 block">Assigned Branch</label>
              <div className="relative group">
                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-400 transition-colors pointer-events-none z-10">
                  <Building size={18} />
                </div>
                <select
                  required
                  value={selectedBranch}
                  onChange={(e) => setSelectedBranch(e.target.value)}
                  className="w-full pl-11 pr-10 py-3 bg-slate-950/45 border border-white/5 rounded-2xl outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500/30 transition-all text-sm font-semibold text-white appearance-none cursor-pointer relative"
                >
                  <option value="" disabled className="bg-slate-950 text-white">Select Your Branch</option>
                  <option value="All Branches" className="bg-slate-950 text-white">All Branches (Super Admin)</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.name} className="bg-slate-950 text-white">
                      {b.name}
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 transition-colors group-focus-within:text-brand-400 z-10">
                  <ChevronDown size={14} />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1 pb-3 font-sans">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
    type="checkbox"
    className="w-4 h-4 rounded border-slate-750 bg-slate-950 text-brand-500 focus:ring-brand-500/30 cursor-pointer"
  />
                <span className="text-xs font-bold text-slate-450 group-hover:text-slate-300 transition-colors">Remember device</span>
              </label>
              <button
    type="button"
    onClick={() => alert("Please contact Super Admin to reset your password or verify access credentials.")}
    className="text-xs font-extrabold text-brand-400 hover:text-brand-350 transition-colors cursor-pointer outline-none"
  >
                Forgot Password?
              </button>
            </div>

            <button
    type="submit"
    disabled={isLoading}
    className={cn(
      "w-full py-3.5 bg-gradient-to-r from-brand-600 to-brand-555 text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:brightness-110 active:scale-[0.99] transition-all flex items-center justify-center gap-2 outline-none cursor-pointer border-t border-white/10 hover:shadow-lg hover:shadow-brand-500/10 disabled:opacity-50 group",
      isLoading && "animate-pulse"
    )}
  >
              {isLoading ? "Synchronizing Session..." : "Secure Launch"}
              {!isLoading && <ArrowRight size={16} className="group-hover:translate-x-1.5 transition-transform" />}
            </button>
          </form>

          {
    /* Footer branding details */
  }
          <div className="mt-8 pt-5 border-t border-white/5 text-center">
            <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest leading-normal">
              Enterprise Automotive Resource Management<br />
              <span className="text-slate-600 font-semibold text-[8px]">
                {businessProfile?.companyName ? `${businessProfile.companyName} Portal • Secure Hub` : "Auto360 Consultancy Platform • Secure Login Hub"}
              </span>
            </p>
          </div>
        </div>
      </motion.div>
    </div>;
}
