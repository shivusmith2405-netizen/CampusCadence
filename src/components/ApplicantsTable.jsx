import React, { useState } from 'react';
import { 
  Search, 
  ChevronDown, 
  FileText, 
  CheckCircle2, 
  Clock, 
  Ban, 
  FileSpreadsheet, 
  Layers 
} from 'lucide-react';

export default function ApplicantsTable({ 
  drives, 
  applications, 
  selectedDriveId, 
  setSelectedDriveId,
  onOpenExportModal,
  onOpenProgressionTracker,
  onPreviewResumeModal 
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [branchFilter, setBranchFilter] = useState('ALL');
  const [minCgpaFilter, setMinCgpaFilter] = useState(0);
  const [statusFilter, setStatusFilter] = useState('ALL');

  const selectedDrive = drives.find(d => d.id === selectedDriveId) || drives[0];

  if (drives.length === 0) {
    return (
      <div className="bg-surface rounded-2xl border border-border-subtle p-12 text-center shadow-subtle">
        <FileSpreadsheet className="w-12 h-12 text-charcoal-300 mx-auto mb-3" />
        <h3 className="text-base font-bold text-charcoal">No Campus Recruitment Drives Yet</h3>
        <p className="text-xs text-charcoal-500 mt-1 max-w-md mx-auto">
          Post your first company recruitment drive using the "+ Post New Drive" button above. Once posted, student applicants and opt-outs will appear here.
        </p>
      </div>
    );
  }

  const driveApplications = applications.filter(app => {
    if (app.driveId !== selectedDriveId) return false;

    const matchesSearch = 
      app.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.usn.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.email?.toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;

    if (branchFilter !== 'ALL' && app.branch !== branchFilter) return false;
    if (minCgpaFilter > 0 && app.cgpa < minCgpaFilter) return false;
    if (statusFilter === 'APPLIED' && app.type !== 'applied') return false;
    if (statusFilter === 'SHORTLISTED' && !app.status.includes('Shortlisted')) return false;
    if (statusFilter === 'OPT_OUT' && app.type !== 'opt_out') return false;

    return true;
  });

  return (
    <div className="bg-surface rounded-2xl border border-border-subtle shadow-subtle overflow-hidden">
      
      {/* Top Table Control Bar */}
      <div className="p-4 sm:p-5 border-b border-border-subtle bg-sand-50/60 space-y-3.5">
        
        {/* Drive Selector & Actions */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div>
              <span className="text-[10px] uppercase font-bold text-charcoal-400 block mb-0.5">
                Select Company Drive:
              </span>
              <div className="relative">
                <select
                  value={selectedDriveId}
                  onChange={(e) => setSelectedDriveId(e.target.value)}
                  className="w-full sm:w-72 pl-3 pr-9 py-1.5 rounded-xl border border-border-subtle bg-white font-bold text-xs sm:text-sm text-charcoal focus:outline-none focus:ring-2 focus:ring-sage-500 shadow-sm appearance-none cursor-pointer"
                >
                  {drives.map(drive => (
                    <option key={drive.id} value={drive.id}>
                      {drive.companyName} — {drive.role} ({drive.package})
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-charcoal-400 absolute right-2.5 top-2.5 pointer-events-none" />
              </div>
            </div>

            {selectedDrive && (
              <div className="hidden lg:flex items-center gap-2 text-xs text-charcoal-600 bg-sand-100 px-3 py-1.5 rounded-xl border border-border-subtle self-end">
                <span>Cutoff: <strong>{selectedDrive.minCgpa} CGPA</strong></span>
                <span>•</span>
                <span>Eligible: <strong>{selectedDrive.allowedBranches.join(', ')}</strong></span>
                <span>•</span>
                <span>Test Date: <strong>{selectedDrive.driveDate}</strong></span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenProgressionTracker}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-charcoal-700 bg-white hover:bg-sand-100 border border-border-subtle transition-colors shadow-subtle"
            >
              <Layers className="w-3.5 h-3.5 text-sage-600" />
              <span>Shortlist Candidates</span>
            </button>

            <button
              onClick={onOpenExportModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-white bg-sage-600 hover:bg-sage-700 transition-colors shadow-subtle"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              <span>Export to Excel (CSV)</span>
            </button>
          </div>
        </div>

        {/* Search & Filter Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pt-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 text-charcoal-400 absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by student name, USN..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-border-subtle bg-white text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-sage-500 placeholder-charcoal-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="flex items-center gap-1 bg-white px-2.5 py-1 rounded-xl border border-border-subtle">
              <span className="text-[11px] text-charcoal-500 font-medium">Branch:</span>
              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="bg-transparent font-semibold text-charcoal focus:outline-none cursor-pointer"
              >
                <option value="ALL">All Branches</option>
                <option value="ISE">ISE</option>
                <option value="CSE">CSE</option>
                <option value="ECE">ECE</option>
                <option value="AI&DS">AI&DS</option>
              </select>
            </div>

            <div className="flex items-center gap-1 bg-white px-2.5 py-1 rounded-xl border border-border-subtle">
              <span className="text-[11px] text-charcoal-500 font-medium">Cutoff:</span>
              <select
                value={minCgpaFilter}
                onChange={(e) => setMinCgpaFilter(Number(e.target.value))}
                className="bg-transparent font-semibold text-charcoal focus:outline-none cursor-pointer"
              >
                <option value={0}>Any CGPA</option>
                <option value={7.5}>&ge; 7.5 CGPA</option>
                <option value={8.0}>&ge; 8.0 CGPA</option>
                <option value={8.5}>&ge; 8.5 CGPA</option>
              </select>
            </div>

            <div className="flex items-center gap-1 bg-white px-2.5 py-1 rounded-xl border border-border-subtle">
              <span className="text-[11px] text-charcoal-500 font-medium">Response:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-transparent font-semibold text-charcoal focus:outline-none cursor-pointer"
              >
                <option value="ALL">All Candidates</option>
                <option value="APPLIED">Applied Only</option>
                <option value="SHORTLISTED">Shortlisted Only</option>
                <option value="OPT_OUT">Opted-Out</option>
              </select>
            </div>
          </div>
        </div>

      </div>

      {/* Table Rows */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-border-subtle bg-sand-100/60 text-charcoal-500 uppercase tracking-wider font-semibold text-[11px]">
              <th className="py-3 px-4">Student Name</th>
              <th className="py-3 px-4">USN & Branch</th>
              <th className="py-3 px-4">CGPA</th>
              <th className="py-3 px-4">Arrears</th>
              <th className="py-3 px-4">Submitted Resume</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Round Stage</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-subtle bg-white">
            {driveApplications.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-charcoal-500">
                  No applicant records found for the selected filters.
                </td>
              </tr>
            ) : (
              driveApplications.map((app) => {
                const isShortlisted = app.status.includes('Shortlisted');
                const isOptedOut = app.type === 'opt_out';

                return (
                  <tr key={app.id} className="hover:bg-sand-50/60 transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-semibold text-charcoal">
                        {app.studentName}
                      </div>
                      <span className="text-[11px] text-charcoal-400 font-mono">
                        {app.email}
                      </span>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-mono text-charcoal-800 font-medium">{app.usn}</div>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-sand-100 text-charcoal-600 font-medium">
                        {app.branch}
                      </span>
                    </td>

                    <td className="py-3 px-4 font-bold text-xs text-charcoal">
                      {app.cgpa}
                    </td>

                    <td className="py-3 px-4">
                      {app.backlogs === 0 ? (
                        <span className="text-sage-800 font-medium text-[11px]">0 Clear</span>
                      ) : (
                        <span className="text-clay-600 font-bold text-[11px]">{app.backlogs} Active</span>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      {app.attachedResumeName ? (
                        <div className="flex items-center gap-1 text-charcoal-700 max-w-[160px] truncate">
                          <FileText className="w-3.5 h-3.5 text-sage-600 flex-shrink-0" />
                          <span className="truncate text-xs">{app.attachedResumeName}</span>
                        </div>
                      ) : (
                        <span className="text-charcoal-400 italic text-[11px]">—</span>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      {isOptedOut ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-clay-50 text-clay-700 border border-clay-200">
                          <Ban className="w-3 h-3 text-clay-600" />
                          Opted Out ({app.optOutReason})
                        </span>
                      ) : isShortlisted ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-sage-50 text-sage-800 border border-sage-300">
                          <CheckCircle2 className="w-3 h-3 text-sage-600" />
                          {app.status}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-sand-100 text-charcoal-700">
                          <Clock className="w-3 h-3 text-charcoal-500" />
                          {app.status || 'Applied'}
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right font-medium text-charcoal-500 text-[11px]">
                      {app.roundStage || 'Stage 1'}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Table Footer */}
      <div className="px-5 py-3 border-t border-border-subtle bg-sand-50/50 flex flex-col sm:flex-row items-center justify-between text-[11px] text-charcoal-500 gap-2">
        <span>
          Showing <strong>{driveApplications.length}</strong> candidates for <strong>{selectedDrive?.companyName}</strong>
        </span>
        <div className="flex items-center gap-3">
          <span>Applied: {driveApplications.filter(a => a.type === 'applied').length}</span>
          <span>•</span>
          <span>Opted Out: {driveApplications.filter(a => a.type === 'opt_out').length}</span>
        </div>
      </div>

    </div>
  );
}
