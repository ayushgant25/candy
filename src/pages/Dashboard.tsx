import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import type { StudentProfile } from '../context/AuthContext';
import { supabase, USING_MOCK_DATA, mockRealtimeHub } from '../lib/supabase';
import { useToast } from '../context/ToastContext';
import { Search, Cpu, Users, Sparkles, BookOpen, Clock, Code2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Dashboard: React.FC = () => {
  const { user, isRegistered } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [profiles, setProfiles] = useState<StudentProfile[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [techFilter, setTechFilter] = useState('ALL');

  // Check if profile exists, if not redirect to registration
  useEffect(() => {
    if (!isRegistered && user?.role !== 'admin') {
      navigate('/register');
    }
  }, [isRegistered, user, navigate]);

  // Load Initial Profiles
  useEffect(() => {
    const loadProfiles = async () => {
      setLoading(true);
      try {
        if (USING_MOCK_DATA) {
          const raw = localStorage.getItem('alpha_mock_profiles');
          const data = raw ? JSON.parse(raw) : [];
          // Sort by creation time desc (newest first)
          data.sort((a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
          setProfiles(data);
        } else {
          if (!supabase) return;
          const { data, error } = await supabase
            .from('student_profiles')
            .select('*')
            .order('created_at', { ascending: false });

          if (error) throw error;
          setProfiles(data || []);
        }
      } catch (err: any) {
        toast.error('Failed to load registered student directory.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadProfiles();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Realtime Subscriptions
  useEffect(() => {
    const handleInsert = (newProfile: StudentProfile) => {
      setProfiles((prev) => {
        // Prevent duplicate insertion
        if (prev.some((p) => p.id === newProfile.id)) return prev;
        return [newProfile, ...prev];
      });
      toast.info(`🔔 New Registry entry: ${newProfile.full_name}!`);
    };

    const handleDelete = (deletedId: string) => {
      setProfiles((prev) => prev.filter((p) => p.id !== deletedId));
      toast.info('🗑️ A registry entry was removed.');
    };

    const handleUpdate = (updatedProfile: StudentProfile) => {
      setProfiles((prev) =>
        prev.map((p) => (p.id === updatedProfile.id ? updatedProfile : p))
      );
    };

    if (USING_MOCK_DATA) {
      // Connect to local mock pub-sub
      const sub = mockRealtimeHub.subscribe((payload) => {
        if (payload.eventType === 'INSERT') {
          handleInsert(payload.new);
        } else if (payload.eventType === 'DELETE') {
          handleDelete(payload.old.id);
        } else if (payload.eventType === 'UPDATE') {
          handleUpdate(payload.new);
        }
      });
      return () => sub.unsubscribe();
    } else {
      if (!supabase) return;
      
      const channel = supabase
        .channel('schema-db-changes')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'student_profiles' },
          (payload) => {
            if (payload.eventType === 'INSERT') {
              handleInsert(payload.new as StudentProfile);
            } else if (payload.eventType === 'DELETE') {
              handleDelete(payload.old.id);
            } else if (payload.eventType === 'UPDATE') {
              handleUpdate(payload.new as StudentProfile);
            }
          }
        )
        .subscribe();

      return () => {
        channel.unsubscribe();
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Compute stats/filters list
  const coursesList = ['ALL', ...Array.from(new Set(profiles.map((p) => p.course)))];
  const technologiesList = ['ALL', ...Array.from(new Set(profiles.map((p) => p.favorite_technology)))];

  // Filtering Logic
  const filteredProfiles = profiles.filter((p) => {
    const matchesSearch =
      p.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.college_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.skills.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCourse = courseFilter === 'ALL' || p.course === courseFilter;
    const matchesTech = techFilter === 'ALL' || p.favorite_technology === techFilter;

    return matchesSearch && matchesCourse && matchesTech;
  });

  // Helper for avatar colors (creates modern cyberpunk gradients based on name)
  const getAvatarGradient = (name: string) => {
    const charCodeSum = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const mod = charCodeSum % 3;
    if (mod === 0) return 'from-cyan-500 to-blue-600 shadow-cyan-500/20';
    if (mod === 1) return 'from-purple-500 to-pink-600 shadow-purple-500/20';
    return 'from-indigo-500 to-violet-600 shadow-indigo-500/20';
  };

  // Helper for card glow border colors based on favorite technology
  const getTechGlowClass = (tech: string) => {
    const t = tech.toLowerCase();
    if (t.includes('react') || t.includes('supabase') || t.includes('tailwind')) {
      return 'hover:border-cyan-500/40 hover:shadow-[0_0_20px_rgba(6,182,212,0.15)]';
    }
    if (t.includes('type') || t.includes('next') || t.includes('node')) {
      return 'hover:border-purple-500/40 hover:shadow-[0_0_20px_rgba(168,85,247,0.15)]';
    }
    return 'hover:border-pink-500/40 hover:shadow-[0_0_20px_rgba(236,72,153,0.15)]';
  };

  // Format timestamp relatively
  const formatTimeAgo = (isoString: string) => {
    const diffMs = Date.now() - new Date(isoString).getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffMins < 1) return 'Just now';
    if (diffMins === 1) return '1 minute ago';
    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffHours === 1) return '1 hour ago';
    if (diffHours < 24) return `${diffHours} hours ago`;
    return new Date(isoString).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-screen pb-12">
      <Navbar />

      {/* Cyber Grid backdrop overlay */}
      <div className="absolute inset-0 -z-20 cyber-grid-overlay opacity-[0.03] pointer-events-none"></div>

      <main className="max-w-7xl mx-auto px-4 md:px-8 mt-8">
        
        {/* Top Hero Banner */}
        <section className="glass-panel rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 border border-white/10 relative overflow-hidden mb-8 shadow-2xl">
          {/* Neon side decor */}
          <div className="absolute left-0 top-0 h-full w-[3px] bg-gradient-to-b from-cyan-400 via-purple-500 to-transparent"></div>
          
          <div className="space-y-2 text-center md:text-left relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 text-xs font-mono uppercase tracking-widest font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '4s' }} />
              <span>LIVE GRID ACTIVATED</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-cyber font-black tracking-wide text-white m-0 uppercase">
              STUDENT GRID MATRIX
            </h1>
            <p className="text-slate-400 text-sm max-w-2xl leading-relaxed">
              Syncing live student profiles directly across all client terminals in real-time. Fill out the registry card to join the visual roster grid.
            </p>
          </div>

          {/* Large Stat Widget */}
          <div className="flex-shrink-0 flex items-center gap-4 bg-slate-950/40 p-4 rounded-xl border border-white/5 shadow-inner">
            <div className="w-14 h-14 rounded-lg bg-gradient-to-tr from-cyan-500 to-purple-600 flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <Users className="w-7 h-7 text-white" />
            </div>
            <div>
              <p className="text-slate-500 text-[10px] font-cyber uppercase tracking-widest leading-none">Registered Node Counts</p>
              {loading ? (
                <div className="h-9 w-16 skeleton-pulse rounded mt-1"></div>
              ) : (
                <p className="text-3xl font-cyber font-black text-white mt-1 leading-none">
                  {profiles.length}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Filters and Controls */}
        <section className="glass-panel rounded-xl p-4 md:p-6 mb-8 flex flex-col lg:flex-row gap-4 justify-between border border-white/8">
          {/* Search */}
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
              <Search className="w-4.5 h-4.5" />
            </span>
            <input
              type="text"
              placeholder="Search registry names, colleges, or skills..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full cyber-input pl-11 text-sm text-slate-200 placeholder-slate-500 focus:border-cyan-400"
            />
          </div>

          {/* Filter selectors */}
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Filter by Course */}
            <div className="relative min-w-[200px] flex items-center">
              <span className="absolute left-3 text-slate-400 pointer-events-none">
                <BookOpen className="w-4 h-4" />
              </span>
              <select
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
                className="w-full cyber-input pl-9 text-xs focus:border-purple-400 cursor-pointer appearance-none bg-[#03030f]/60 pr-8"
              >
                <option value="ALL">All Courses</option>
                {coursesList.filter(c => c !== 'ALL').map((c, i) => (
                  <option key={i} value={c} className="bg-[#03030f] text-slate-200">
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Filter by Tech */}
            <div className="relative min-w-[180px] flex items-center">
              <span className="absolute left-3 text-slate-400 pointer-events-none">
                <Code2 className="w-4 h-4" />
              </span>
              <select
                value={techFilter}
                onChange={(e) => setTechFilter(e.target.value)}
                className="w-full cyber-input pl-9 text-xs focus:border-pink-500 cursor-pointer appearance-none bg-[#03030f]/60 pr-8"
              >
                <option value="ALL">All Tech</option>
                {technologiesList.filter(t => t !== 'ALL').map((t, i) => (
                  <option key={i} value={t} className="bg-[#03030f] text-slate-200">
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Live Grid */}
        {loading ? (
          /* Skeleton Loader Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="glass-panel rounded-xl p-6 border border-white/5 space-y-4 h-[240px]">
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full skeleton-pulse flex-shrink-0"></div>
                  <div className="space-y-2 flex-1">
                    <div className="h-4 skeleton-pulse rounded w-3/4"></div>
                    <div className="h-3 skeleton-pulse rounded w-1/2"></div>
                  </div>
                </div>
                <div className="h-4 skeleton-pulse rounded w-full mt-6"></div>
                <div className="h-3 skeleton-pulse rounded w-5/6"></div>
                <div className="flex gap-2 pt-2">
                  <div className="h-5 skeleton-pulse rounded w-14"></div>
                  <div className="h-5 skeleton-pulse rounded w-16"></div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredProfiles.length === 0 ? (
          /* Empty State */
          <div className="glass-panel rounded-2xl p-12 text-center border border-white/5 flex flex-col items-center justify-center max-w-xl mx-auto mt-12 slide-in-card">
            <Cpu className="w-16 h-16 text-slate-600 mb-4 animate-pulse-slow" />
            <h3 className="font-cyber font-bold text-lg text-white uppercase tracking-wider">No nodes registered</h3>
            <p className="text-slate-400 text-xs mt-2 max-w-sm">
              We couldn't find any student database profiles matching your selection. Use search filters or register a profile.
            </p>
          </div>
        ) : (
          /* Student Profiles Cards Grid */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProfiles.map((p) => {
              const initials = p.full_name
                .split(' ')
                .map((n) => n[0])
                .join('')
                .substring(0, 2)
                .toUpperCase();

              return (
                <div
                  key={p.id}
                  className={`glass-panel rounded-xl p-6 border border-white/10 flex flex-col justify-between h-[280px] shadow-lg transition-all duration-300 slide-in-card ${getTechGlowClass(
                    p.favorite_technology
                  )} group`}
                >
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-start gap-4">
                      {/* Avatar */}
                      <div
                        className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${getAvatarGradient(
                          p.full_name
                        )} flex items-center justify-center shadow-lg font-cyber font-black text-white text-sm tracking-tighter flex-shrink-0 relative`}
                      >
                        {initials}
                        {/* Interactive online pulse dot */}
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-[#03030f] shadow-sm animate-pulse shadow-emerald-400/50"></span>
                      </div>
                      
                      <div className="min-w-0 flex-1">
                        <h3 className="text-base font-cyber font-bold text-white tracking-wide truncate group-hover:text-cyan-400 transition-colors">
                          {p.full_name}
                        </h3>
                        <p className="text-slate-400 text-xs truncate font-medium">{p.college_name}</p>
                        <p className="text-[10px] text-slate-500 font-mono truncate mt-0.5">{p.course}</p>
                      </div>
                    </div>

                    {/* Bio */}
                    <p className="text-slate-300 text-xs line-clamp-3 leading-relaxed italic bg-slate-950/25 p-2.5 rounded border border-white/2 min-h-[66px]">
                      {p.short_bio ? `"${p.short_bio}"` : '"No biological logs updated in system."'}
                    </p>
                  </div>

                  {/* Footer (Skills Tags, favorite technology, timestamp) */}
                  <div className="space-y-3 pt-3 border-t border-white/5 mt-4">
                    {/* Skills Checklist Tags */}
                    <div className="flex flex-wrap gap-1 items-center max-h-[22px] overflow-hidden">
                      {p.skills.split(',').slice(0, 3).map((s, i) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 rounded-md bg-white/3 border border-white/5 text-[9px] font-medium text-slate-400 truncate max-w-[80px]"
                        >
                          {s.trim()}
                        </span>
                      ))}
                      {p.skills.split(',').length > 3 && (
                        <span className="text-[9px] text-slate-500 font-bold pl-0.5">
                          +{p.skills.split(',').length - 3}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      {/* Tech Badge */}
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-cyan-500/25 bg-cyan-950/10 text-cyan-400 text-[9.5px] font-mono font-bold tracking-wider uppercase">
                        <Cpu className="w-2.5 h-2.5" />
                        {p.favorite_technology}
                      </span>
                      
                      {/* Relative Time Stamp */}
                      <span className="text-[10px] text-slate-500 flex items-center gap-1 font-mono">
                        <Clock className="w-3 h-3 text-slate-600" />
                        {formatTimeAgo(p.created_at)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Futuristic footer */}
      <footer className="max-w-7xl mx-auto px-4 md:px-8 mt-16 text-center text-slate-600 font-mono text-[10px] tracking-widest border-t border-white/5 pt-8">
        ALPHA LIVE STUDENT REGISTRATION DASHBOARD // SECURED WITH SUPABASE // OWNER: SHRIRAM HEGDE // © 2026 ALPHA
      </footer>
    </div>
  );
};
