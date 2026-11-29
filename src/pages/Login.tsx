import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, UserCheck, Briefcase, GraduationCap, ShieldAlert } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';

export const Login: React.FC = () => {
  const { login, quickLoginAs } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await api.post('/auth/login', { email, password });
      if (res.data.success) {
        login(res.data.token, res.data.user);
        if (res.data.user.role === 'CANDIDATE') navigate('/candidate');
        else if (res.data.user.role === 'HR' || res.data.user.role === 'COMPANY_ADMIN') navigate('/hr');
        else if (res.data.user.role === 'SUPER_ADMIN') navigate('/admin');
        else navigate('/transparency');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Invalid credentials or account suspended');
    } finally {
      setLoading(false);
    }
  };

  const personas = [
    {
      role: 'Candidate',
      name: 'Aarav Sharma',
      email: 'aarav@candidate.org',
      desc: 'Holds 2 verified offers (Razorpay & Microsoft). Demonstrates vault & consent controls.',
      icon: UserCheck,
      color: 'bg-blue-50 text-blue-700 border-blue-200 hover:border-blue-400',
    },
    {
      role: 'HR Recruiter',
      name: 'Priya Singh (Razorpay)',
      email: 'priya.singh@razorpay.com',
      desc: 'Issues official offers with QR badges and reviews candidate verification queue.',
      icon: Briefcase,
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:border-emerald-400',
    },
    {
      role: 'HR Recruiter',
      name: 'Karan Malhotra (Microsoft)',
      email: 'karan.m@microsoft.com',
      desc: 'Cross-verifies candidate offers using privacy-preserving boolean lookup and ABAC consent.',
      icon: Briefcase,
      color: 'bg-teal-50 text-teal-700 border-teal-200 hover:border-teal-400',
    },
    {
      role: 'Placement Cell',
      name: 'Dr. R. K. Verma (IIT Delhi)',
      email: 'placement@iitd.ac.in',
      desc: 'Monitors college-wide placement stats, recruiter reliability, and offer acceptance trends.',
      icon: GraduationCap,
      color: 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:border-indigo-400',
    },
    {
      role: 'Super Admin',
      name: 'Dev Administrator',
      email: 'admin@offertrust.org',
      desc: 'Investigates counterfeit offer fraud reports and manages the due-process blacklist registry.',
      icon: ShieldAlert,
      color: 'bg-purple-50 text-purple-700 border-purple-200 hover:border-purple-400',
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-8">
        <div className="w-14 h-14 mx-auto mb-3 rounded-2xl bg-indigo-600 flex items-center justify-center text-white shadow-lg shadow-indigo-200">
          <ShieldCheck className="w-8 h-8" aria-hidden="true" />
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Welcome to OfferTrust
        </h1>
        <p className="text-sm text-slate-600 mt-2 max-w-md mx-auto">
          The verified recruitment offer ecosystem eliminating fake offer letters and protecting candidate privacy.
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-8 items-start">
        {/* Standard Login Form */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-4">Account Login</h2>

          {error && (
            <div
              role="alert"
              aria-live="polite"
              className="p-3 mb-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-xs font-bold text-slate-700 mb-1">
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@organization.com"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-bold text-slate-700 mb-1">
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-lg shadow-sm transition-all focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          <div className="mt-4 text-center">
            <span className="text-xs text-slate-500">
              Demo accounts use password: <code className="bg-slate-100 px-1.5 py-0.5 rounded text-indigo-700 font-mono">Password123!</code>
            </span>
          </div>
        </div>

        {/* 1-Click Persona Quick Logins for Judges */}
        <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-base font-bold text-slate-900">One-Click Demo Personas</h2>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full">
              Instant Eval
            </span>
          </div>
          <p className="text-xs text-slate-500 mb-4">
            Click any persona below to authenticate instantly with full seeded relational context.
          </p>

          <div className="space-y-2.5">
            {personas.map((p) => {
              const Icon = p.icon;
              return (
                <button
                  key={p.email}
                  onClick={async () => {
                    await quickLoginAs(p.email);
                    if (p.role === 'Candidate') navigate('/candidate');
                    else if (p.role.includes('HR')) navigate('/hr');
                    else if (p.role.includes('Super Admin')) navigate('/admin');
                    else navigate('/transparency');
                  }}
                  className={`w-full text-left p-3 rounded-xl border ${p.color} transition-all shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 group flex items-start gap-3`}
                >
                  <Icon className="w-5 h-5 shrink-0 mt-0.5 opacity-80 group-hover:scale-110 transition-transform" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-900">{p.name}</span>
                      <span className="text-[10px] uppercase font-bold px-1.5 py-0.2 bg-white rounded shadow-2xs">
                        {p.role}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">{p.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
