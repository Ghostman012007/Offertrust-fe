import React, { useState, useEffect } from 'react';
import { 
  FileCheck2, ShieldCheck, Search, PlusCircle, CheckCircle, XCircle, 
  AlertTriangle, QrCode, ExternalLink, Download, UserSearch 
} from 'lucide-react';
import { api } from '../services/api';
import { Offer, ConsentGrant } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';

export const HrPortal: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'queue' | 'issue' | 'lookup'>('queue');
  const [queue, setQueue] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);

  // Issue Offer State
  const [issueData, setIssueData] = useState({
    candidateEmail: '',
    candidateName: '',
    roleTitle: 'Software Engineer',
    location: 'Bengaluru, KA',
    ctcTotalInr: '2400000',
    fixedPayInr: '2000000',
    variablePayInr: '400000',
    joiningBonusInr: '100000',
    esopsInr: '0',
  });
  const [issuedOfferResult, setIssuedOfferResult] = useState<any>(null);
  const [isIssuing, setIsIssuing] = useState(false);

  // Candidate Lookup State
  const [searchEmail, setSearchEmail] = useState('');
  const [lookupResult, setLookupResult] = useState<any>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [consentModalOfferId, setConsentModalOfferId] = useState<string | null>(null);
  const [purposeNote, setPurposeNote] = useState('Background verification and benchmark alignment.');

  const fetchQueue = async () => {
    try {
      setLoading(true);
      const res = await api.get('/offers/verification-queue');
      setQueue(res.data.queue || []);
    } catch (err: any) {
      console.error('Error fetching verification queue:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  const handleVerifyDecision = async (offerId: string, decision: 'VERIFIED' | 'REJECTED', flagAsFraud = false) => {
    const reasonNote = prompt(
      decision === 'VERIFIED' ? 'Optional verification approval note:' : 'Enter mandatory rejection / fraud reason:'
    );
    if (decision === 'REJECTED' && !reasonNote) return;

    try {
      await api.patch(`/offers/${offerId}/verify`, {
        decision,
        reasonNote,
        flagAsFraud,
      });
      fetchQueue();
      alert(`Offer marked as ${decision}${flagAsFraud ? ' and submitted to Fraud Investigation Queue' : ''}.`);
    } catch (err: any) {
      alert(`Decision failed: ${err.response?.data?.error || err.message}`);
    }
  };

  const handleIssueSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsIssuing(true);
    setIssuedOfferResult(null);

    try {
      const res = await api.post('/offers/issue', {
        ...issueData,
        ctcTotalInr: parseFloat(issueData.ctcTotalInr),
        fixedPayInr: parseFloat(issueData.fixedPayInr),
        variablePayInr: parseFloat(issueData.variablePayInr),
        joiningBonusInr: parseFloat(issueData.joiningBonusInr || '0'),
        esopsInr: parseFloat(issueData.esopsInr || '0'),
      });
      if (res.data.success) {
        setIssuedOfferResult(res.data);
      }
    } catch (err: any) {
      alert(`Failed to issue offer: ${err.response?.data?.error || err.message}`);
    } finally {
      setIsIssuing(false);
    }
  };

  const handleCandidateSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchEmail) return;

    setIsSearching(true);
    setLookupResult(null);

    try {
      const res = await api.get(`/consents/hr/candidate-check?email=${encodeURIComponent(searchEmail)}`);
      setLookupResult(res.data);
    } catch (err: any) {
      alert(`Lookup failed: ${err.response?.data?.error || err.message}`);
    } finally {
      setIsSearching(false);
    }
  };

  const handleRequestConsent = async () => {
    if (!consentModalOfferId || !lookupResult) return;

    try {
      const res = await api.post('/consents/request', {
        candidateEmail: searchEmail,
        offerId: consentModalOfferId,
        purposeNote,
        scope: {
          show_existence: true,
          show_company: true,
          show_total_ctc: true,
          show_breakdown: false,
          show_document: false,
        },
      });
      alert('Consent request dispatched to candidate. You will be notified upon authorization.');
      setConsentModalOfferId(null);
    } catch (err: any) {
      alert(`Consent request failed: ${err.response?.data?.error || err.message}`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" id="main-content">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">HR & Recruiter Governance Portal</h1>
          <p className="text-sm text-slate-600 mt-1">
            Issue cryptographically stamped offer letters with QR badges, review candidate claims, and perform cross-offer checks.
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 mt-6" role="tablist">
        <button
          role="tab"
          aria-selected={activeTab === 'queue'}
          onClick={() => setActiveTab('queue')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'queue'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <FileCheck2 className="w-4 h-4" />
          Verification Queue ({queue.length})
        </button>
        <button
          role="tab"
          aria-selected={activeTab === 'issue'}
          onClick={() => setActiveTab('issue')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'issue'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <PlusCircle className="w-4 h-4" />
          Issue Official Offer (with QR)
        </button>
        <button
          role="tab"
          aria-selected={activeTab === 'lookup'}
          onClick={() => setActiveTab('lookup')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'lookup'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <UserSearch className="w-4 h-4" />
          Candidate Cross-Offer Lookup
        </button>
      </div>

      {/* Tab 1: Verification Queue */}
      {activeTab === 'queue' && (
        <div className="mt-6 space-y-6">
          {loading ? (
            <div className="py-12 text-center text-slate-500">Loading incoming claims...</div>
          ) : queue.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-8">
              <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">Verification Queue Clear</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                No pending candidate uploads claiming employment from your organization at this time.
              </p>
            </div>
          ) : (
            <div className="grid gap-6">
              {queue.map((item) => (
                <div key={item.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h3 className="text-base font-bold text-slate-900">{item.roleTitle}</h3>
                        <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                          Claimed by: {item.candidate?.fullName} ({item.candidate?.email})
                        </span>
                        <StatusBadge status={item.verificationStatus} />
                      </div>
                      <div className="text-xs text-slate-500 mt-1">
                        Offer Code: <code className="font-mono font-bold text-slate-700">{item.uniqueOfferCode}</code> • Claimed CTC: <span className="font-bold text-slate-900">₹{((item.ctcTotalInr || 0) / 100000).toFixed(2)} LPA</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleVerifyDecision(item.id, 'VERIFIED')}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500"
                      >
                        Approve (Issue Seal)
                      </button>
                      <button
                        onClick={() => handleVerifyDecision(item.id, 'REJECTED', false)}
                        className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors"
                      >
                        Reject
                      </button>
                      <button
                        onClick={() => handleVerifyDecision(item.id, 'REJECTED', true)}
                        className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5"
                      >
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Flag as Fraud
                      </button>
                    </div>
                  </div>

                  {/* Forensic AI Risk Breakdown Panel */}
                  <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-200">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">AI Forensic Risk Assessment</span>
                      <span className={`text-xs font-extrabold px-2 py-0.5 rounded-full ${item.aiFraudScore > 50 ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'}`}>
                        Risk Score: {item.aiFraudScore} / 100
                      </span>
                    </div>

                    {item.aiFlagsJson && JSON.parse(item.aiFlagsJson).length > 0 ? (
                      <ul className="text-xs text-rose-900 space-y-1 list-disc pl-5 mt-2 bg-rose-50/50 p-2.5 rounded-lg border border-rose-200/60">
                        {JSON.parse(item.aiFlagsJson).map((flag: string, idx: number) => (
                          <li key={idx} className="font-medium">{flag}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-xs text-emerald-700">No cryptographic tampering or arithmetic anomalies detected.</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Issue Official Offer */}
      {activeTab === 'issue' && (
        <div className="mt-6 max-w-2xl bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-1">Issue Authenticated Offer Letter</h2>
          <p className="text-xs text-slate-500 mb-4">
            Generates an official PDF embedded with a tamper-evident OfferTrust QR badge and unique verification code.
          </p>

          {issuedOfferResult && (
            <div className="p-4 mb-6 bg-emerald-50 border border-emerald-200 rounded-xl space-y-3">
              <div className="flex items-center gap-2 text-emerald-900 font-bold text-sm">
                <ShieldCheck className="w-5 h-5 text-emerald-600" />
                Offer Successfully Generated and Cryptographically Registered!
              </div>
              <div className="text-xs text-emerald-800">
                Verified Offer Code: <code className="font-mono font-bold bg-white px-2 py-0.5 rounded border border-emerald-200">{issuedOfferResult.offer.uniqueOfferCode}</code>
              </div>
              <div className="flex items-center gap-3 pt-1">
                <a
                  href={`http://localhost:5000/api/offers/${issuedOfferResult.offer.id}/download?token=${localStorage.getItem('offertrust_token')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 text-white rounded-lg text-xs font-bold shadow-sm"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download PDF with QR
                </a>
                <a
                  href={`/verify/${issuedOfferResult.offer.uniqueOfferCode}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white text-emerald-800 border border-emerald-300 rounded-lg text-xs font-bold"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  View Public Verification Badge
                </a>
              </div>
            </div>
          )}

          <form onSubmit={handleIssueSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Candidate Full Name *</label>
                <input
                  type="text"
                  required
                  value={issueData.candidateName}
                  onChange={(e) => setIssueData({ ...issueData, candidateName: e.target.value })}
                  placeholder="e.g. Aarav Sharma"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Candidate Email Address *</label>
                <input
                  type="email"
                  required
                  value={issueData.candidateEmail}
                  onChange={(e) => setIssueData({ ...issueData, candidateEmail: e.target.value })}
                  placeholder="candidate@email.com"
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Designation / Role Title *</label>
                <input
                  type="text"
                  required
                  value={issueData.roleTitle}
                  onChange={(e) => setIssueData({ ...issueData, roleTitle: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Location *</label>
                <input
                  type="text"
                  required
                  value={issueData.location}
                  onChange={(e) => setIssueData({ ...issueData, location: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Total CTC (₹) *</label>
                <input
                  type="number"
                  required
                  value={issueData.ctcTotalInr}
                  onChange={(e) => setIssueData({ ...issueData, ctcTotalInr: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-bold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Fixed Pay (₹) *</label>
                <input
                  type="number"
                  required
                  value={issueData.fixedPayInr}
                  onChange={(e) => setIssueData({ ...issueData, fixedPayInr: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Variable Pay (₹) *</label>
                <input
                  type="number"
                  required
                  value={issueData.variablePayInr}
                  onChange={(e) => setIssueData({ ...issueData, variablePayInr: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isIssuing}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl shadow-sm transition-all focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50"
            >
              {isIssuing ? 'Generating Verifiable PDF...' : 'Issue & Cryptographically Stamp Offer'}
            </button>
          </form>
        </div>
      )}

      {/* Tab 3: Candidate Cross-Offer Lookup */}
      {activeTab === 'lookup' && (
        <div className="mt-6 space-y-6 max-w-3xl">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-base font-bold text-slate-900 mb-1">Privacy-Preserving Candidate Check</h2>
            <p className="text-xs text-slate-500 mb-4">
              Check whether an applicant holds existing verified offers. Under DPDP regulations, salary details remain strictly private until candidate explicitly approves your consent request.
            </p>

            <form onSubmit={handleCandidateSearch} className="flex gap-2">
              <input
                type="email"
                required
                value={searchEmail}
                onChange={(e) => setSearchEmail(e.target.value)}
                placeholder="Enter candidate email (e.g. aarav@candidate.org)"
                className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              />
              <button
                type="submit"
                disabled={isSearching}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl shadow-sm transition-all flex items-center gap-2"
              >
                <Search className="w-4 h-4" />
                {isSearching ? 'Checking...' : 'Check Status'}
              </button>
            </form>

            {lookupResult && (
              <div className="mt-6 p-5 bg-slate-50 rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-slate-900">{lookupResult.candidateName || searchEmail}</span>
                    <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${lookupResult.hasVerifiedOffers ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'}`}>
                      {lookupResult.hasVerifiedOffers ? 'Active Verified Offers Detected' : 'No Verified Offers on File'}
                    </span>
                  </div>
                  <span className="text-xs font-semibold text-slate-500">
                    Verified Offers Count: <span className="font-bold text-slate-800">{lookupResult.verifiedOfferCount}</span>
                  </span>
                </div>

                {lookupResult.hasVerifiedOffers ? (
                  <div className="mt-4 space-y-3">
                    <p className="text-xs text-slate-600">
                      This candidate holds {lookupResult.verifiedOfferCount} verified offer(s). Compensation details and issuing company identities are protected by candidate consent policy.
                    </p>
                    {lookupResult.offers?.map((off: any, i: number) => (
                      <div key={i} className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-200 text-xs">
                        <div>
                          <span className="font-bold text-slate-800">Verified Offer #{i + 1}</span>
                          <span className="ml-2 text-slate-500">Lifecycle State: {off.candidateStatus}</span>
                        </div>
                        <button
                          onClick={() => setConsentModalOfferId(off.offerId)}
                          className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-lg border border-indigo-200 transition-colors"
                        >
                          Request Consent to View
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-3 text-xs text-slate-500">
                    No verified offers recorded for this email. Candidate has no conflicting accepted recruitment offers.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Consent Request Modal */}
      <Modal isOpen={!!consentModalOfferId} onClose={() => setConsentModalOfferId(null)} title="Request Candidate Consent for Compensation Disclosure">
        <div className="space-y-4">
          <p className="text-xs text-slate-600">
            India DPDP Act (2023) requires an explicit purpose statement and field-level request when accessing candidate employment data.
          </p>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Stated Purpose for Verification *</label>
            <textarea
              required
              rows={3}
              value={purposeNote}
              onChange={(e) => setPurposeNote(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            />
          </div>

          <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl text-xs text-indigo-900">
            <span className="font-bold block mb-1">Requested Disclosure Scope:</span>
            <ul className="list-disc pl-5 space-y-0.5">
              <li>Offer Existence & Authenticity</li>
              <li>Issuing Employer Name</li>
              <li>Total CTC Figure</li>
            </ul>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={handleRequestConsent}
              className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-sm"
            >
              Dispatch Consent Request to Candidate
            </button>
            <button
              onClick={() => setConsentModalOfferId(null)}
              className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
