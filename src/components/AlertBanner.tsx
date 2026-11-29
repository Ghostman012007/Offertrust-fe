import React from 'react';
import { AlertTriangle, ShieldX } from 'lucide-react';

interface AlertBannerProps {
  title: string;
  description: string;
  type?: 'warning' | 'danger';
}

export const AlertBanner: React.FC<AlertBannerProps> = ({
  title,
  description,
  type = 'danger',
}) => {
  const isDanger = type === 'danger';
  const bg = isDanger ? 'bg-red-50 border-red-300 text-red-950' : 'bg-amber-50 border-amber-300 text-amber-950';
  const Icon = isDanger ? ShieldX : AlertTriangle;
  const iconColor = isDanger ? 'text-red-600' : 'text-amber-600';

  return (
    <div
      role="alert"
      aria-live="polite"
      className={`flex items-start gap-3 p-4 rounded-xl border ${bg} shadow-sm my-4`}
    >
      <Icon className={`w-6 h-6 shrink-0 mt-0.5 ${iconColor}`} aria-hidden="true" />
      <div>
        <h4 className="font-bold text-sm leading-snug">{title}</h4>
        <p className="text-xs mt-1 leading-relaxed opacity-90">{description}</p>
      </div>
    </div>
  );
};
