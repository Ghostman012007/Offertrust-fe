import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShieldCheck, XCircle, CheckCircle2, Building2, Calendar, Hash, ArrowLeft, AlertTriangle } from 'lucide-react';
import { api } from '../services/api';

export const PublicVerify: React.FC = () => {
  const { offerCode } = useParams<{ offerCode: string }>();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const verifyOffer = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.get(`/offers/verify/${offerCode}`);
        setData(res.data);
      } catch (err: any) {
        setError(err.response?.data?.error || 'Failed to authenticate offer record');
      } finally {
        setLoading(false);
      }
    };

    if (offerCode) {
      verifyOffer();
    }
  }, [offerCode]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-12" id="main-content">
      <div className="mb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Portal Home
        </Link>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
        {/* Verification Status Header */}
        <div className={`p-8 text-center text-white ${data?.isAuthentic ? 'bg-gradient-to-tr from-emerald-600 to-teal-700' : 'bg-gradient-to-tr from-rose-600 to-red-700'}`}>
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center mx-auto mb-3 shadow-inner">
            {data?.isAuthentic ? (
              <ShieldCheck className="w-10 h-10 text-white" aria-hidden="true" />
            ) : (
              <XCircle className="w-10 h-10 text-white" aria-hidden="true" />
            )}
          </div>

          <h1 className="text-2xl font-black tracking-tight">
            {loading ? 'Cryptographically Authenticating...' : data?.isAuthentic ? 'Official Verified Offer' : 'Unverified or Counterfeit Offer'}
          </h1>
          <p className="text-xs text-white/90 mt-1 max-w-md mx-auto">
            OfferTrust Public Authenticity Seal (Tamper-Evident SHA-256 Engine)
          </p>
        </div>

        {/* Verification Details Body */}
        <div className="p-8">
          {loading ? (
            <div className="py-8 text-center text-slate-500 text-sm">Consulting cryptographic ledger...</div>
          ) : error || !data?.isAuthentic ? (
            <div className="text-center py-6">
              <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-900 text-xs text-left mb-6">
                <span className="font-bold block mb-1 flex items-center gap-1.5 text-rose-800">
                  <AlertTriangle className="w-4 h-4" />
                  Authenticity Verification Failed
                </span>
                The offer code <code className="font-mono font-bold bg-white px-1.5 py-0.5 rounded border border-rose-200">{offerCode}</code> does not match any authenticated corporate issuance in the OfferTrust database, or has been revoked.
              </div>
              <p className="text-xs text-slate-500">
                If you suspect this document is forged, please file an official fraud report with evidence.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Issuing Organization</span>
                  <div className="flex items-center gap-2 mt-1">
                    <Building2 className="w-4 h-4 text-indigo-600" />
                    <span className="text-sm font-black text-slate-900">{data.verificationDetails.issuingOrganization}</span>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full inline-block mt-2">
                    Verified Corporate Entity
                  </span>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Verified Offer Code</span>
                  <div className="flex items-center gap-2 mt-1">
                    <Hash className="w-4 h-4 text-indigo-600" />
                    <span className="font-mono text-sm font-black text-slate-900">{data.verificationDetails.uniqueOfferCode}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 block mt-2">
                    Designation: <span className="font-semibold text-slate-700">{data.verificationDetails.roleTitle}</span>
                  </span>
                </div>
              </div>

              {/* Security & Cryptographic Confirmation */}
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-2 text-xs text-emerald-950">
                <div className="flex items-center gap-2 font-bold text-emerald-900">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  Cryptographic Hash Validated (SHA-256)
                </div>
                <div className="font-mono text-[11px] bg-white p-2 rounded-lg border border-emerald-200 break-all text-slate-700">
                  {data.verificationDetails.documentSha256}
                </div>
                <div className="text-[10px] text-emerald-800 leading-snug">
                  This SHA-256 checksum exactly matches the binary digest recorded by the issuing organization at the time of signing.
                </div>
              </div>

              {/* Privacy Notice */}
              <div className="text-center p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <h4 className="text-xs font-bold text-slate-800">Privacy Notice Under India DPDP Act, 2023</h4>
                <p className="text-[11px] text-slate-500 mt-1 max-w-md mx-auto leading-relaxed">
                  Confidential compensation figures and personal candidate identifiers are masked by default to protect financial privacy and prevent predatory offer shopping.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
