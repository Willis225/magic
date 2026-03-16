import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogIn, Wallet, PieChart, ShieldCheck, AlertCircle, Loader2, Mail, Lock, User as UserIcon, ArrowRight } from 'lucide-react';
import { api } from '../api';

type AuthMode = 'initial' | 'signin' | 'signup';

export default function Home() {
  const [error, setError] = useState<string | null>(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('initial');
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoggingIn(true);
    try {
      if (authMode === 'signup') {
        if (!name) throw new Error("Please enter your name");
        const data = await api.auth.signup(name, email, password);
        window.location.reload(); // Refresh to trigger auth check
      } else {
        const data = await api.auth.signin(email, password);
        window.location.reload(); // Refresh to trigger auth check
      }
    } catch (err: any) {
      console.error("Auth error:", err);
      setError(err.message || "An error occurred during authentication.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-red-600/20 rounded-full blur-[120px] -z-10 animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-red-900/20 rounded-full blur-[120px] -z-10 animate-pulse delay-1000" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-2xl w-full"
      >
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 mb-8">
          <Wallet size={16} />
          <span className="text-sm font-medium tracking-wide uppercase">SpendWise Student</span>
        </div>
        
        <h1 className="text-5xl lg:text-7xl font-serif font-bold mb-6 leading-tight">
          Master Your <span className="text-red-500">Finances</span> with Ease
        </h1>
        
        <p className="text-slate-400 text-lg mb-10 leading-relaxed">
          The ultimate student expense tracker. Manage budgets, track loans, and get AI-powered financial advice.
        </p>

        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400 text-sm text-left"
          >
            <AlertCircle size={20} className="shrink-0" />
            <p>{error}</p>
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          {authMode === 'initial' ? (
            <motion.div
              key="initial"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                {[
                  { icon: PieChart, title: 'Smart Analytics', desc: 'Visualize your spending habits' },
                  { icon: ShieldCheck, title: 'Secure Data', desc: 'Your data is safe in the cloud' },
                  { icon: Wallet, title: 'Budgeting', desc: 'Set and stick to your limits' }
                ].map((feature, idx) => (
                  <div key={idx} className="glass-card p-6 text-left border-red-500/10 hover:border-red-500/30 transition-all">
                    <feature.icon className="text-red-500 mb-4" size={24} />
                    <h3 className="font-semibold mb-2">{feature.title}</h3>
                    <p className="text-sm text-slate-400">{feature.desc}</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={() => setAuthMode('signin')}
                  className="inline-flex items-center justify-center gap-3 px-8 py-4 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-semibold transition-all shadow-lg shadow-red-600/20"
                >
                  <Mail size={20} />
                  <span>Sign in with Email</span>
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="glass-card p-8 max-w-md mx-auto border-red-500/20"
            >
              <h2 className="text-2xl font-bold mb-6">
                {authMode === 'signin' ? 'Welcome Back' : 'Create Account'}
              </h2>
              
              <form onSubmit={handleEmailAuth} className="space-y-4 text-left">
                {authMode === 'signup' && (
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-400 ml-1">Full Name</label>
                    <div className="relative">
                      <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-red-500/50 transition-colors"
                        placeholder="John Doe"
                      />
                    </div>
                  </div>
                )}

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-400 ml-1">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-red-500/50 transition-colors"
                      placeholder="you@example.com"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-400 ml-1">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl focus:outline-none focus:border-red-500/50 transition-colors"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoggingIn}
                  className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 bg-red-600 hover:bg-red-500 text-white rounded-xl font-semibold transition-all disabled:opacity-50 mt-4"
                >
                  {isLoggingIn ? <Loader2 size={20} className="animate-spin" /> : <ArrowRight size={20} />}
                  <span>{authMode === 'signin' ? 'Sign In' : 'Create Account'}</span>
                </button>
              </form>

              <div className="mt-6 pt-6 border-t border-white/5 flex flex-col gap-3">
                <button
                  onClick={() => setAuthMode(authMode === 'signin' ? 'signup' : 'signin')}
                  className="text-sm text-slate-400 hover:text-white transition-colors"
                >
                  {authMode === 'signin' ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
                </button>
                <button
                  onClick={() => setAuthMode('initial')}
                  className="text-sm text-red-500/70 hover:text-red-500 transition-colors"
                >
                  Go back
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <div className="mt-20 text-slate-500 text-sm">
        Trusted by students across Nigeria 🇳🇬
      </div>
    </div>
  );
}
