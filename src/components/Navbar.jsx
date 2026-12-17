import React, { useState } from 'react';
import { 
  ShieldCheck, 
  UserCheck, 
  Bell, 
  ChevronDown,
  LogOut
} from 'lucide-react';

export default function Navbar({ 
  currentRole, 
  student, 
  adminUser, 
  onLogout, 
  notifications, 
  onOpenNotifications, 
  unreadCount 
}) {
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-light-surface-container-lowest border-b border-light-outline-variant transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & College Cell Identity */}
          <div className="flex items-center gap-3">
            <img
              src="/rrce-logo.png"
              alt="RajaRajeswari College of Engineering Logo"
              className="h-9 w-auto object-contain flex-shrink-0"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-headline text-headline-md tracking-tight text-light-on-surface">
                  RajaRajeswari College of Engineering
                </span>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant hidden sm:block">
                Department of Training & Placement • Bengaluru
              </p>
            </div>
          </div>

          {/* Center Identity Pill (Admin only) */}
          {currentRole === 'coordinator' && (
            <div className="hidden md:flex items-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sand-100 border border-border-subtle text-xs text-charcoal">
                <span className="w-2 h-2 rounded-full bg-sage-600" />
                <span>
                  <strong>{adminUser?.name || 'Admin Officer'}</strong> • {adminUser?.department || 'Admin Portal'}
                </span>
              </div>
            </div>
          )}

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Notification Bell */}
            <button
              onClick={onOpenNotifications}
              className="relative p-2 rounded-xl text-charcoal-600 hover:text-charcoal hover:bg-sand-100 transition-colors"
              title="Recent Placement Notices"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-clay-600" />
              )}
            </button>

            {/* Sign Out Button */}
            <button
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded-full font-label text-label-sm text-light-error bg-light-error-container/60 hover:bg-light-error-container border border-light-error/20 transition-colors"
              title="Log out of placement portal"
            >
              <LogOut className="w-3.5 h-3.5 text-clay-600" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>

          </div>
        </div>
      </div>
    </header>
  );
}
