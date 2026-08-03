import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { USING_MOCK_DATA } from '../lib/supabase';
import { LogOut, User, Menu, X, ShieldAlert, Terminal, Activity } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="glass-panel sticky top-0 z-40 border-b border-white/10 px-4 md:px-8 py-3 select-none">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-cyan-400 to-purple-600 flex items-center justify-center shadow-lg shadow-cyan-500/25 group-hover:scale-105 transition-transform duration-250">
            <span className="font-cyber font-black text-white text-sm">α</span>
          </div>
          <div className="flex flex-col">
            <span className="font-cyber font-black tracking-widest bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-500 text-sm md:text-base leading-none">
              ALPHA STUDENT
            </span>
            <span className="text-[9px] text-slate-500 font-mono tracking-widest mt-0.5 leading-none">
              LIVE GRID SYNC
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <div className="hidden md:flex items-center gap-6">
          <Link
            to="/"
            className={`font-cyber text-xs tracking-widest transition-colors duration-150 ${
              isActive('/') ? 'text-cyan-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            CANDY CRUSH
          </Link>
          
          <Link
            to="/dashboard"
            className={`font-cyber text-xs tracking-widest transition-colors duration-150 ${
              isActive('/dashboard') ? 'text-pink-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            STUDENT GRID
          </Link>
          
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className={`font-cyber text-xs tracking-widest transition-colors duration-150 flex items-center gap-1 ${
                isActive('/admin') ? 'text-purple-400 font-semibold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>ADMIN PANEL</span>
            </Link>
          )}
        </div>

        {/* Database Status and User Operations */}
        <div className="hidden md:flex items-center gap-4">
          
          {/* Mock vs Supabase Badge */}
          {USING_MOCK_DATA ? (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-purple-500/20 bg-purple-950/20 text-purple-400 text-[10px] font-mono font-bold animate-pulse shadow-md shadow-purple-500/5">
              <Activity className="w-3 h-3 text-purple-400" />
              <span>LOCAL MOCK SUBSCRIPTION</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full border border-emerald-500/20 bg-emerald-950/20 text-emerald-400 text-[10px] font-mono font-bold shadow-md shadow-emerald-500/5">
              <Terminal className="w-3 h-3 text-emerald-400" />
              <span>SUPABASE REALTIME CONNECTED</span>
            </div>
          )}

          {/* User Account Controls */}
          <div className="relative">
            <button
              onClick={() => setUserDropdownOpen(!userDropdownOpen)}
              className="flex items-center gap-2 p-1.5 rounded-lg border border-white/5 hover:border-white/10 bg-white/2 hover:bg-white/5 transition-all text-slate-300 hover:text-white"
            >
              <div className="w-7 h-7 rounded bg-gradient-to-tr from-cyan-500/20 to-purple-500/20 border border-cyan-500/30 flex items-center justify-center">
                <User className="w-4 h-4 text-cyan-400" />
              </div>
              <span className="text-xs font-medium max-w-[120px] truncate">{user?.email}</span>
            </button>

            {userDropdownOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setUserDropdownOpen(false)}></div>
                <div className="absolute right-0 mt-2 w-48 rounded-lg border border-white/10 bg-[#080815] shadow-2xl z-20 p-1 flex flex-col">
                  <div className="px-3 py-2 border-b border-white/5">
                    <p className="text-[10px] font-cyber text-cyan-400 uppercase tracking-widest">Signed in as</p>
                    <p className="text-xs text-slate-300 font-semibold truncate mt-0.5">{user?.email}</p>
                  </div>
                  
                  <button
                    onClick={() => {
                      setUserDropdownOpen(false);
                      handleLogout();
                    }}
                    className="w-full text-left px-3 py-2 hover:bg-white/5 text-slate-400 hover:text-rose-400 text-xs rounded transition-colors flex items-center gap-2 mt-1"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Terminate Session</span>
                  </button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Mobile Navigation Toggle */}
        <div className="flex md:hidden items-center gap-2">
          {/* Status Badge Mini */}
          {USING_MOCK_DATA ? (
            <span className="w-2.5 h-2.5 rounded-full bg-purple-500 animate-ping"></span>
          ) : (
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          )}

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-1 rounded bg-slate-900 border border-white/10 text-slate-400 hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden mt-4 pt-4 border-t border-white/5 space-y-4">
          <div className="flex flex-col gap-2.5">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`px-3 py-2 rounded text-sm font-cyber tracking-widest ${
                isActive('/') ? 'bg-cyan-500/10 text-cyan-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              CANDY CRUSH
            </Link>

            <Link
              to="/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className={`px-3 py-2 rounded text-sm font-cyber tracking-widest ${
                isActive('/dashboard') ? 'bg-pink-500/10 text-pink-400' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              STUDENT GRID
            </Link>
            
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className={`px-3 py-2 rounded text-sm font-cyber tracking-widest flex items-center gap-2 ${
                  isActive('/admin') ? 'bg-purple-500/10 text-purple-400' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <ShieldAlert className="w-4 h-4" />
                <span>ADMIN PANEL</span>
              </Link>
            )}
          </div>

          <div className="border-t border-white/5 pt-3 flex items-center justify-between text-xs">
            <span className="text-slate-500 truncate max-w-[160px]">{user?.email}</span>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                handleLogout();
              }}
              className="text-rose-400 hover:text-rose-300 font-semibold flex items-center gap-1"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};
