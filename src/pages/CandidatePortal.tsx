import React, { useState, useEffect } from 'react';
import { 
  FileText, Upload, ShieldCheck, Clock, CheckCircle2, XCircle, 
  Eye, EyeOff, AlertTriangle, Download, ArrowRight, ShieldAlert, Sparkles 
} from 'lucide-react';
import { api } from '../services/api';
import { Offer, ConsentGrant } from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';

export const CandidatePortal: React.FC = () => {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [consents, setConsents] = useState<ConsentGrant[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'vault' | 'consent'>('vault');

  // Upload modal state
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploadData, setUploadData] = useState({
    organizationId: '',
    roleTitle: '',
    location: '',
    ctcTotalInr: '',
    fixedPayInr: '',
    variablePayInr: '',
    hrContactEmail: '',
  });
  const [uploadAnalysis, setUploadAnalysis] = useState<any>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Consent response modal state
  const [selectedConsent, setSelectedConsent] = useState<ConsentGrant | null>(null);
  const [consentScope, setConsentScope] = useState({
    show_existence: true,
    show_company: true,
    show_total_ctc: true,
    show_breakdown: false,
    show_document: false,
  });
  const [expiryDays, setExpiryDays] = useState(7);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [offersRes, consentsRes] = await Promise.all([
        api.get('/offers/my-offers'),
        api.get('/consents/candidate/my-consents'),
      ]);
      setOffers(offersRes.data.offers || []);
      setConsents(consentsRes.data.consents || []);
    } catch (err: any) {
      console.error('Error fetching candidate data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleStatusChange = async (offerId: string, newStatus: string) => {
    try {
      await api.patch(`/offers/${offerId}/candidate-status`, { status: newStatus });
      fetchDashboardData();
    } catch (err: any) {
      alert(`Status update failed: ${err.response?.data?.error || err.message}`);
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) return;

    setIsUploading(true);
    setUploadError(null);
    setUploadAnalysis(null);

    const formData = new FormData();
    formData.append('document', file);
    Object.entries(uploadData).forEach(([key, val]) => formData.append(key, val));

    try {
      const res = await api.post('/offers/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.success) {
        setUploadAnalysis(res.data.verificationAnalysis);
        fetchDashboardData();
      }
    } catch (err: any) {
      setUploadError(err.response?.data?.error || 'Failed to analyze and upload offer letter');
    } finally {
      setIsUploading(false);
    }
  };

  const handleRespondConsent = async (status: 'APPROVED' | 'DENIED') => {
    if (!selectedConsent) return;
    try {
      await api.patch(`/consents/${selectedConsent.id}/respond`, {
        status,
        scope: consentScope,
        expiryDays,
      });
      setSelectedConsent(null);
      fetchDashboardData();
    } catch (err: any) {
      alert(`Error responding to consent: ${err.response?.data?.error || err.message}`);
    }
  };

  const handleRevokeConsent = async (consentId: string) => {
    if (!confirm('Are you sure you want to revoke consent? Employer access will be terminated immediately.')) return;
    try {
      await api.post(`/consents/${consentId}/revoke`);
      fetchDashboardData();
    } catch (err: any) {
      alert(`Failed to revoke consent: ${err.response?.data?.error || err.message}`);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" id="main-content">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">Candidate Offer Vault & Consent Centre</h1>
          <p className="text-sm text-slate-600 mt-1">
            Securely track verified job offers, manage status transitions, and enforce DPDP-compliant field disclosure.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsUploadOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl shadow-sm transition-all focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <Upload className="w-4 h-4" aria-hidden="true" />
            Upload Offer for AI Verification
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 mt-6" role="tablist">
        <button
          role="tab"
          aria-selected={activeTab === 'vault'}
          onClick={() => setActiveTab('vault')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'vault'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <FileText className="w-4 h-4" />
          My Offer Letters ({offers.length})
        </button>
        <button
          role="tab"
          aria-selected={activeTab === 'consent'}
          onClick={() => setActiveTab('consent')}
          className={`px-5 py-3 text-sm font-bold border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'consent'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
        >
          <Eye className="w-4 h-4" />
          Consent Requests & Privacy ({consents.filter(c => c.status === 'PENDING').length} Pending)
        </button>
      </div>

      {/* Tab 1: Offer Vault */}
      {activeTab === 'vault' && (
        <div className="mt-6 space-y-6">
          {loading ? (
            <div className="py-12 text-center text-slate-500">Loading your verified vault...</div>
          ) : offers.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-8">
              <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">No Offers in Vault</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Upload your external offer letter for cryptographic verification or wait for participating recruiters to issue directly.
              </p>
            </div>
          ) : (
            <div className="grid gap-6">
              {offers.map((offer) => (
                <div
                  key={offer.id}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <h2 className="text-lg font-bold text-slate-900">{offer.roleTitle}</h2>
                        <span className="text-sm font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-lg border border-indigo-200">
                          {offer.organization.legalName}
                        </span>
                        <StatusBadge status={offer.verificationStatus} />
                        <StatusBadge status={offer.candidateStatus} type="lifecycle" />
                      </div>
                      <div className="flex items-center gap-3 text-xs text-slate-500 mt-1.5 flex-wrap">
                        <span>Code: <code className="font-mono font-bold text-slate-700">{offer.uniqueOfferCode}</code></span>
                        <span>•</span>
                        <span>Location: {offer.location}</span>
                        <span>•</span>
                        <span>SHA-256: <code className="font-mono text-[10px] bg-slate-100 px-1 py-0.5 rounded">{offer.documentSha256?.substring(0, 16)}...</code></span>
                      </div>
                    </div>

                    {/* Lifecycle status transition controls */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-semibold text-slate-500">Update State:</span>
                      {offer.candidateStatus === 'OFFERED' && (
                        <>
                          <button
                            onClick={() => handleStatusChange(offer.id, 'ACCEPTED')}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-emerald-500"
                          >
                            Accept Offer
                          </button>
                          <button
                            onClick={() => handleStatusChange(offer.id, 'DECLINED')}
                            className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-lg border border-rose-200 transition-colors focus-visible:ring-2 focus-visible:ring-rose-500"
                          >
                            Decline
                          </button>
                        </>
                      )}
                      {offer.candidateStatus === 'ACCEPTED' && (
                        <button
                          onClick={() => handleStatusChange(offer.id, 'JOINED')}
                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500"
                        >
                          Mark as Joined
                        </button>
                      )}
                      {offer.documentKey && (
                        <a
                          href={`http://localhost:5000/api/offers/${offer.id}/download?token=${localStorage.getItem('offertrust_token')}`}
                          target="_blank"
                          rel="noreferrer"
                          className="p-2 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500"
                          title="Download Verifiable PDF"
                          aria-label="Download Verifiable PDF"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                      )}
                    </div>
                  </div>

                  {/* Financial Breakdown Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4 pt-2">
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Total CTC</span>
                      <span className="text-base font-extrabold text-slate-900 mt-0.5 block">
                        ₹{((offer.ctcTotalInr || 0) / 100000).toFixed(2)} LPA
                      </span>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Fixed Base</span>
                      <span className="text-base font-bold text-slate-700 mt-0.5 block">
                        ₹{((offer.fixedPayInr || 0) / 100000).toFixed(2)} LPA
                      </span>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">Variable / Bonus</span>
                      <span className="text-base font-bold text-slate-700 mt-0.5 block">
                        ₹{(((offer.variablePayInr || 0) + (offer.joiningBonusInr || 0)) / 100000).toFixed(2)} LPA
                      </span>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block">AI Fraud Score</span>
                      <span className={`text-base font-bold mt-0.5 block ${offer.aiFraudScore > 50 ? 'text-rose-600' : 'text-emerald-600'}`}>
                        {offer.aiFraudScore} / 100
                      </span>
                    </div>
                  </div>

                  {/* AI Flags Alert (if any) */}
                  {offer.aiFlagsJson && JSON.parse(offer.aiFlagsJson).length > 0 && (
                    <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900">
                      <span className="font-bold flex items-center gap-1.5 mb-1 text-amber-800">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                        AI Forensic Flags Detected:
                      </span>
                      <ul className="list-disc pl-5 space-y-0.5">
                        {JSON.parse(offer.aiFlagsJson).map((flag: string, idx: number) => (
                          <li key={idx}>{flag}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Consent Centre */}
      {activeTab === 'consent' && (
        <div className="mt-6 space-y-6">
          <div className="bg-indigo-50 border border-indigo-200 p-4 rounded-2xl flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-indigo-700 shrink-0 mt-0.5" />
            <div className="text-xs text-indigo-950">
              <span className="font-bold block text-sm mb-0.5">India DPDP Act (2023) Consent Gating</span>
              Recruiters can only see that you hold verified offers. They cannot view your salary or issuing companies until you grant explicit field-level authorization below. You can revoke access anytime with one click.
            </div>
          </div>

          <div className="grid gap-4">
            {consents.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-8">
                <CheckCircle2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-800">No Pending Requests</h3>
                <p className="text-xs text-slate-500 mt-1">
                  When prospective recruiters request verification, their authorization requests will appear here for your review.
                </p>
              </div>
            ) : (
              consents.map((c) => (
                <div key={c.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-slate-900">{c.requestingOrg.legalName}</span>
                      <StatusBadge status={c.status} />
                    </div>
                    <p className="text-xs text-slate-600 mt-1.5 italic">
                      " {c.purposeNote} "
                    </p>
                    <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-2">
                      <span>Requested for: <span className="font-semibold text-slate-700">{c.offer?.roleTitle} ({c.offer?.uniqueOfferCode})</span></span>
                      {c.expiresAt && (
                        <span>• Expires: {new Date(c.expiresAt).toLocaleDateString()}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {c.status === 'PENDING' && (
                      <button
                        onClick={() => {
                          setSelectedConsent(c);
                          try {
                            setConsentScope(JSON.parse(c.scopeJson));
                          } catch (e) {}
                        }}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-sm transition-colors focus-visible:ring-2 focus-visible:ring-indigo-500"
                      >
                        Review & Authorize
                      </button>
                    )}
                    {c.status === 'APPROVED' && (
                      <button
                        onClick={() => handleRevokeConsent(c.id)}
                        className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-xl border border-rose-200 transition-colors focus-visible:ring-2 focus-visible:ring-rose-500 flex items-center gap-1.5"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Revoke Access
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Upload Offer Modal */}
      <Modal isOpen={isUploadOpen} onClose={() => setIsUploadOpen(false)} title="Upload Offer Letter for AI Forensic Analysis">
        {uploadAnalysis ? (
          <div className="space-y-4">
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-center">
              <Sparkles className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
              <h3 className="font-bold text-emerald-950 text-base">Forensic Analysis Complete</h3>
              <p className="text-xs text-emerald-800 mt-1">
                Your offer has been analyzed against cryptographic hashes and recruiter email domains.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="font-bold block text-slate-500">AI Fraud Risk Score</span>
                <span className={`text-lg font-black ${uploadAnalysis.aiFraudScore > 50 ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {uploadAnalysis.aiFraudScore} / 100
                </span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                <span className="font-bold block text-slate-500">Status Recommendation</span>
                <span className="font-bold text-slate-800">{uploadAnalysis.recommendedStatus}</span>
              </div>
            </div>

            {uploadAnalysis.flags.length > 0 ? (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-950">
                <span className="font-bold block mb-1">Detected Flags:</span>
                <ul className="list-disc pl-5 space-y-1">
                  {uploadAnalysis.flags.map((f: string, i: number) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Zero anomalies detected. Routed to employer's verified HR team for final verification seal.
              </div>
            )}

            <button
              onClick={() => {
                setIsUploadOpen(false);
                setUploadAnalysis(null);
                setFile(null);
              }}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl"
            >
              Done & View Vault
            </button>
          </div>
        ) : (
          <form onSubmit={handleUploadSubmit} className="space-y-4">
            {uploadError && (
              <div role="alert" className="p-3 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-xl font-semibold">
                {uploadError}
              </div>
            )}

            <div>
              <label htmlFor="file-input" className="block text-xs font-bold text-slate-700 mb-1">
                Select Offer Letter (PDF Only, Magic Byte Checked) *
              </label>
              <input
                id="file-input"
                type="file"
                accept=".pdf,application/pdf"
                required
                onChange={(e) => setFile(e.target.files ? e.target.files[0] : null)}
                className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Job Role Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Software Engineer"
                  value={uploadData.roleTitle}
                  onChange={(e) => setUploadData({ ...uploadData, roleTitle: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Location *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bengaluru, KA"
                  value={uploadData.location}
                  onChange={(e) => setUploadData({ ...uploadData, location: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Recruiter / HR Contact Email (for Domain Check)</label>
              <input
                type="email"
                placeholder="e.g. recruiter@company.com"
                value={uploadData.hrContactEmail}
                onChange={(e) => setUploadData({ ...uploadData, hrContactEmail: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
              <span className="text-[10px] text-slate-400">Note: Generic @gmail.com domains trigger anomaly warnings.</span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Total CTC (₹) *</label>
                <input
                  type="number"
                  required
                  placeholder="2400000"
                  value={uploadData.ctcTotalInr}
                  onChange={(e) => setUploadData({ ...uploadData, ctcTotalInr: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Fixed Pay (₹) *</label>
                <input
                  type="number"
                  required
                  placeholder="2000000"
                  value={uploadData.fixedPayInr}
                  onChange={(e) => setUploadData({ ...uploadData, fixedPayInr: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Variable Pay (₹) *</label>
                <input
                  type="number"
                  required
                  placeholder="400000"
                  value={uploadData.variablePayInr}
                  onChange={(e) => setUploadData({ ...uploadData, variablePayInr: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Issuing Organization *</label>
              <select
                required
                value={uploadData.organizationId}
                onChange={(e) => setUploadData({ ...uploadData, organizationId: e.target.value })}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="">Select Employer ▾</option>
                <option value="razorpay-id-preset">Razorpay Software Private Limited</option>
                <option value="microsoft-id-preset">Microsoft India R&D Pvt Ltd</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={isUploading}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl shadow-sm transition-all disabled:opacity-50"
            >
              {isUploading ? 'Executing Forensic Pipeline...' : 'Run Forensic Verification & Submit'}
            </button>
          </form>
        )}
      </Modal>

      {/* Granular Consent Authorization Modal */}
      <Modal isOpen={!!selectedConsent} onClose={() => setSelectedConsent(null)} title="Granular Field-Level Consent Authorization">
        {selectedConsent && (
          <div className="space-y-4">
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl">
              <span className="text-xs font-bold text-slate-900 block">{selectedConsent.requestingOrg.legalName}</span>
              <p className="text-xs text-slate-600 mt-1 italic">
                "{selectedConsent.purposeNote}"
              </p>
            </div>

            <div className="border border-slate-200 rounded-xl p-4 space-y-3">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Select Fields to Disclose</h4>
              
              <label className="flex items-center justify-between text-xs font-semibold text-slate-700 cursor-pointer">
                <span>Disclose Company Name</span>
                <input
                  type="checkbox"
                  checked={consentScope.show_company}
                  onChange={(e) => setConsentScope({ ...consentScope, show_company: e.target.checked })}
                  className="w-4 h-4 text-indigo-600 rounded"
                />
              </label>

              <label className="flex items-center justify-between text-xs font-semibold text-slate-700 cursor-pointer">
                <span>Disclose Total CTC Figure</span>
                <input
                  type="checkbox"
                  checked={consentScope.show_total_ctc}
                  onChange={(e) => setConsentScope({ ...consentScope, show_total_ctc: e.target.checked })}
                  className="w-4 h-4 text-indigo-600 rounded"
                />
              </label>

              <label className="flex items-center justify-between text-xs font-semibold text-slate-700 cursor-pointer">
                <span>Disclose Fixed & Variable Breakdown</span>
                <input
                  type="checkbox"
                  checked={consentScope.show_breakdown}
                  onChange={(e) => setConsentScope({ ...consentScope, show_breakdown: e.target.checked })}
                  className="w-4 h-4 text-indigo-600 rounded"
                />
              </label>

              <label className="flex items-center justify-between text-xs font-semibold text-slate-700 cursor-pointer">
                <span>Permit Original PDF Download</span>
                <input
                  type="checkbox"
                  checked={consentScope.show_document}
                  onChange={(e) => setConsentScope({ ...consentScope, show_document: e.target.checked })}
                  className="w-4 h-4 text-indigo-600 rounded"
                />
              </label>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Authorization Expiry Window</label>
              <select
                value={expiryDays}
                onChange={(e) => setExpiryDays(parseInt(e.target.value))}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              >
                <option value={1}>1 Day (Single Verification Session)</option>
                <option value={7}>7 Days (Standard Recruitment Window)</option>
                <option value={30}>30 Days</option>
              </select>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => handleRespondConsent('APPROVED')}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm"
              >
                Grant Granular Authorization
              </button>
              <button
                onClick={() => handleRespondConsent('DENIED')}
                className="py-2.5 px-4 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs rounded-xl border border-rose-200"
              >
                Deny Request
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
