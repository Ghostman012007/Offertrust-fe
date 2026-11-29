import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, ShieldX, FileWarning, CheckCircle, 
  XCircle, Scale, PlusCircle, AlertTriangle 
} from 'lucide-react';
import { api } from '../services/api';
import { FraudReport, BlacklistEntry } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';

export const AdminPortal: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'reports' | 'blacklist' | 'file'>('reports');
  const [reports, setReports] = useState<FraudReport[]>([]);
  const [blacklist, setBlacklist] = useState<BlacklistEntry[]>([]);
  const [loading, setLoading] = useState(true);

  // File Report Form State
  const [reportForm, setReportForm] = useState({
    targetType: 'COMPANY' as 'CANDIDATE' | 'HR' | 'COMPANY' | 'OFFER',
    targetId: '',
    category: 'FAKE_OFFER' as 'FAKE_OFFER' | 'SALARY_TAMPERING' | 'IMPERSONATION' | 'GHOSTING_RETRACT',
    description: '',
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [reportsRes, blacklistRes] = await Promise.all([
        api.get('/fraud/admin/reports'),
        api.get('/fraud/blacklist/registry'),
      ]);
      setReports(reportsRes.data.reports || []);
      setBlacklist(blacklistRes.data.entries || []);
    } catch (err: any) {
      console.error('Error fetching admin fraud data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDecideReport = async (reportId: string, decision: 'CONFIRMED' | 'DISMISSED') => {
    const decisionReason = prompt(
      decision === 'CONFIRMED'
        ? 'Enter mandatory findings note for blacklisting due process:'
        : 'Enter dismissal reason:'
    );
    if (!decisionReason) return;

    try {
      await api.patch(`/fraud/admin/reports/${reportId}/decide`, {
        decision,
        decisionReason,
      });
      alert(`Report marked as ${decision}. Target updated according to due process.`);
      fetchData();
    } catch (err: any) {
      alert(`Decision failed: ${err.response?.data?.error || err.message}`);
    }
  };

  const handleAppealDecision = async (entryId: string, decision: 'OVERTURNED' | 'ACTIVE') => {
    const note = prompt(`Enter appeal decision note for ${decision}:`);
    if (!note) return;

    try {
      await api.patch(`/fraud/admin/blacklist/${entryId}/appeal`, {
        decision,
        note,
      });
      alert(`Appeal marked as ${decision}.`);
      fetchData();
    } catch (err: any) {
      alert(`Appeal decision failed: ${err.response?.data?.error || err.message}`);
    }
  };

  const handleFileReport = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/fraud/reports', {
        ...reportForm,
        evidenceKeys: ['evidence_document.pdf'],
      });
      alert('Fraud report submitted to administrative moderation queue.');
      setReportForm({
        targetType: 'COMPANY',
        targetId: '',
        category: 'FAKE_OFFER',
        description: '',
      });
      setActiveTab('reports');
      fetchData();
    } catch (err: any) {
      alert(`Failed to file report: ${err.response?.data?.error || err.message}`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" id="main-content">
      {/* Header */}
      <div className="pb-6 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <ShieldAlert className="w-7 h-7 text-indigo-600" />
          Fraud Investigation, Due Process & Blacklist Governance
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Evidence-backed fraud investigation queue ensuring no automatic blacklisting without recorded administrative findings.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 mt-6" role="tablist">
        <button
          role="tab"
          aria-selected={activeTab === 'reports'}
          onClick={() => setActiveTab('reports')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'reports'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <FileWarning className="w-4 h-4" />
          Fraud Investigation Queue ({reports.filter(r => r.status === 'OPEN').length} Open)
        </button>
        <button
          role="tab"
          aria-selected={activeTab === 'blacklist'}
          onClick={() => setActiveTab('blacklist')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'blacklist'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <ShieldX className="w-4 h-4" />
          Official Blacklist Registry ({blacklist.length})
        </button>
        <button
          role="tab"
          aria-selected={activeTab === 'file'}
          onClick={() => setActiveTab('file')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'file'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <PlusCircle className="w-4 h-4" />
          File New Fraud Report
        </button>
      </div>

      {/* Tab 1: Investigation Queue */}
      {activeTab === 'reports' && (
        <div className="mt-6 space-y-6">
          {loading ? (
            <div className="py-12 text-center text-slate-500">Loading moderation queue...</div>
          ) : reports.length === 0 ? (
            <div className="p-8 bg-white rounded-2xl border border-slate-200 text-center text-slate-500 text-xs">
              No fraud reports filed.
            </div>
          ) : (
            <div className="grid gap-6">
              {reports.map((r) => (
                <div key={r.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-rose-100 text-rose-800">
                          {r.category}
                        </span>
                        <StatusBadge status={r.status} />
                      </div>
                      <h3 className="text-sm font-bold text-slate-900 mt-2">
                        Target Type: <span className="text-indigo-700">{r.targetType}</span> (ID: <code className="font-mono text-xs">{r.targetId}</code>)
                      </h3>
                      <div className="text-xs text-slate-500 mt-0.5">
                        Filed by: {r.reporter.fullName} ({r.reporter.role}) on {new Date(r.createdAt).toLocaleDateString()}
                      </div>
                    </div>

                    {r.status === 'OPEN' && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleDecideReport(r.id, 'CONFIRMED')}
                          className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors"
                        >
                          Confirm & Blacklist
                        </button>
                        <button
                          onClick={() => handleDecideReport(r.id, 'DISMISSED')}
                          className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors"
                        >
                          Dismiss Claim
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700">
                    <span className="font-bold text-slate-900 block mb-1">Report Description & Evidence Summary:</span>
                    {r.description}
                  </div>

                  {r.decisionReason && (
                    <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl text-xs text-indigo-950">
                      <span className="font-bold text-indigo-900 block mb-1">Administrative Finding Recorded:</span>
                      "{r.decisionReason}"
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Blacklist Registry & Appeals */}
      {activeTab === 'blacklist' && (
        <div className="mt-6 space-y-6">
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-start gap-3">
            <ShieldX className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
            <div className="text-xs text-rose-950">
              <span className="font-bold block text-sm mb-0.5">Ecosystem Warning Protocol</span>
              Entities listed on this registry trigger automated red-flag warning banners whenever a candidate attempts to upload an offer from them, or when recruiters look up a blacklisted candidate.
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-[10px] border-b border-slate-200">
                  <tr>
                    <th scope="col" className="px-6 py-3">Entity Type</th>
                    <th scope="col" className="px-6 py-3">Target ID</th>
                    <th scope="col" className="px-6 py-3">Due Process Reason</th>
                    <th scope="col" className="px-6 py-3">Active Status</th>
                    <th scope="col" className="px-6 py-3 text-right">Appeals Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {blacklist.map((entry) => (
                    <tr key={entry.id} className="hover:bg-slate-50">
                      <td className="px-6 py-3.5 font-bold text-slate-900">{entry.entityType}</td>
                      <td className="px-6 py-3.5 font-mono text-[11px] text-slate-600">{entry.entityId}</td>
                      <td className="px-6 py-3.5 text-slate-700 max-w-xs">{entry.reasonSummary}</td>
                      <td className="px-6 py-3.5">
                        <StatusBadge status={entry.activeStatus} type="blacklist" />
                      </td>
                      <td className="px-6 py-3.5 text-right space-x-2">
                        {entry.activeStatus === 'ACTIVE' ? (
                          <button
                            onClick={() => handleAppealDecision(entry.id, 'OVERTURNED')}
                            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded text-[11px]"
                          >
                            Overturn
                          </button>
                        ) : (
                          <span className="text-[11px] font-semibold text-slate-400">Overturned</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: File New Report */}
      {activeTab === 'file' && (
        <div className="mt-6 max-w-xl bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-1">File Official Recruitment Fraud Report</h2>
          <p className="text-xs text-slate-500 mb-4">
            Report fake offer letters, ghosting retractions, or recruiter impersonation for investigation.
          </p>

          <form onSubmit={handleFileReport} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Target Type *</label>
                <select
                  value={reportForm.targetType}
                  onChange={(e) => setReportForm({ ...reportForm, targetType: e.target.value as any })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  <option value="COMPANY">Company / Employer</option>
                  <option value="CANDIDATE">Candidate</option>
                  <option value="HR">Recruiter / HR</option>
                  <option value="OFFER">Specific Offer Letter</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Violation Category *</label>
                <select
                  value={reportForm.category}
                  onChange={(e) => setReportForm({ ...reportForm, category: e.target.value as any })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  <option value="FAKE_OFFER">Counterfeit / Forged Offer Letter</option>
                  <option value="SALARY_TAMPERING">Salary Tampering / Inflation</option>
                  <option value="IMPERSONATION">Recruiter Impersonation</option>
                  <option value="GHOSTING_RETRACT">Ghosting & Unlawful Retraction</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Target Identifier (Org ID, Email, or Offer Code) *</label>
              <input
                type="text"
                required
                placeholder="e.g. Acme Fake Corp or candidate@email.com"
                value={reportForm.targetId}
                onChange={(e) => setReportForm({ ...reportForm, targetId: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Factual Description & Evidence Summary *</label>
              <textarea
                required
                rows={4}
                placeholder="Provide detailed facts, discrepancy notes, or email header records..."
                value={reportForm.description}
                onChange={(e) => setReportForm({ ...reportForm, description: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl shadow-sm transition-all"
            >
              Submit for Formal Investigation
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
