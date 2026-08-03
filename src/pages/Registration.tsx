import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase, USING_MOCK_DATA, mockRealtimeHub } from '../lib/supabase';
import { useToast } from '../context/ToastContext';
import { Sparkles, GraduationCap, ChevronRight, User, Phone, School, BookOpen, Terminal, Code2, AlignLeft, RefreshCw } from 'lucide-react';
import confetti from 'canvas-confetti';

export const Registration: React.FC = () => {
  const { user, isRegistered, refreshProfile, setStudentProfileState } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [course, setCourse] = useState('Computer Science & Engineering');
  const [skills, setSkills] = useState('');
  const [favoriteTech, setFavoriteTech] = useState('React');
  const [bio, setBio] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Redirection guard: if profile already exists, route to dashboard
  useEffect(() => {
    if (isRegistered) {
      navigate('/');
    }
  }, [isRegistered, navigate]);

  // List of modern tech courses
  const courses = [
    'Computer Science & Engineering',
    'Artificial Intelligence & Machine Learning',
    'Data Science & Analytics',
    'Cybersecurity & Network Systems',
    'Information Technology',
    'Full Stack Web Development',
    'Software Engineering'
  ];

  // List of favorite technologies for immediate select tag
  const technologies = [
    'React', 'TypeScript', 'Node.js', 'Next.js', 'Python', 'Supabase', 
    'Tailwind CSS', 'Rust', 'Docker', 'GraphQL', 'TensorFlow', 'PostgreSQL'
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      toast.error('Session expired. Please log in again.');
      return;
    }

    if (!fullName || !collegeName || !course || !skills || !favoriteTech) {
      toast.error('Please complete all mandatory registry parameters.');
      return;
    }

    setSubmitting(true);
    const newProfile = {
      id: user.id,
      full_name: fullName,
      email: user.email,
      phone_number: phone,
      college_name: collegeName,
      course,
      skills,
      favorite_technology: favoriteTech,
      short_bio: bio,
      created_at: new Date().toISOString()
    };

    try {
      if (USING_MOCK_DATA) {
        // Save to mock database
        const profilesRaw = localStorage.getItem('alpha_mock_profiles') || '[]';
        const profiles = JSON.parse(profilesRaw);
        
        // Remove existing profile if any (prevent duplicates)
        const filteredProfiles = profiles.filter((p: any) => p.id !== user.id);
        const updatedProfiles = [...filteredProfiles, newProfile];
        localStorage.setItem('alpha_mock_profiles', JSON.stringify(updatedProfiles));

        // Update local context
        setStudentProfileState(newProfile);

        // Broadcast to other open dashboards
        mockRealtimeHub.broadcast('INSERT', { new: newProfile });

        triggerConfetti();
        toast.success('Grid Registration Complete!');
        setTimeout(() => navigate('/'), 1500);
      } else {
        if (!supabase) return;
        
        const { error } = await supabase
          .from('student_profiles')
          .upsert(newProfile);

        if (error) throw error;

        await refreshProfile();
        triggerConfetti();
        toast.success('Database registration successful!');
        setTimeout(() => navigate('/'), 1500);
      }
    } catch (err: any) {
      toast.error(err.message || 'An error occurred during registration.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const triggerConfetti = () => {
    // Beautiful futuristic confetti burst
    const duration = 2 * 1000;
    const end = Date.now() + duration;

    (function frame() {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#00f0ff', '#bc34fa', '#ff007f']
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#00f0ff', '#bc34fa', '#ff007f']
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 md:py-12 relative overflow-hidden select-none">
      {/* Background neon glows */}
      <div className="absolute top-1/4 left-1/10 w-96 h-96 rounded-full bg-cyan-500/10 blur-[90px] pointer-events-none animate-float-slow"></div>
      <div className="absolute bottom-1/4 right-1/10 w-96 h-96 rounded-full bg-purple-500/10 blur-[100px] pointer-events-none animate-float-medium" style={{ animationDelay: '3s' }}></div>

      {/* Cyber Grid */}
      <div className="absolute inset-0 cyber-grid-overlay opacity-10 pointer-events-none"></div>

      {/* Main glass box */}
      <div className="w-full max-w-2xl glass-panel rounded-2xl shadow-2xl relative border border-white/10 slide-in-card p-6 md:p-10">
        {/* Glow border top */}
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent"></div>

        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-400 to-purple-600 flex items-center justify-center shadow-lg shadow-cyan-500/25 flex-shrink-0">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-cyber font-bold tracking-wide text-white m-0 uppercase flex items-center gap-2">
              STUDENT PROFILE GRID REGISTRY
            </h1>
            <p className="text-slate-400 text-xs mt-0.5">
              Link your student profile and details to the live synced dashboard.
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Full Name */}
            <div className="space-y-2">
              <label className="text-xs font-cyber tracking-widest text-cyan-400 block uppercase">
                Full Name *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <User className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  placeholder="Enter full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full cyber-input pl-10 text-sm focus:border-cyan-400"
                />
              </div>
            </div>

            {/* Email (Read Only from Auth) */}
            <div className="space-y-2 opacity-70">
              <label className="text-xs font-cyber tracking-widest text-slate-400 block uppercase">
                Registry Email
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
                  <Terminal className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  disabled
                  value={user?.email || ''}
                  className="w-full cyber-input pl-10 text-sm bg-slate-950/45 cursor-not-allowed border-white/5"
                />
              </div>
            </div>

            {/* Phone Number */}
            <div className="space-y-2">
              <label className="text-xs font-cyber tracking-widest text-purple-400 block uppercase">
                Contact Number
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <Phone className="w-4 h-4" />
                </span>
                <input
                  type="tel"
                  placeholder="+1 (555) 000-0000"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full cyber-input pl-10 text-sm focus:border-purple-400"
                />
              </div>
            </div>

            {/* College Name */}
            <div className="space-y-2">
              <label className="text-xs font-cyber tracking-widest text-pink-400 block uppercase">
                College / Academy Name *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <School className="w-4 h-4" />
                </span>
                <input
                  type="text"
                  required
                  placeholder="Enter college name"
                  value={collegeName}
                  onChange={(e) => setCollegeName(e.target.value)}
                  className="w-full cyber-input pl-10 text-sm focus:border-pink-500"
                />
              </div>
            </div>

            {/* Course Select */}
            <div className="space-y-2">
              <label className="text-xs font-cyber tracking-widest text-cyan-400 block uppercase">
                Assigned Course *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <BookOpen className="w-4 h-4" />
                </span>
                <select
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  className="w-full cyber-input pl-10 text-sm focus:border-cyan-400 cursor-pointer appearance-none bg-slate-950/60"
                >
                  {courses.map((c, idx) => (
                    <option key={idx} value={c} className="bg-[#03030f] text-slate-200">
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Favorite Technology Select */}
            <div className="space-y-2">
              <label className="text-xs font-cyber tracking-widest text-purple-400 block uppercase">
                Favorite Technology *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <Code2 className="w-4 h-4" />
                </span>
                <select
                  value={favoriteTech}
                  onChange={(e) => setFavoriteTech(e.target.value)}
                  className="w-full cyber-input pl-10 text-sm focus:border-purple-400 cursor-pointer appearance-none bg-slate-950/60"
                >
                  {technologies.map((t, idx) => (
                    <option key={idx} value={t} className="bg-[#03030f] text-slate-200">
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Core Skills Input */}
          <div className="space-y-2">
            <label className="text-xs font-cyber tracking-widest text-pink-400 block uppercase">
              Skills Checklist *
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                <Sparkles className="w-4 h-4" />
              </span>
              <input
                type="text"
                required
                placeholder="React, TypeScript, CSS, PostgreSQL (comma-separated)"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                className="w-full cyber-input pl-10 text-sm focus:border-pink-500"
              />
            </div>
          </div>

          {/* Short Bio */}
          <div className="space-y-2">
            <label className="text-xs font-cyber tracking-widest text-cyan-400 block uppercase">
              Student Bio
            </label>
            <div className="relative">
              <span className="absolute top-3.5 left-3.5 flex items-start text-slate-400">
                <AlignLeft className="w-4 h-4" />
              </span>
              <textarea
                rows={3}
                placeholder="Tell us about yourself, your coding journey, or what you hope to build..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full cyber-input pl-10 text-sm focus:border-cyan-400 resize-none"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 mt-4 pt-4 border-t border-white/5">
            <button
              type="submit"
              disabled={submitting}
              className="py-3 px-6 rounded-lg btn-cyber-cyan font-cyber font-bold tracking-widest text-xs flex items-center gap-2"
            >
              {submitting ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>WRITING GRID DATA...</span>
                </>
              ) : (
                <>
                  <span>TRANSMIT DATABASE ENTRY</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
