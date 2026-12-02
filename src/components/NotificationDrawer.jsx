import React from 'react';
import { X, Bell, Calendar, Clock, Megaphone } from 'lucide-react';

export default function NotificationDrawer({ 
  isOpen, 
  onClose, 
  notifications = [], 
  onMarkAllAsRead 
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-charcoal-900/40 backdrop-blur-sm flex justify-end animate-in fade-in duration-150">
      <div 
        className="w-full max-w-md bg-surface h-full shadow-modal border-l border-border-subtle flex flex-col animate-in slide-in-from-right duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-sand-100 border-b border-border-subtle flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sand-200 text-charcoal-700 flex items-center justify-center">
              <Megaphone className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-charcoal">Placement Notice Board</h3>
              <p className="text-[11px] text-charcoal-500">Official drive announcements & notices</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={onMarkAllAsRead}
              className="text-[11px] font-semibold text-sage-800 hover:underline"
            >
              Mark Read
            </button>
            <button 
              onClick={onClose}
              className="p-1 rounded-lg text-charcoal-400 hover:text-charcoal hover:bg-sand-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Notices List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {notifications.length === 0 ? (
            <div className="py-12 text-center text-charcoal-400 text-xs">
              No new placement announcements
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`p-3.5 rounded-xl border text-xs transition-colors ${
                  n.unread
                    ? 'border-sage-300 bg-sage-50/60'
                    : 'border-border-subtle bg-sand-50/40'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <span className="font-bold text-charcoal">{n.title}</span>
                  <span className="text-[10px] text-charcoal-400 font-mono flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {n.time}
                  </span>
                </div>
                <p className="text-charcoal-600 leading-relaxed text-[11px]">{n.message}</p>
                {n.badge && (
                  <span className="inline-block mt-2 px-2 py-0.5 rounded text-[10px] font-semibold bg-sand-200 text-charcoal-700">
                    {n.badge}
                  </span>
                )}
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="p-3.5 border-t border-border-subtle bg-sand-50 text-center text-[11px] text-charcoal-500">
          Department of Training & Placement • Office Hours: 9:00 AM – 5:00 PM
        </div>
      </div>
    </div>
  );
}
