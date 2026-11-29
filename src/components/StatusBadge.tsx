import React from 'react';
import { CheckCircle2, AlertCircle, Clock, XCircle, ShieldAlert, Award } from 'lucide-react';

interface StatusBadgeProps {
  status: string;
  type?: 'verification' | 'lifecycle' | 'blacklist';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, type = 'verification' }) => {
  let bg = 'bg-slate-100 text-slate-800 border-slate-200';
  let Icon = Clock;
  let label = status;

  if (status === 'VERIFIED') {
    bg = 'bg-emerald-50 text-emerald-800 border-emerald-300';
    Icon = CheckCircle2;
    label = 'Verified Authentic';
  } else if (status === 'PENDING_VERIFICATION' || status === 'PENDING') {
    bg = 'bg-amber-50 text-amber-900 border-amber-300';
    Icon = Clock;
    label = 'Verification Pending';
  } else if (status === 'REJECTED' || status === 'DENIED') {
    bg = 'bg-rose-50 text-rose-900 border-rose-300';
    Icon = XCircle;
    label = 'Flagged / Rejected';
  } else if (status === 'ACCEPTED') {
    bg = 'bg-blue-50 text-blue-900 border-blue-300';
    Icon = Award;
    label = 'Offer Accepted';
  } else if (status === 'JOINED') {
    bg = 'bg-indigo-50 text-indigo-900 border-indigo-300';
    Icon = CheckCircle2;
    label = 'Candidate Joined';
  } else if (status === 'OFFERED') {
    bg = 'bg-sky-50 text-sky-900 border-sky-300';
    Icon = Clock;
    label = 'Offer Active';
  } else if (status === 'REVOKED') {
    bg = 'bg-slate-100 text-slate-700 border-slate-300';
    Icon = XCircle;
    label = 'Access Revoked';
  } else if (status === 'ACTIVE' && type === 'blacklist') {
    bg = 'bg-red-100 text-red-900 border-red-400 font-bold';
    Icon = ShieldAlert;
    label = 'BLACKLISTED ENTITY';
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${bg}`}
      role="status"
    >
      <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </span>
  );
};
