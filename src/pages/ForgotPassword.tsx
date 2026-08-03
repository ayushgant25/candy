import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, HelpCircle, ArrowLeft, Send } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export const ForgotPassword: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { forgotPassword } = useAuth();
  const toast = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email) {
      toast.error('Email parameter is required to recover security key.');
      return;
    }

    setSubmitting(true);
    try {
      await forgotPassword(email);
    } catch (err: any) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center p-4 relative overflow-hidden select-none">
      {/* Background neon glows */}
      <div className="absolute top-1/3 left-1/3 w-80 h-80 rounded-full bg-cyan-500/10 blur-[80px] pointer-events-none animate-float-fast"></div>
      <div className="absolute bottom-1/3 right-1/3 w-90 h-90 rounded-full bg-purple-500/10 blur-[100px] pointer-events-none animate-float-slow" style={{ animationDelay: '1.5s' }}></div>

      {/* Grid overlay */}
      <div className="absolute inset-0 cyber-grid-overlay opacity-10 pointer-events-none"></div>

      {/* Main Container */}
      <div className="w-full max-w-md glass-panel rounded-2xl p-8 md:p-10 shadow-2xl relative border border-white/10 slide-in-card">
        {/* Glow boarder top */}
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent"></div>

        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-12 h-12 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center mb-4 animate-bounce" style={{ animationDuration: '3s' }}>
            <HelpCircle className="w-6 h-6 text-cyan-400" />
          </div>
          <h1 className="text-xl md:text-2xl font-cyber font-bold tracking-wide text-white m-0">
            RECOVER ACCESS KEY
          </h1>
          <p className="text-slate-400 text-xs mt-2 max-w-xs">
            Submit your authenticated email address below. We will transmit key recovery instructions.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-cyber tracking-widest text-cyan-400 block uppercase">
              Terminal Email Address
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

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-lg btn-cyber-cyan font-cyber font-bold tracking-widest text-xs flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin"></div>
                <span>TRANSMITTING...</span>
              </>
            ) : (
              <>
                <Send className="w-3.5 h-3.5" />
                <span>SEND DECRYPTION LINK</span>
              </>
            )}
          </button>
        </form>

        <div className="mt-8 flex justify-center">
          <Link
            to="/login"
            className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
            <span>Return to login terminal</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
