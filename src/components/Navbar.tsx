import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck, LogOut, UserCheck, BarChart3, ShieldAlert, FileText, CheckCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { user, logout, quickLoginAs } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-sm">
      {/* Skip to main content accessibility link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:bg-indigo-600 focus:text-white focus:rounded-md shadow-lg"
      >
        Skip to main content
      </a>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Brand */}
          <Link
            to="/"
            className="flex items-center gap-2.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg p-1"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-200">
              <ShieldCheck className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-slate-900 to-indigo-950 bg-clip-text text-transparent">
                OfferTrust
              </span>
              <span className="hidden sm:inline-block ml-2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                Verified Portal
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main Navigation">
            {user?.role === 'CANDIDATE' && (
              <Link
                to="/candidate"
                className="px-3 py-2 text-sm font-semibold text-slate-700 hover:text-indigo-600 hover:bg-slate-50 rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                Candidate Vault
              </Link>
            )}

            {(user?.role === 'HR' || user?.role === 'COMPANY_ADMIN') && (
              <Link
                to="/hr"
                className="px-3 py-2 text-sm font-semibold text-slate-700 hover:text-indigo-600 hover:bg-slate-50 rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                HR Portal
              </Link>
            )}

            <Link
              to="/transparency"
              className="px-3 py-2 text-sm font-semibold text-slate-700 hover:text-indigo-600 hover:bg-slate-50 rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 flex items-center gap-1.5"
            >
              <BarChart3 className="w-4 h-4 text-slate-500" aria-hidden="true" />
              Transparency
            </Link>

            <Link
              to="/admin"
              className="px-3 py-2 text-sm font-semibold text-slate-700 hover:text-indigo-600 hover:bg-slate-50 rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 flex items-center gap-1.5"
            >
              <ShieldAlert className="w-4 h-4 text-slate-500" aria-hidden="true" />
              Governance & Blacklist
            </Link>

            <Link
              to="/audit"
              className="px-3 py-2 text-sm font-semibold text-slate-700 hover:text-indigo-600 hover:bg-slate-50 rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500 flex items-center gap-1.5"
            >
              <CheckCircle className="w-4 h-4 text-emerald-600" aria-hidden="true" />
              Audit Integrity
            </Link>
          </nav>

          {/* User Controls & Demo Persona Switcher */}
          <div className="flex items-center gap-3">
            {/* Quick Demo Persona Dropdown */}
            <div className="relative">
              <label htmlFor="demo-role-select" className="sr-only">Quick Persona Switch</label>
              <select
                id="demo-role-select"
                onChange={(e) => quickLoginAs(e.target.value)}
                value={user?.email || ''}
                className="text-xs font-medium bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer shadow-sm"
                title="Switch persona for evaluation"
              >
                <option value="" disabled>Switch Demo Role ▾</option>
                <option value="aarav@candidate.org">Aarav (Candidate)</option>
                <option value="priya.singh@razorpay.com">Priya (Razorpay HR)</option>
                <option value="karan.m@microsoft.com">Karan (Microsoft HR)</option>
                <option value="placement@iitd.ac.in">Dr. Verma (T&P Cell)</option>
                <option value="admin@offertrust.org">Super Admin</option>
              </select>
            </div>

            {user ? (
              <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
                <div className="text-right hidden sm:block">
                  <div className="text-xs font-bold text-slate-900 leading-tight">{user.fullName}</div>
                  <div className="text-[10px] font-semibold text-indigo-700 uppercase tracking-wider">{user.role}</div>
                </div>
                <button
                  onClick={handleLogout}
                  className="p-2 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-rose-500"
                  aria-label="Log out"
                  title="Log out"
                >
                  <LogOut className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
