import React, { useState } from 'react';
import { 
  Building2, 
  Clock, 
  MapPin, 
  CheckCircle2, 
  XCircle, 
  Send, 
  Ban, 
  ChevronDown, 
  ChevronUp, 
  FileText, 
  Search,
  Calendar,
  AlertCircle
} from 'lucide-react';

export default function DrivesFeed({ 
  drives, 
  student, 
  applications, 
  onOpenApply, 
  onOpenOptOut, 
  onResetResponse 
}) {
  const [filterMode, setFilterMode] = useState('all'); // 'all', 'eligible', 'applied', 'opt_out'
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedDriveId, setExpandedDriveId] = useState(null);

  const getEligibility = (drive) => {
    const studentCgpa = student?.cgpa !== undefined && student?.cgpa !== '' ? Number(student.cgpa) : 0;
    const studentBacklogs = student?.activeBacklogs || 0;
    const studentBranch = student?.branch || '';

    const cgpaOk = !drive?.minCgpa || studentCgpa >= drive.minCgpa;
    const backlogsOk = studentBacklogs <= (drive?.maxBacklogs ?? 0);
    const branchOk = !drive?.allowedBranches?.length || drive.allowedBranches.includes(studentBranch);

    if (cgpaOk && backlogsOk && branchOk) {
      return { eligible: true, reason: 'Eligible for this drive' };
    }

    const reasons = [];
    if (!cgpaOk) reasons.push(`Requires Min CGPA ${drive.minCgpa} (Your CGPA: ${student?.cgpa || 'Not set'})`);
    if (!backlogsOk) reasons.push(`Allows Max ${drive.maxBacklogs} active arrears`);
    if (!branchOk) reasons.push(`Branch not eligible (${drive.allowedBranches?.join(', ')})`);

    return { eligible: false, reason: reasons.join(' • ') };
  };

  const getStudentApplication = (driveId) => {
    if (!student) return null;
    return applications.find(
      app => app.driveId === driveId && (
        (student.id && app.studentId === student.id) || 
        (student.usn && app.usn === student.usn)
      )
    );
  };

  const filteredDrives = drives.filter(drive => {
    const eligibility = getEligibility(drive);
    const app = getStudentApplication(drive.id);

    const matchesSearch = 
      drive.companyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      drive.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
      drive.location.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (filterMode === 'eligible') return !app && eligibility.eligible;
    if (filterMode === 'applied') return app && app.type === 'applied';
    if (filterMode === 'opt_out') return app && app.type === 'opt_out';
    return !app;
  });

  return (
    <div className="space-y-4">
      
      {/* Top Filter & Search Bar */}
      <div className="bg-light-surface-container-lowest rounded-md border border-light-outline-variant p-gutter-md shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        
        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-light-surface-container-low rounded-full border border-light-outline-variant">
          {[
            { id: 'all', label: 'All Companies', count: drives.filter(d => !getStudentApplication(d.id)).length },
            { id: 'eligible', label: 'Eligible for Me', count: drives.filter(d => !getStudentApplication(d.id) && getEligibility(d).eligible).length },
            { id: 'applied', label: 'Applied', count: applications.filter(a => ((student?.id && a.studentId === student.id) || (student?.usn && a.usn === student.usn)) && a.type === 'applied').length },
            { id: 'opt_out', label: 'Opted Out', count: applications.filter(a => ((student?.id && a.studentId === student.id) || (student?.usn && a.usn === student.usn)) && a.type === 'opt_out').length },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilterMode(tab.id)}
              className={`px-gutter-md py-1 rounded-full font-label text-label-sm transition-all flex items-center gap-1.5 ${
                filterMode === tab.id
                  ? 'bg-light-primary text-light-on-primary shadow-subtle'
                  : 'text-light-on-surface-variant hover:text-light-on-surface'
              }`}
            >
              <span>{tab.label}</span>
              <span className={`font-mono text-[10px] px-1.5 rounded-full ${
                filterMode === tab.id ? 'bg-light-on-primary/20 text-light-on-primary font-bold' : 'bg-light-surface-container text-light-on-surface-variant'
              }`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-light-on-surface-variant absolute left-3 top-2.5 pointer-events-none" />
          <input
            type="text"
            placeholder="Search company, job role..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-low focus:bg-light-surface-container-lowest text-xs text-light-on-surface placeholder-light-on-surface-variant"
          />
        </div>

      </div>

      {/* Drives Cards Feed */}
      <div className="space-y-3.5">
        {filteredDrives.length === 0 ? (
          <div className="bg-surface rounded-2xl border border-border-subtle p-10 text-center shadow-subtle">
            <Building2 className="w-10 h-10 text-charcoal-300 mx-auto mb-2" />
            <h4 className="font-bold text-sm text-charcoal">No company drives found</h4>
            <p className="text-xs text-charcoal-500 mt-1 max-w-sm mx-auto">
              {searchQuery ? `No listings match "${searchQuery}".` : 'No drives match the active filter.'}
            </p>
          </div>
        ) : (
          filteredDrives.map((drive) => {
            const eligibility = getEligibility(drive);
            const app = getStudentApplication(drive.id);
            const isExpanded = expandedDriveId === drive.id;

            return (
              <div
                key={drive.id}
                className={`bg-surface rounded-2xl border transition-all duration-200 shadow-subtle hover:shadow-card overflow-hidden ${
                  app?.type === 'applied'
                    ? 'border-sage-400'
                    : app?.type === 'opt_out'
                    ? 'border-clay-300'
                    : 'border-border-subtle'
                }`}
              >
                {/* Main Drive Row */}
                <div className="p-4 sm:p-5">
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    
                    {/* Left: Company Logo Initials & Role Details */}
                    <div className="flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-full bg-light-surface-container-low border border-light-outline-variant flex items-center justify-center font-headline text-title-md text-light-on-surface flex-shrink-0">
                        {drive.companyLogo || drive.companyLogoInitials}
                      </div>

                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-title text-title-md text-light-on-surface">
                            {drive.companyName}
                          </h3>

                          {eligibility.eligible ? (
                            <span className="inline-flex items-center gap-1 px-gutter-sm py-0.5 rounded-full font-label text-label-sm bg-light-secondary-container text-plum-deep border border-blush-clay">
                              <CheckCircle2 className="w-3 h-3 text-plum-deep" />
                              Eligible
                            </span>
                          ) : (
                            <span 
                              className="inline-flex items-center gap-1 px-gutter-sm py-0.5 rounded-full font-label text-label-sm bg-light-error-container text-light-on-error-container"
                              title={eligibility.reason}
                            >
                              <XCircle className="w-3 h-3 text-light-on-error-container" />
                              Not Eligible
                            </span>
                          )}

                          <span className="hidden sm:inline-block text-[11px] text-charcoal-400">
                            • {drive.roleCategory}
                          </span>
                        </div>

                        <p className="text-xs font-semibold text-charcoal-700">
                          {drive.role}
                        </p>

                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-0.5 text-xs text-charcoal-500">
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-charcoal-400" />
                            {drive.location}
                          </span>
                          <span className="text-clay-700 font-medium bg-clay-50/70 px-1.5 py-0.2 rounded border border-clay-200 text-[11px] flex items-center gap-1">
                            <Clock className="w-3 h-3 text-clay-600" />
                            Register by {drive.deadline}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Middle: CTC & Branch Snapshot */}
                    <div className="flex lg:flex-col items-center lg:items-end justify-between border-t lg:border-t-0 pt-2 lg:pt-0 border-border-subtle">
                      <div className="lg:text-right">
                        <span className="text-[10px] uppercase font-bold text-charcoal-400 block">
                          Compensation
                        </span>
                        <div className="text-lg font-extrabold text-charcoal tracking-tight">
                          {drive.package}
                        </div>
                        {drive.packageBreakup && (
                          <span className="text-[10px] text-charcoal-500 block">
                            {drive.packageBreakup}
                          </span>
                        )}
                      </div>
                      <div className="lg:text-right text-[11px] text-charcoal-500 mt-0.5">
                        <span>Cutoff: <strong>{drive.minCgpa} CGPA</strong></span>
                        <span className="mx-1">•</span>
                        <span>{drive.allowedBranches.join(', ')}</span>
                      </div>
                    </div>

                    {/* Right: ACTION PANEL */}
                    <div className="lg:w-60 flex flex-col justify-center border-t lg:border-t-0 pt-3 lg:pt-0 border-border-subtle">
                      
                      {/* Case 1: Unresponded */}
                      {!app && (
                        eligibility.eligible ? (
                          <div className="flex gap-2">
                            <button
                              onClick={() => onOpenApply(drive)}
                              className="flex-1 inline-flex items-center justify-center gap-1.5 px-gutter-md py-2 rounded-full font-label text-label-sm text-light-on-primary bg-light-primary hover:opacity-90 transition-opacity shadow-subtle"
                            >
                              <Send className="w-3 h-3" />
                              <span>Apply Now</span>
                            </button>

                            <button
                              onClick={() => onOpenOptOut(drive)}
                              className="inline-flex items-center justify-center gap-1.5 px-gutter-md py-2 rounded-full font-label text-label-sm font-semibold bg-light-error-container text-light-on-error-container border border-light-error/40 hover:bg-light-error hover:text-light-on-error shadow-subtle transition-colors"
                              title="Opt out with reason"
                            >
                              <Ban className="w-3.5 h-3.5" />
                              <span>Opt-Out</span>
                            </button>
                          </div>
                        ) : (
                          <div className="bg-sand-100/80 rounded-xl p-2.5 border border-border-subtle text-center text-xs">
                            <span className="font-semibold text-charcoal-600 block text-[11px]">
                              Criteria Mismatch
                            </span>
                            <span className="text-[10px] text-charcoal-500 block">
                              {eligibility.reason}
                            </span>
                          </div>
                        )
                      )}

                      {/* Case 2: Applied */}
                      {app && app.type === 'applied' && (
                        <div className="bg-sage-50 border border-sage-200 rounded-xl p-2.5 space-y-1.5 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1 font-bold text-sage-800 text-xs">
                              <CheckCircle2 className="w-3.5 h-3.5 text-sage-600 fill-sage-100" />
                              Application Submitted
                            </span>
                            <span className="text-[10px] font-mono text-sage-800 bg-sage-100 px-1.5 py-0.2 rounded font-semibold">
                              {app.status}
                            </span>
                          </div>

                          <div className="text-[11px] text-charcoal-600 flex items-center gap-1 truncate bg-white/90 p-1 rounded border border-sage-100">
                            <FileText className="w-3 h-3 text-sage-600 flex-shrink-0" />
                            <span className="truncate">{app.attachedResumeName}</span>
                          </div>
                        </div>
                      )}

                      {/* Case 3: Opted Out */}
                      {app && app.type === 'opt_out' && (
                        <div className="bg-clay-50/70 border border-clay-200 rounded-xl p-2.5 text-xs flex items-center justify-between">
                          <div>
                            <span className="font-bold text-clay-700 text-xs block">
                              Opted Out
                            </span>
                            <span className="text-[10px] text-charcoal-500 block truncate">
                              {app.optOutReason}
                            </span>
                          </div>
                          <button
                            onClick={() => onResetResponse(drive.id)}
                            className="text-[11px] font-semibold text-clay-700 hover:underline px-2 py-1 bg-white rounded border border-clay-200"
                          >
                            Withdraw
                          </button>
                        </div>
                      )}

                    </div>

                  </div>

                  {/* Toggle Details */}
                  <div className="mt-3 pt-2.5 border-t border-border-subtle flex items-center justify-between">
                    <button
                      onClick={() => setExpandedDriveId(isExpanded ? null : drive.id)}
                      className="text-xs text-charcoal-600 hover:text-charcoal font-semibold flex items-center gap-1 transition-colors"
                    >
                      <span>{isExpanded ? 'Hide Details' : 'View Job Prerequisites & Rounds'}</span>
                      {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </button>

                    <span className="text-[11px] text-charcoal-500 font-medium">
                      Drive Date: {drive.driveDate}
                    </span>
                  </div>

                  {/* Expanded Section */}
                  {isExpanded && (
                    <div className="mt-3 pt-3 border-t border-border-subtle grid grid-cols-1 md:grid-cols-2 gap-4 text-xs animate-in fade-in duration-150">
                      <div className="space-y-2">
                        <h4 className="font-bold text-charcoal uppercase tracking-wider text-[11px]">
                          Job Description & Role Summary
                        </h4>
                        <p className="text-charcoal-600 leading-relaxed bg-sand-50 p-3 rounded-xl border border-border-subtle">
                          {drive.description}
                        </p>
                        
                        <h4 className="font-bold text-charcoal uppercase tracking-wider text-[11px] pt-1">
                          Eligibility Criteria & Skills
                        </h4>
                        <ul className="space-y-1 list-disc list-inside text-charcoal-600 pl-1">
                          {drive.requirements?.map((req, idx) => (
                            <li key={idx} className="leading-relaxed">{req}</li>
                          ))}
                        </ul>

                        {drive.venue && (
                          <div className="text-[11px] text-charcoal-600 pt-1">
                            <strong>Test / PPT Venue:</strong> {drive.venue}
                          </div>
                        )}
                      </div>

                      <div className="space-y-2">
                        <h4 className="font-bold text-charcoal uppercase tracking-wider text-[11px]">
                          Hiring Process & Assessment Schedule
                        </h4>
                        <div className="space-y-1.5">
                          {drive.rounds?.map((round, idx) => (
                            <div 
                              key={round.id || idx}
                              className="p-2.5 rounded-lg border border-border-subtle bg-sand-50/70 flex items-center justify-between"
                            >
                              <div className="flex items-center gap-2">
                                <span className="w-5 h-5 rounded-full bg-sand-200 text-charcoal-700 font-bold text-[10px] flex items-center justify-center">
                                  {idx + 1}
                                </span>
                                <span className="font-semibold text-charcoal">{round.name}</span>
                              </div>
                              <span className="text-[11px] font-mono text-charcoal-500">{round.date}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
