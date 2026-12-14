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

      </div>

    </div>
  );
}
