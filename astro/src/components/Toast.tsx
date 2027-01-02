import { CheckCircle2, Info, AlertTriangle } from 'lucide-react';

export interface ToastItem {
  id: number;
  message: string;
  tone?: 'good' | 'info' | 'warn';
}

export function ToastContainer({ toasts }: { toasts: ToastItem[] }) {
  if (toasts.length === 0) return null;
  return (
    <div className="toast-container fixed bottom-24 sm:bottom-4 right-4 left-4 sm:left-auto z-50 flex flex-col gap-2 max-w-sm ml-auto pointer-events-none">
      {toasts.map((t) => {
        const Icon = t.tone === 'good' ? CheckCircle2 : t.tone === 'warn' ? AlertTriangle : Info;
        return (
          <div
            key={t.id}
            className="surface-card px-4 py-3 flex items-center gap-2.5 text-sm font-medium border-l-4 border-l-[var(--accent)] pointer-events-auto"
          >
            <Icon className="w-4 h-4 shrink-0 text-[var(--accent)]" />
            <span>{t.message}</span>
          </div>
        );
      })}
    </div>
  );
}
