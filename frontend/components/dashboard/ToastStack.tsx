'use client';

import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useDashboard } from './DashboardProvider';
import { cn } from './ui';

const tones = {
  success: {
    icon: CheckCircle2,
    ring: 'ring-emerald-100',
    iconWrap: 'bg-emerald-50 text-emerald-600',
  },
  error: {
    icon: AlertCircle,
    ring: 'ring-rose-100',
    iconWrap: 'bg-rose-50 text-rose-600',
  },
  info: {
    icon: Info,
    ring: 'ring-brand-100',
    iconWrap: 'bg-brand-50 text-brand-600',
  },
} as const;

export function ToastStack() {
  const { toasts, dismissToast } = useDashboard();

  if (!toasts.length) return null;

  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[min(92vw,360px)] flex-col gap-2">
      {toasts.map((toast) => {
        const tone = tones[toast.tone];
        const Icon = tone.icon;
        return (
          <div
            key={toast.id}
            role="status"
            className={cn(
              'vf-toast pointer-events-auto flex items-start gap-3 rounded-xl border border-dash-line bg-dash-surface p-3.5 shadow-[0_20px_45px_-20px_rgba(16,24,40,0.35)] ring-1',
              tone.ring,
            )}
          >
            <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', tone.iconWrap)}>
              <Icon size={16} />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <p className="text-[12.5px] font-semibold text-dash-ink">{toast.title}</p>
              {toast.description ? (
                <p className="mt-0.5 break-words text-[11.5px] leading-5 text-dash-muted">
                  {toast.description}
                </p>
              ) : null}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-dash-faint transition-colors hover:bg-dash-soft hover:text-dash-body"
            >
              <X size={13} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
