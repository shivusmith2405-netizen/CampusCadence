import React, { useMemo, useState } from 'react';
import { 
  Search, 
  ChevronDown, 
  FileText, 
  CheckCircle2, 
  Clock, 
  Ban, 
  FileSpreadsheet, 
  Layers,
  Users,
  UserCheck,
  MessageCircle,
  Send,
  Settings,
  X
} from 'lucide-react';
import {
  getDriveDeadlineStatus,
  buildWhatsAppWebUrl,
  buildReminderMessage
} from '../utils/whatsappReminder';

export default function ApplicantsTable({ 
  drives, 
  applications, 
  students = [],
  selectedDriveId, 
  setSelectedDriveId,
  onOpenExportModal,
  onOpenProgressionTracker,
  onPreviewResumeModal,
  whatsappReminders = {},
  whatsappConfig = { webhookUrl: '', authToken: '' },
  onSaveWhatsAppConfig,
  onMarkWhatsAppSent,
  onTriggerAutoWhatsApp
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [branchFilter, setBranchFilter] = useState('ALL');
  const [minCgpaFilter, setMinCgpaFilter] = useState(0);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showAllEligible, setShowAllEligible] = useState(false);
  const [configModalOpen, setConfigModalOpen] = useState(false);
  const [webhookInput, setWebhookInput] = useState(whatsappConfig?.webhookUrl || '');
  const [tokenInput, setTokenInput] = useState(whatsappConfig?.authToken || '');

  const selectedDrive = drives.find(d => d.id === selectedDriveId) || drives[0];
  const deadlineInfo = useMemo(
    () => getDriveDeadlineStatus(selectedDrive?.deadline),
    [selectedDrive?.deadline]
  );

  // Build eligible student list for the selected drive (from all registered students)
  const eligibleRowsForDrive = useMemo(() => {
    if (!selectedDrive) return [];
    const minCgpa = Number(selectedDrive.minCgpa || 0);
    const maxBacklogs = Number(selectedDrive.maxBacklogs ?? 0);
    const allowedBranches = selectedDrive.allowedBranches || [];

    return students
      .filter((s) => s && s.usn)
      .filter((s) => {
        const cgpa = s.cgpa !== '' && s.cgpa !== undefined && s.cgpa !== null ? Number(s.cgpa) : 0;
        const backlogs = Number(s.activeBacklogs ?? 0);
        const branchOk = allowedBranches.length === 0 || allowedBranches.includes(s.branch);
        return !isNaN(cgpa) && cgpa >= minCgpa && backlogs <= maxBacklogs && branchOk;
      })
      .map((s) => {
        const existingApp = applications.find(
          (a) =>
            a.driveId === selectedDrive.id &&
            ((a.usn && a.usn.toUpperCase() === s.usn.toUpperCase()) ||
              (s.id && a.studentId === s.id))
        );

        if (existingApp) {
          return existingApp;
        }

        return {
          id: `eligible-${selectedDrive.id}-${s.usn}`,
          driveId: selectedDrive.id,
          studentId: s.id,
          studentName: s.name?.trim() || 'Name Not Set',
          usn: s.usn,
          branch: s.branch || 'N/A',
          cgpa: s.cgpa !== '' && s.cgpa !== undefined ? s.cgpa : '—',
          backlogs: Number(s.activeBacklogs ?? 0),
          email: s.email || '',
          phone: s.phone || '',
          type: 'eligible_pending',
          attachedResumeName: '',
          status: 'Eligible (Not Applied)',
          roundStage: 'Eligible Pool'
        };
      });
  }, [selectedDrive, students, applications]);

  if (drives.length === 0) {
    return (
      <div className="bg-surface rounded-2xl border border-border-subtle p-12 text-center shadow-subtle">
        <FileSpreadsheet className="w-12 h-12 text-charcoal-300 mx-auto mb-3" />
        <h3 className="text-base font-bold text-charcoal">No Campus Recruitment Drives Yet</h3>
        <p className="text-xs text-charcoal-500 mt-1 max-w-md mx-auto">
          Post your first company recruitment drive using the "+ Post Company Drive" button above. Once posted, student applicants and opt-outs will appear here.
        </p>
      </div>
    );
  }

  const baseRows = showAllEligible
    ? eligibleRowsForDrive
    : applications.filter(app => app.driveId === selectedDrive?.id);

  const driveApplications = baseRows.filter(app => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch = !q ||
      (app.studentName || '').toLowerCase().includes(q) ||
      (app.usn || '').toLowerCase().includes(q) ||
      (app.email || '').toLowerCase().includes(q);
    if (!matchesSearch) return false;

    if (branchFilter !== 'ALL' && app.branch !== branchFilter) return false;
    const numericCgpa = Number(app.cgpa);
    if (minCgpaFilter > 0 && (isNaN(numericCgpa) || numericCgpa < minCgpaFilter)) return false;
    if (statusFilter === 'APPLIED' && app.type !== 'applied') return false;
    if (statusFilter === 'SHORTLISTED' && !(app.status || '').includes('Shortlisted')) return false;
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
                <span>
                  Last Date: <strong>{selectedDrive.deadline || 'TBD'}</strong>
                  {deadlineInfo.valid && !deadlineInfo.isExpired && (
                    <span className="ml-1 text-[11px] text-sage-800 font-semibold">
                      ({deadlineInfo.daysLeft === 0 ? 'Today' : `${deadlineInfo.daysLeft}d left`})
                    </span>
                  )}
                </span>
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
          <div className="flex flex-wrap items-center gap-2 flex-1">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="w-3.5 h-3.5 text-charcoal-400 absolute left-3 top-2.5 pointer-events-none" />
              <input
                type="text"
                placeholder="Search by student name, USN..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-border-subtle bg-white text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-sage-500 placeholder-charcoal-400"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowAllEligible(prev => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap shadow-subtle ${
                showAllEligible
                  ? 'bg-sage-600 text-white border-sage-700'
                  : 'bg-white text-charcoal-700 border-border-subtle hover:bg-sand-100'
              }`}
              title={
                showAllEligible
                  ? 'Click again to show students who applied or opted out'
                  : 'Click to display all eligible students for this drive'
              }
            >
              <Users className={`w-3.5 h-3.5 ${showAllEligible ? 'text-white' : 'text-sage-600'}`} />
              <span>All Eligible</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                  showAllEligible ? 'bg-white/20 text-white' : 'bg-sand-100 text-charcoal-700'
                }`}
              >
                {eligibleRowsForDrive.length}
              </span>
            </button>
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
                <option value="EEE">EEE</option>
                <option value="Civil">Civil</option>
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

        {/* Auto WhatsApp Reminder Status Banner (shown when All Eligible is active) */}
        {showAllEligible && selectedDrive && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl bg-white border border-border-subtle text-xs">
            <div className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-sage-600 flex-shrink-0" />
              <div>
                <span className="font-bold text-charcoal">
                  Auto WhatsApp Reminder (2-Day Rule):
                </span>{' '}
                {!deadlineInfo.valid ? (
                  <span className="text-charcoal-500">
                    Set a Registration Last Date on this drive to enable 2-day reminders.
                  </span>
                ) : deadlineInfo.isExpired ? (
                  <span className="text-clay-700 font-medium">
                    Registration deadline ({selectedDrive.deadline}) has passed.
                  </span>
                ) : deadlineInfo.isTriggerWindow ? (
                  <span className="text-sage-800 font-semibold">
                    Active Window ({deadlineInfo.daysLeft === 0 ? 'Closes Today' : `${deadlineInfo.daysLeft} day(s) left`}) —{' '}
                    {whatsappConfig?.webhookUrl
                      ? 'WhatsApp messages are sent automatically via Webhook API for pending students.'
                      : 'Configure a WhatsApp Webhook API for background sending, or click Send WA beside any student.'}
                  </span>
                ) : (
                  <span className="text-charcoal-600">
                    Scheduled — Will be sent automatically on{' '}
                    <strong>{deadlineInfo.triggerDateStr}</strong> (2 days before {selectedDrive.deadline}) for students who haven&apos;t responded.
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2 self-end sm:self-center">
              {deadlineInfo.isTriggerWindow && whatsappConfig?.webhookUrl && onTriggerAutoWhatsApp && (
                <button
                  type="button"
                  onClick={() => onTriggerAutoWhatsApp(selectedDrive)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-sage-600 hover:bg-sage-700 text-white transition-colors"
                >
                  <Send className="w-3 h-3" />
                  <span>Send Pending Now</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setWebhookInput(whatsappConfig?.webhookUrl || '');
                  setTokenInput(whatsappConfig?.authToken || '');
                  setConfigModalOpen(true);
                }}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-sand-100 hover:bg-sand-200 text-charcoal-700 border border-border-subtle transition-colors whitespace-nowrap"
              >
                <Settings className="w-3 h-3 text-sage-600" />
                <span>{whatsappConfig?.webhookUrl ? 'Webhook Connected' : 'WhatsApp API Setup'}</span>
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Table Rows */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-border-subtle bg-sand-100/60 text-charcoal-500 uppercase tracking-wider font-semibold text-[11px]">
              <th className="py-3 px-4">Student Name</th>
              {showAllEligible && <th className="py-3 px-4">WhatsApp Reminder</th>}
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
                <td colSpan={showAllEligible ? 8 : 7} className="py-10 text-center text-charcoal-500">
                  {showAllEligible
                    ? 'No eligible student records found matching this drive cutoff and filters.'
                    : 'No applicant records found for the selected filters.'}
                </td>
              </tr>
            ) : (
              driveApplications.map((app) => {
                const isShortlisted = (app.status || '').includes('Shortlisted');
                const isOptedOut = app.type === 'opt_out';
                const isEligiblePending = app.type === 'eligible_pending';
                const reminderKey = `${selectedDrive?.id}::${(app.usn || '').toUpperCase()}`;
                const reminderRec = whatsappReminders[reminderKey];
                const waUrl = isEligiblePending
                  ? buildWhatsAppWebUrl(app, selectedDrive, deadlineInfo.daysLeft)
                  : null;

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

                    {showAllEligible && (
                      <td className="py-3 px-4">
                        {!isEligiblePending ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-sand-100 text-charcoal-500">
                            <CheckCircle2 className="w-3 h-3 text-charcoal-400" />
                            Responded • No Msg
                          </span>
                        ) : reminderRec?.status === 'sent' ? (
                          <div className="space-y-0.5">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-sage-50 text-sage-800 border border-sage-300">
                              <MessageCircle className="w-3 h-3 text-sage-600" />
                              WhatsApp Sent
                            </span>
                            {reminderRec.sentAt && (
                              <div className="text-[10px] text-charcoal-400">
                                {new Date(reminderRec.sentAt).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}{' '}
                                ({reminderRec.mode === 'webhook' ? 'Auto' : 'WhatsApp Web'})
                              </div>
                            )}
                          </div>
                        ) : !deadlineInfo.valid ? (
                          <span className="text-[11px] text-charcoal-400 italic">
                            Set Last Date
                          </span>
                        ) : deadlineInfo.isExpired ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-sand-100 text-charcoal-500">
                            Deadline Passed
                          </span>
                        ) : deadlineInfo.daysLeft > 2 ? (
                          <div className="space-y-0.5">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-sand-100 text-charcoal-700 border border-border-subtle">
                              <Clock className="w-3 h-3 text-sage-600" />
                              Will be sent in {deadlineInfo.daysLeft - 2}d
                            </span>
                            <div className="text-[10px] text-charcoal-400">
                              On {deadlineInfo.triggerDateStr}
                            </div>
                          </div>
                        ) : !app.phone ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-clay-50 text-clay-700 border border-clay-200">
                            No Phone Number
                          </span>
                        ) : (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-clay-50 text-clay-700 border border-clay-200">
                              <Clock className="w-3 h-3 text-clay-600" />
                              {reminderRec?.status === 'failed'
                                ? 'Send Failed'
                                : whatsappConfig?.webhookUrl
                                  ? 'Queued (Auto)'
                                  : 'Will Send (API Needed)'}
                            </span>
                            {waUrl && (
                              <a
                                href={waUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => {
                                  if (onMarkWhatsAppSent) {
                                    onMarkWhatsAppSent(selectedDrive, app, 'wa_web');
                                  }
                                }}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-sage-600 hover:bg-sage-700 text-white transition-colors"
                                title={buildReminderMessage(app, selectedDrive, deadlineInfo.daysLeft)}
                              >
                                <Send className="w-3 h-3" />
                                <span>Send WA</span>
                              </a>
                            )}
                          </div>
                        )}
                      </td>
                    )}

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
                      ) : isEligiblePending ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-sage-50 text-sage-800 border border-sage-200">
                          <UserCheck className="w-3 h-3 text-sage-600" />
                          Eligible • Not Applied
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
          Showing <strong>{driveApplications.length}</strong>{' '}
          {showAllEligible ? 'eligible students' : 'candidates'} for <strong>{selectedDrive?.companyName}</strong>
        </span>
        <div className="flex items-center gap-3">
          <span>Applied: {driveApplications.filter(a => a.type === 'applied').length}</span>
          <span>•</span>
          <span>Opted Out: {driveApplications.filter(a => a.type === 'opt_out').length}</span>
          {showAllEligible && (
            <>
              <span>•</span>
              <span>Not Applied: {driveApplications.filter(a => a.type === 'eligible_pending').length}</span>
            </>
          )}
        </div>
      </div>

      {/* WhatsApp Webhook Config Modal */}
      {configModalOpen && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-charcoal-900/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150"
          onClick={() => setConfigModalOpen(false)}
        >
          <div
            className="bg-surface w-full max-w-md rounded-2xl shadow-modal border border-border-subtle overflow-hidden animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 bg-sand-100 border-b border-border-subtle flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-sage-600" />
                <h3 className="font-bold text-sm text-charcoal">WhatsApp Auto-Reminder API Setup</h3>
              </div>
              <button
                type="button"
                onClick={() => setConfigModalOpen(false)}
                className="p-1 rounded-lg text-charcoal-400 hover:text-charcoal hover:bg-sand-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (onSaveWhatsAppConfig) {
                  onSaveWhatsAppConfig({ webhookUrl: webhookInput, authToken: tokenInput });
                }
                setConfigModalOpen(false);
              }}
              className="p-5 space-y-3.5 text-xs"
            >
              <p className="text-[11px] text-charcoal-600 leading-relaxed">
                Connect a WhatsApp Cloud API / Twilio / n8n webhook URL to automatically send WhatsApp reminders to eligible students who haven&apos;t reacted within 2 days of the drive deadline. Without a webhook, you can still use the 1-click <strong>Send WA</strong> button beside each student.
              </p>

              <div>
                <label className="block font-semibold text-charcoal mb-1">
                  Webhook Endpoint URL
                </label>
                <input
                  type="url"
                  placeholder="https://your-webhook.example.com/send-whatsapp"
                  value={webhookInput}
                  onChange={(e) => setWebhookInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-charcoal mb-1">
                  Bearer Token / API Key (Optional)
                </label>
                <input
                  type="password"
                  placeholder="Optional authorization token"
                  value={tokenInput}
                  onChange={(e) => setTokenInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs"
                />
              </div>

              <div className="pt-2 border-t border-border-subtle flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfigModalOpen(false)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-charcoal-700 bg-sand-100 hover:bg-sand-200"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-sage-600 hover:bg-sage-700 shadow-subtle"
                >
                  Save Settings
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
