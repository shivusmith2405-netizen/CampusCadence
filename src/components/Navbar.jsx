import React, { useState } from 'react';
import { 
  GraduationCap, 
  ShieldCheck, 
  UserCheck, 
  Bell, 
  ChevronDown,
  LogOut,
  RefreshCw
} from 'lucide-react';

export default function Navbar({ 
  currentRole, 
  onSwitchRole, 
  student, 
  adminUser, 
  onLogout, 
  notifications, 
  onOpenNotifications, 
  unreadCount 
}) {
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-surface/95 backdrop-blur-md border-b border-border-subtle transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & College Cell Identity */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-sage-600 text-white flex items-center justify-center shadow-subtle flex-shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base sm:text-lg tracking-tight text-charcoal">
                  RajaRajeswari College of Engineering (RRCE)
                </span>
              </div>
              <p className="text-[11px] text-charcoal-500 hidden sm:block">
                Department of Training & Placement • Bengaluru
              </p>
            </div>
          </div>

          {/* Center Identity Pill */}
          <div className="hidden md:flex items-center">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sand-100 border border-border-subtle text-xs text-charcoal">
              <span className="w-2 h-2 rounded-full bg-sage-600" />
              {currentRole === 'student' ? (
                <span>
                  <strong>{student?.name || 'Complete Profile'}</strong>
                  {student?.usn && <span className="font-mono text-charcoal-500"> ({student.usn})</span>}
                  {student?.branch && <span> • {student.branch}</span>}
                </span>
              ) : (
                <span>
                  <strong>{adminUser?.name || 'Admin Officer'}</strong> • {adminUser?.department || 'Admin Portal'}
                </span>
              )}
            </div>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Quick Portal Switcher */}
            <button
              onClick={onSwitchRole}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-charcoal-700 bg-sand-100 hover:bg-sand-200 border border-border-subtle transition-colors"
              title={currentRole === 'student' ? 'Switch to Admin Portal view' : 'Switch to Student Portal view'}
            >
              <RefreshCw className="w-3.5 h-3.5 text-sage-600" />
              <span className="hidden sm:inline">
                {currentRole === 'student' ? 'Switch to Admin' : 'Switch to Student'}
              </span>
            </button>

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
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-clay-700 bg-clay-50 hover:bg-clay-100 border border-clay-200 transition-colors"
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
