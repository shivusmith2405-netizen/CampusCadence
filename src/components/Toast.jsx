import React, { useEffect } from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        onClose();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast, onClose]);

  if (!toast) return null;

  const isTerracotta = toast.type === 'warning' || toast.type === 'opt_out';

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-sm w-full animate-in slide-in-from-bottom-5 duration-300">
      <div className={`p-4 rounded-2xl shadow-modal border backdrop-blur-md flex items-start gap-3 ${
        isTerracotta
          ? 'bg-clay-50/95 border-clay-200 text-charcoal'
          : 'bg-surface/95 border-sage-200 text-charcoal'
      }`}>
        {isTerracotta ? (
          <AlertTriangle className="w-5 h-5 text-clay-600 flex-shrink-0 mt-0.5" />
        ) : (
          <CheckCircle2 className="w-5 h-5 text-sage-600 flex-shrink-0 mt-0.5" />
        )}

        <div className="flex-1 text-xs">
          <p className="font-bold text-charcoal">{toast.title || 'Notification'}</p>
          <p className="text-charcoal-600 mt-0.5 leading-relaxed">{toast.message}</p>
        </div>

        <button 
          onClick={onClose}
          className="p-1 rounded-lg text-charcoal-400 hover:text-charcoal hover:bg-black/5"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
