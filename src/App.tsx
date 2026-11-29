import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Login } from './pages/Login';
import { CandidatePortal } from './pages/CandidatePortal';
import { HrPortal } from './pages/HrPortal';
import { PublicVerify } from './pages/PublicVerify';
import { TransparencyDashboard } from './pages/TransparencyDashboard';
import { AdminPortal } from './pages/AdminPortal';
import { AuditVerify } from './pages/AuditVerify';

const queryClient = new QueryClient();

const RoleRedirect: React.FC = () => {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-12 text-center text-slate-500">Loading OfferTrust...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'CANDIDATE') return <Navigate to="/candidate" replace />;
  if (user.role === 'HR' || user.role === 'COMPANY_ADMIN') return <Navigate to="/hr" replace />;
  if (user.role === 'SUPER_ADMIN') return <Navigate to="/admin" replace />;
  return <Navigate to="/transparency" replace />;
};

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
            <Navbar />
            <main id="main-content" className="flex-1 focus:outline-none" tabIndex={-1}>
              <Routes>
                <Route path="/" element={<RoleRedirect />} />
                <Route path="/login" element={<Login />} />
                <Route path="/candidate" element={<CandidatePortal />} />
                <Route path="/hr" element={<HrPortal />} />
                <Route path="/verify/:offerCode" element={<PublicVerify />} />
                <Route path="/transparency" element={<TransparencyDashboard />} />
                <Route path="/admin" element={<AdminPortal />} />
                <Route path="/audit" element={<AuditVerify />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
};

export default App;
