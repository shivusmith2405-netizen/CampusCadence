import React, { useState } from 'react';
import { 
  CheckCircle2, 
  ChevronDown, 
  ChevronUp, 
  Mail, 
  Phone, 
  User, 
  GraduationCap, 
  Building2,
  Calendar,
  CreditCard,
  Edit3,
  Award
} from 'lucide-react';

export default function StudentProfileCard({ 
  student, 
  appliedCount, 
  shortlistedCount, 
  onOpenProfileModal 
}) {
  const [isExpanded, setIsExpanded] = useState(false);

  // Quick live percentage calculation
  const displayName = student?.name?.trim() || '';
  const initials = displayName 
    ? displayName.split(' ').filter(Boolean).map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'ST';

  const checklist = [
    Boolean(student?.name?.trim()),
    Boolean(student?.usn?.trim()),
    Boolean(student?.dob?.trim()),
    Boolean(student?.phone?.trim()),
    Boolean(student?.cgpa !== undefined && student?.cgpa !== ''),
    Boolean(student?.tenthPercentage),
    Boolean(student?.twelfthPercentage),
    Boolean(student?.aadharNumber?.trim()),
    Boolean(student?.passportNumber?.trim()),
  ];
  const filledCount = checklist.filter(Boolean).length;
  const completionPercentage = Math.round((filledCount / checklist.length) * 100);

  // Mini circular progress math
  const radius = 14;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (completionPercentage / 100) * circumference;

  return (
    <div className="bg-surface rounded-2xl border border-border-subtle shadow-subtle overflow-hidden transition-all duration-200">
      
      {/* Primary Summary Row */}
      <div className="p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Left: Avatar & Candidate Identity */}
        <div 
          onClick={onOpenProfileModal}
          className="flex items-center gap-3.5 cursor-pointer group"
          title="Click to view & edit your student placement details"
        >
          <div className="w-12 h-12 rounded-xl bg-sage-600 group-hover:bg-sage-700 text-white flex items-center justify-center font-bold text-lg tracking-wider flex-shrink-0 shadow-subtle transition-colors">
            {initials}
          </div>

          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-bold text-charcoal group-hover:text-sage-800 transition-colors">
                {displayName || (
                  <span className="text-clay-600 underline underline-offset-2 font-semibold text-base">
                    Click to Enter Your Name
                  </span>
                )}
              </h2>
              <span className="text-[11px] font-mono text-charcoal-700 bg-sand-200 px-2 py-0.5 rounded font-medium">
                {student?.usn || 'USN'}
              </span>
              {!displayName && (
                <span className="text-[10px] bg-clay-100 text-clay-700 font-bold px-2 py-0.5 rounded-full border border-clay-200 animate-pulse">
                  Name Setup Required
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-x-2 text-xs text-charcoal-500 mt-0.5">
              <span>{student?.branchFullName || student?.branch || 'Engineering'}</span>
              <span>•</span>
              <span>{student?.semester || '7th Semester'}</span>
            </div>
          </div>
        </div>

        {/* Right: Academic Metrics, Profile Completion Ring & Details Trigger */}
        <div className="flex items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-border-subtle">
          
          {/* CGPA Box */}
          <div className="bg-sand-100 px-3 py-1.5 rounded-xl border border-border-subtle text-center">
            <span className="text-[10px] uppercase font-bold text-charcoal-500 block leading-tight">CGPA</span>
            <div className="flex items-baseline justify-center gap-0.5">
              <span className="text-base font-extrabold text-sage-800">
                {student?.cgpa !== '' && student?.cgpa !== undefined ? student.cgpa : '--'}
              </span>
              <span className="text-[10px] text-charcoal-400">/ 10</span>
            </div>
          </div>

          {/* Standing Backlogs Box */}
          <div className="bg-sand-100 px-3 py-1.5 rounded-xl border border-border-subtle text-center">
            <span className="text-[10px] uppercase font-bold text-charcoal-500 block leading-tight">Backlogs</span>
            <span className="text-xs font-bold text-sage-800 block mt-0.5">
              {student?.activeBacklogs || 0} Active
            </span>
          </div>

          {/* Mini 100% Circle Widget (Clickable!) */}
          <button
            onClick={onOpenProfileModal}
            className="flex items-center gap-2 bg-sand-50 hover:bg-sand-100 px-2.5 py-1.5 rounded-xl border border-border-subtle transition-colors text-left"
            title="Click to fill your student placement details (Name, USN, DOB, Phone, CGPA, 10th/12th, Aadhar, Passport)"
          >
            <div className="relative w-8 h-8 flex items-center justify-center flex-shrink-0">
              <svg className="w-8 h-8 transform -rotate-90" viewBox="0 0 36 36">
                <circle
                  cx="18"
                  cy="18"
                  r={radius}
                  className="text-sand-200"
                  strokeWidth="3.5"
                  stroke="currentColor"
                  fill="transparent"
                />
                <circle
                  cx="18"
                  cy="18"
                  r={radius}
                  className={completionPercentage === 100 ? "text-sage-600" : "text-clay-600"}
                  strokeWidth="3.5"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  stroke="currentColor"
                  fill="transparent"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-[9px] font-extrabold text-charcoal">
                {completionPercentage}%
              </span>
            </div>
            <div className="hidden sm:block">
              <span className="block text-[10px] uppercase font-bold text-charcoal-500 leading-tight">Profile</span>
              <span className="block text-[11px] font-semibold text-sage-800 leading-tight">
                {completionPercentage === 100 ? 'Complete' : 'Incomplete'}
              </span>
            </div>
          </button>

          {/* Edit / Details Button (Opens Full Profile Form with 100% Circle!) */}
          <button
            onClick={onOpenProfileModal}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-charcoal-700 bg-sand-100 hover:bg-sand-200 border border-border-subtle transition-colors shadow-subtle"
            title="Open and fill student placement profile"
          >
            <Edit3 className="w-3.5 h-3.5 text-sage-600" />
            <span>Details</span>
            <ChevronDown className="w-3.5 h-3.5 text-charcoal-400" />
          </button>

        </div>

      </div>

    </div>
  );
}
