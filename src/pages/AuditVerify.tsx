import React, { useState, useEffect } from 'react';
import { ShieldCheck, CheckCircle2, AlertTriangle, RefreshCw, Hash, Lock, Database } from 'lucide-react';
import { api } from '../services/api';

export const AuditVerify: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const checkIntegrity = async () => {
    try {
      setLoading(true);
      const res = await api.get('/audit/verify-chain');
      setData(res.data);
    } catch (err: any) {
      console.error('Audit verification error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkIntegrity();
  }, []);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8" id="main-content">
      <div className="pb-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-7 h-7 text-emerald-600" />
            Cryptographic Audit Trail Integrity
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Blockchain-grade tamper-evident SHA-256 hash chaining securing all status transitions, verification approvals, and consent revocations.
          </p>
        </div>
        <button
          onClick={checkIntegrity}
          className="inline-flex items-center gap-2 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl border border-slate-200 transition-colors"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Re-validate Chain
        </button>
      </div>

      <div className="mt-6 space-y-6">
        {/* Status Box */}
        <div className={`p-6 rounded-3xl border ${data?.auditTrailIntact ? 'bg-emerald-50 border-emerald-200 text-emerald-950' : 'bg-rose-50 border-rose-200 text-rose-950'} shadow-sm`}>
          <div className="flex items-center gap-3">
            {data?.auditTrailIntact ? (
              <CheckCircle2 className="w-8 h-8 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-8 h-8 text-rose-600 shrink-0" />
            )}
            <div>
              <h2 className="text-lg font-black tracking-tight">
                {data?.auditTrailIntact ? 'Cryptographic Chain Valid & Unbroken' : 'Integrity Mismatch Detected'}
              </h2>
              <p className="text-xs mt-0.5 opacity-90">
                {data?.message || 'Validating cryptographic audit hashes...'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-6 pt-4 border-t border-emerald-200/60">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider block opacity-70">Total State Logs</span>
              <span className="text-xl font-black mt-0.5 block">{data?.totalLogsAudited || 0} Records</span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider block opacity-70">Hashing Algorithm</span>
              <span className="text-xl font-black mt-0.5 block">SHA-256</span>
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider block opacity-70">Genesis Anchor</span>
              <span className="text-xs font-mono font-bold mt-1.5 block">0000000000000000...</span>
            </div>
          </div>
        </div>

        {/* Explanation Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Lock className="w-4 h-4 text-indigo-600" />
            How OfferTrust Eliminates Data Tampering
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Every offer issuance, candidate upload, HR approval seal, consent grant, and status transition is recorded with a recursive SHA-256 hash:
          </p>
          <div className="p-3 bg-slate-900 text-slate-100 rounded-xl font-mono text-xs">
            currentLogHash = SHA-256(previousLogHash + JSON.stringify(actionPayload))
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            If a malicious insider or compromised administrator attempts to modify a candidate's salary, forged offer status, or consent record directly in the SQL database, the recursive hash chain breaks immediately, exposing the exact record ID where tampering occurred.
          </p>
        </div>
      </div>
    </div>
  );
};
