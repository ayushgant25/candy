import React, { useState, useEffect } from 'react';
import { Navbar } from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import type { StudentProfile } from '../context/AuthContext';
import { supabase, USING_MOCK_DATA, mockRealtimeHub } from '../lib/supabase';
import { useToast } from '../context/ToastContext';
import { Trash2, Search, ShieldAlert, Users, Database, Terminal, RefreshCw, Layers } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface DBActivityLog {
  id: string;
  type: 'INSERT' | 'DELETE' | 'INFO';
  message: string;
  timestamp: string;
}

export const AdminPanel: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const [profiles, setProfiles] = useState<StudentProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [courseFilter, setCourseFilter] = useState('ALL');
  const [techFilter, setTechFilter] = useState('ALL');

  // Real-time Database Activity Log Feed
  const [activityLogs, setActivityLogs] = useState<DBActivityLog[]>([]);

  // Safety guard: only admins allowed
  useEffect(() => {
    if (!user || user.role !== 'admin') {
      toast.error('Access Denied. Administrator clearance required.');
      navigate('/');
    }
  }, [user, navigate, toast]);

  // Load profiles
  const loadProfiles = async () => {
    setLoading(true);
    try {
      if (USING_MOCK_DATA) {
        const raw = localStorage.getItem('alpha_mock_profiles');
        const data = raw ? JSON.parse(raw) : [];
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
      toast.error('Failed to load profile listings.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfiles();
    
    // Add initial log
    addActivityLog('INFO', 'Database connection established. Standing by.');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addActivityLog = (type: 'INSERT' | 'DELETE' | 'INFO', message: string) => {
    const newLog: DBActivityLog = {
      id: Math.random().toString(36).substring(2, 9),
      type,
      message,
      timestamp: new Date().toLocaleTimeString()
    };
    setActivityLogs((prev) => [newLog, ...prev].slice(0, 15)); // Keep last 15 logs
  };

  // Realtime subscription for logs feed
  useEffect(() => {
    const handleInsert = (newProfile: StudentProfile) => {
      setProfiles((prev) => {
        if (prev.some((p) => p.id === newProfile.id)) return prev;
        return [newProfile, ...prev];
      });
      addActivityLog('INSERT', `Inserted node [${newProfile.full_name}]`);
    };

    const handleDelete = (deletedId: string) => {
      setProfiles((prev) => prev.filter((p) => p.id !== deletedId));
      addActivityLog('DELETE', `Deleted node ID [${deletedId}]`);
    };

    if (USING_MOCK_DATA) {
      const sub = mockRealtimeHub.subscribe((payload) => {
        if (payload.eventType === 'INSERT') {
          handleInsert(payload.new);
        } else if (payload.eventType === 'DELETE') {
          handleDelete(payload.old.id);
        }
      });
      return () => sub.unsubscribe();
    } else {
      if (!supabase) return;
      const channel = supabase
        .channel('admin-db-changes')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'student_profiles' },
          (payload) => {
            if (payload.eventType === 'INSERT') {
              handleInsert(payload.new as StudentProfile);
            } else if (payload.eventType === 'DELETE') {
              handleDelete(payload.old.id);
            }
          }
        )
        .subscribe();

      return () => {
        channel.unsubscribe();
      };
    }
  }, []);

  // Delete profile operation
  const handleDeleteProfile = async (id: string, name: string) => {
    setDeletingId(id);
    try {
      if (USING_MOCK_DATA) {
        const raw = localStorage.getItem('alpha_mock_profiles') || '[]';
        const profilesList = JSON.parse(raw);
        const updated = profilesList.filter((p: any) => p.id !== id);
        localStorage.setItem('alpha_mock_profiles', JSON.stringify(updated));

        // Update local profiles list
        setProfiles((prev) => prev.filter((p) => p.id !== id));
        
        // Broadcast delete
        mockRealtimeHub.broadcast('DELETE', { old: { id } });

        toast.success(`Removed student profile entry for ${name}.`);
        addActivityLog('DELETE', `Deleted node [${name}] via local mock override`);
      } else {
        if (!supabase) return;
        const { error } = await supabase
          .from('student_profiles')
          .delete()
          .eq('id', id);

        if (error) throw error;
        
        // Local state updates are processed via realtime subscription
        toast.success(`Profile for ${name} has been removed.`);
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete student profile.');
      console.error(err);
    } finally {
      setDeletingId(null);
    }
  };

  // Get courses and tech list
  const coursesList = ['ALL', ...Array.from(new Set(profiles.map((p) => p.course)))];
  const technologiesList = ['ALL', ...Array.from(new Set(profiles.map((p) => p.favorite_technology)))];

  // Filtering
  const filteredProfiles = profiles.filter((p) => {
    const matchesSearch =
      p.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.college_name.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCourse = courseFilter === 'ALL' || p.course === courseFilter;
    const matchesTech = techFilter === 'ALL' || p.favorite_technology === techFilter;

    return matchesSearch && matchesCourse && matchesTech;
  });

  return (
    <div className="min-h-screen pb-12">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 md:px-8 mt-8">
        
        {/* Title Header */}
        <section className="mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shadow-lg shadow-purple-500/5">
              <ShieldAlert className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-cyber font-black tracking-wide text-white uppercase m-0 leading-none">
                ADMIN COMMAND CONSOLE
              </h1>
              <p className="text-slate-400 text-xs mt-1 leading-none">
                Supervise active nodes, remove registry profiles, and inspect realtime query logs.
              </p>
            </div>
          </div>
        </section>

        {/* Analytics Section */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {/* Card 1: Registrations */}
          <div className="glass-panel rounded-xl p-5 border border-white/8 relative overflow-hidden flex items-center gap-4">
            <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/5 rounded-full blur-xl pointer-events-none"></div>
            <div className="w-12 h-12 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center flex-shrink-0 text-cyan-400">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-cyber tracking-widest uppercase">Total Registrations</p>
              <h3 className="text-2xl font-cyber font-black text-white mt-1 leading-none">{profiles.length}</h3>
            </div>
          </div>

          {/* Card 2: Database Source */}
          <div className="glass-panel rounded-xl p-5 border border-white/8 relative overflow-hidden flex items-center gap-4">
            <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-xl pointer-events-none"></div>
            <div className="w-12 h-12 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center flex-shrink-0 text-purple-400">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-cyber tracking-widest uppercase">Database Core</p>
              <h3 className="text-sm font-mono font-bold text-white mt-1.5 leading-none">
                {USING_MOCK_DATA ? 'LOCAL_STORAGE_MOCK' : 'SUPABASE_POSTGRESQL'}
              </h3>
            </div>
          </div>

          {/* Card 3: System Status */}
          <div className="glass-panel rounded-xl p-5 border border-white/8 relative overflow-hidden flex items-center gap-4">
            <div className="absolute top-0 right-0 w-24 h-24 bg-pink-500/5 rounded-full blur-xl pointer-events-none"></div>
            <div className="w-12 h-12 rounded-lg bg-pink-500/10 border border-pink-500/20 flex items-center justify-center flex-shrink-0 text-pink-400">
              <Terminal className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-cyber tracking-widest uppercase">Registry Reroute</p>
              <span className="inline-flex items-center gap-1.5 mt-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-[9px] font-bold font-mono uppercase tracking-wider leading-none">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                GRID_ONLINE
              </span>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Student Management Table (Col span 8) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="glass-panel rounded-xl border border-white/10 overflow-hidden shadow-2xl">
              
              {/* Header with Search & Filters */}
              <div className="p-5 border-b border-white/8 bg-slate-950/25 space-y-4">
                <h3 className="font-cyber font-bold text-sm text-white tracking-widest uppercase flex items-center gap-2 m-0 leading-none">
                  <Layers className="w-4 h-4 text-purple-400" />
                  <span>REGISTRY LISTING INDEX</span>
                </h3>

                <div className="flex flex-col md:flex-row gap-3 pt-2">
                  <div className="relative flex-1">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                      <Search className="w-4 h-4" />
                    </span>
                    <input
                      type="text"
                      placeholder="Filter student names, emails, colleges..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full cyber-input pl-9 py-2 text-xs focus:border-purple-400 placeholder-slate-500"
                    />
                  </div>

                  <div className="flex gap-2">
                    {/* Course select */}
                    <select
                      value={courseFilter}
                      onChange={(e) => setCourseFilter(e.target.value)}
                      className="cyber-input py-2 px-3 text-xs focus:border-cyan-400 cursor-pointer bg-slate-900/60"
                    >
                      <option value="ALL">All Courses</option>
                      {coursesList.filter(c => c !== 'ALL').map((c, i) => (
                        <option key={i} value={c}>{c}</option>
                      ))}
                    </select>

                    {/* Tech select */}
                    <select
                      value={techFilter}
                      onChange={(e) => setTechFilter(e.target.value)}
                      className="cyber-input py-2 px-3 text-xs focus:border-pink-500 cursor-pointer bg-slate-900/60"
                    >
                      <option value="ALL">All Tech</option>
                      {technologiesList.filter(t => t !== 'ALL').map((t, i) => (
                        <option key={i} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Table wrapper */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/5 text-slate-400 text-[10px] font-cyber uppercase tracking-widest bg-slate-950/20">
                      <th className="py-4 px-6 font-semibold">Student Profile</th>
                      <th className="py-4 px-6 font-semibold hidden md:table-cell">Registry Email</th>
                      <th className="py-4 px-6 font-semibold hidden lg:table-cell">College Name</th>
                      <th className="py-4 px-6 font-semibold text-right">Clearance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      [1, 2, 3].map((i) => (
                        <tr key={i} className="border-b border-white/5">
                          <td className="py-5 px-6">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded skeleton-pulse"></div>
                              <div className="space-y-1.5 flex-1">
                                <div className="h-3 w-24 skeleton-pulse rounded"></div>
                                <div className="h-2 w-16 skeleton-pulse rounded"></div>
                              </div>
                            </div>
                          </td>
                          <td className="py-5 px-6 hidden md:table-cell">
                            <div className="h-3 w-32 skeleton-pulse rounded"></div>
                          </td>
                          <td className="py-5 px-6 hidden lg:table-cell">
                            <div className="h-3 w-28 skeleton-pulse rounded"></div>
                          </td>
                          <td className="py-5 px-6 text-right">
                            <div className="h-7 w-16 skeleton-pulse rounded inline-block"></div>
                          </td>
                        </tr>
                      ))
                    ) : filteredProfiles.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-12 text-center text-xs text-slate-500">
                          No student nodes match criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredProfiles.map((p) => (
                        <tr key={p.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded bg-gradient-to-tr from-purple-500/20 to-pink-500/20 border border-purple-500/30 flex items-center justify-center font-cyber font-black text-xs text-purple-400">
                                {p.full_name[0].toUpperCase()}
                              </div>
                              <div className="min-w-0">
                                <p className="text-xs font-semibold text-slate-200 truncate">{p.full_name}</p>
                                <p className="text-[10px] text-slate-500 truncate mt-0.5">{p.course}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-6 text-xs text-slate-400 font-mono hidden md:table-cell">
                            {p.email}
                          </td>
                          <td className="py-4 px-6 text-xs text-slate-400 truncate max-w-[150px] hidden lg:table-cell">
                            {p.college_name}
                          </td>
                          <td className="py-4 px-6 text-right">
                            <button
                              disabled={deletingId === p.id}
                              onClick={() => handleDeleteProfile(p.id, p.full_name)}
                              className="px-2.5 py-1.5 rounded border border-rose-500/30 hover:border-rose-500 bg-rose-950/10 hover:bg-rose-950/30 text-rose-400 hover:text-rose-200 text-[10px] font-cyber font-bold transition-all inline-flex items-center gap-1.5 hover:shadow-lg hover:shadow-rose-500/10 disabled:opacity-50"
                            >
                              {deletingId === p.id ? (
                                <RefreshCw className="w-3 h-3 animate-spin" />
                              ) : (
                                <Trash2 className="w-3 h-3" />
                              )}
                              <span>DELETE</span>
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Right Column: Database Logs Activity Feed (Col span 4) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="glass-panel rounded-xl border border-white/10 p-5 shadow-2xl h-[475px] flex flex-col justify-between">
              
              <div className="space-y-4 flex-1 flex flex-col min-h-0">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <h3 className="font-cyber font-bold text-xs text-white tracking-widest uppercase flex items-center gap-2 m-0 leading-none">
                    <Terminal className="w-4 h-4 text-cyan-400 animate-pulse" />
                    <span>QUERY ACTIVITY LOG</span>
                  </h3>
                  <button
                    onClick={() => setActivityLogs([])}
                    className="text-[9px] font-cyber text-slate-500 hover:text-slate-300 uppercase tracking-wider"
                  >
                    Clear Logs
                  </button>
                </div>

                {/* Log Lines Feed */}
                <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 font-mono text-[10px] leading-relaxed mt-2 select-text">
                  {activityLogs.length === 0 ? (
                    <div className="text-slate-600 italic text-center pt-8">
                      [ Log buffer empty. Waiting for changes... ]
                    </div>
                  ) : (
                    activityLogs.map((log) => (
                      <div key={log.id} className="flex items-start gap-2 border-b border-white/2 pb-1.5">
                        <span className="text-slate-500 flex-shrink-0">[{log.timestamp}]</span>
                        <span
                          className={`font-semibold flex-shrink-0 ${
                            log.type === 'INSERT'
                              ? 'text-emerald-400'
                              : log.type === 'DELETE'
                              ? 'text-rose-400'
                              : 'text-cyan-400'
                          }`}
                        >
                          [{log.type}]
                        </span>
                        <span className="text-slate-400 break-all">{log.message}</span>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Console Prompt Decoration */}
              <div className="border-t border-white/5 pt-3 mt-3 flex items-center gap-2 text-[10px] font-mono text-cyan-500/80">
                <span className="animate-pulse">&gt;</span>
                <span className="text-slate-500 tracking-wider">Awaiting remote transactions...</span>
              </div>

            </div>
          </div>
        </div>
      </main>
      
      {/* Futuristic footer */}
      <footer className="max-w-7xl mx-auto px-4 md:px-8 mt-16 text-center text-slate-600 font-mono text-[10px] tracking-widest border-t border-white/5 pt-8 pb-12">
        ALPHA LIVE STUDENT REGISTRATION DASHBOARD // SECURED WITH SUPABASE // OWNER: SHRIRAM HEGDE // © 2026 ALPHA
      </footer>
    </div>
  );
};
