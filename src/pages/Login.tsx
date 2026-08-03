import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, Lock, Mail, Terminal, Sparkles } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const { signIn } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      await signIn(email, password, rememberMe);
      // Wait for AuthContext state to settle before navigating
      setTimeout(() => {
        navigate('/');
      }, 500);
    } catch (err: any) {
      // Toast notifications are already sent inside AuthContext
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 relative overflow-hidden select-none">
      {/* Abstract background blobs */}
      <div className="absolute top-1/4 left-1/4 w-80 h-80 rounded-full bg-cyan-500/10 blur-[80px] pointer-events-none animate-float-slow"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-purple-500/10 blur-[100px] pointer-events-none animate-float-medium" style={{ animationDelay: '2s' }}></div>

      {/* Cyber grid backdrop decoration */}
      <div className="absolute inset-0 cyber-grid-overlay opacity-10 pointer-events-none"></div>

      {/* Split screen outer container (Glassmorphic) */}
      <div className="w-full max-w-4xl glass-panel rounded-2xl grid md:grid-cols-12 overflow-hidden shadow-2xl relative border border-white/10 slide-in-card">
        {/* Left Side - Promo/Aesthetic (hidden on mobile) */}
        <div className="hidden md:flex md:col-span-5 bg-gradient-to-br from-purple-950/40 to-slate-950/80 p-8 flex-col justify-between border-r border-white/5 relative">
          {/* Subtle neon glowing gradient line */}
          <div className="absolute top-0 right-0 w-[2px] h-full bg-gradient-to-b from-cyan-400/40 via-purple-500/40 to-transparent"></div>
          
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-cyan-400 to-purple-600 flex items-center justify-center shadow-lg shadow-cyan-500/30">
              <span className="font-cyber font-bold text-white text-xs">α</span>
            </div>
            <span className="font-cyber font-bold tracking-wider bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-purple-400 text-sm">
              ALPHA DASH
            </span>
          </div>

          <div className="my-auto space-y-4">
            <h2 className="font-cyber font-extrabold text-2xl tracking-wide text-white leading-tight">
              THE NEXT<br />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-500">
                GENERATION
              </span><br />
              IS LIVE.
            </h2>
            <p className="text-slate-400 text-xs leading-relaxed">
              Connect to our real-time classroom sync grid. Watch registrations populate live during demonstrations.
            </p>
          </div>

          <div className="flex items-center gap-2 text-[10px] text-slate-500 font-mono">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span>OWNER: SHRIRAM HEGDE // MOCK MODE SUPPORTED</span>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="col-span-12 md:col-span-7 p-8 md:p-12 flex flex-col justify-center">
          <div className="mb-8">
            <h1 className="text-2xl md:text-3xl font-cyber font-bold tracking-wide text-white flex items-center gap-2 m-0 p-0">
              SYSTEM LOGIN
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Provide credentials to access your console.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Input */}
            <div className="space-y-2">
              <label className="text-xs font-cyber tracking-widest text-cyan-400 block uppercase">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  required
                  placeholder="name@college.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full cyber-input pl-10 text-sm focus:border-cyan-400"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="text-xs font-cyber tracking-widest text-purple-400 block uppercase">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs text-slate-400 hover:text-cyan-400 transition-colors"
                >
                  Forgot Key?
                </Link>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full cyber-input pl-10 pr-10 text-sm focus:border-purple-400"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-white transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Options */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-white/10 bg-slate-900 text-cyan-500 focus:ring-0 focus:ring-offset-0 accent-cyan-500 cursor-pointer"
                />
                <span className="text-xs text-slate-400 hover:text-slate-200 transition-colors">
                  Keep terminal session
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-lg btn-cyber-cyan font-cyber font-bold tracking-widest text-sm flex items-center justify-center gap-2"
            >
              {submitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
                  <span>AUTHORIZING...</span>
                </>
              ) : (
                <>
                  <Terminal className="w-4 h-4" />
                  <span>AUTHORIZE ACCESS</span>
                </>
              )}
            </button>
          </form>

          {/* Bottom redirection */}
          <div className="mt-8 text-center text-xs text-slate-400">
            Don't have a security profile?{' '}
            <Link to="/signup" className="text-cyan-400 hover:text-cyan-300 font-semibold hover:underline">
              Create Profile
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
