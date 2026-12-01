import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export function ToastStack() {
  const { toasts, dismissToast } = useApp();

  return (
    <div
      className="fixed bottom-5 right-5 z-[180] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
      aria-live="polite"
      aria-atomic="true"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto flex items-start gap-3 rounded-xl border border-[#B99A56]/40 bg-[#0F261A] text-[#F7F4EB] px-4 py-3 shadow-xl"
        >
          {t.tone === 'success' && <CheckCircle2 className="w-5 h-5 text-[#82977B] shrink-0 mt-0.5" aria-hidden="true" />}
          {t.tone === 'error' && <AlertCircle className="w-5 h-5 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />}
          {t.tone === 'info' && <Info className="w-5 h-5 text-[#B99A56] shrink-0 mt-0.5" aria-hidden="true" />}
          <span className="text-sm leading-snug flex-1">{t.title}</span>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            aria-label="Dismiss notification"
            className="text-[#F7F4EB]/70 hover:text-white p-0.5"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      ))}
    </div>
  );
}
