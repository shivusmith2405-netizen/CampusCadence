import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import AuthPage from './components/AuthPage';
import StudentProfileCard from './components/StudentProfileCard';
import ResumeVault from './components/ResumeVault';
import ResumePreviewModal from './components/ResumePreviewModal';
import UploadResumeModal from './components/UploadResumeModal';
import CreateResumeModal from './components/CreateResumeModal';
import DrivesFeed from './components/DrivesFeed';
import ApplyModal from './components/ApplyModal';
import OptOutModal from './components/OptOutModal';
import CoordinatorMetrics from './components/CoordinatorMetrics';
import PostDriveModal from './components/PostDriveModal';
import ApplicantsTable from './components/ApplicantsTable';
import AllStudentsDirectory from './components/AllStudentsDirectory';
import HrExportModal from './components/HrExportModal';
import RoundProgressionTracker from './components/RoundProgressionTracker';
import NotificationDrawer from './components/NotificationDrawer';
import Toast from './components/Toast';
import PlacementChatbot from './components/PlacementChatbot';
import StudentProfileModal from './components/StudentProfileModal';
import { 
  getStoredStudents,
  getStudentByUsn, 
  saveStudentProfile,
  getStoredAdmins,
  saveAdminProfile,
  getStoredDrives,
  saveDrive,
  deleteDrive,
  getStoredResumes,
  saveResumeForStudent,
  setDefaultResumeForStudent,
  deleteResumeForStudent,
  getStoredApplications,
  saveApplication,
  removeApplication,
  updateApplicationStatuses,
  getActiveSession,
  setActiveSession,
  clearActiveSession,
  getStoredWhatsAppReminders,
  saveWhatsAppReminder,
  getWhatsAppConfig,
  saveWhatsAppConfig
} from './utils/storage';
import { downloadResumeFile } from './utils/resumeDownload';
import {
  getDriveDeadlineStatus,
  formatWhatsAppPhone,
  buildReminderMessage,
  dispatchWhatsAppViaWebhook
} from './utils/whatsappReminder';

import { 
  Building2, 
  Plus, 
  Layers, 
  FileSpreadsheet, 
  CheckCircle2,
  FileText, 
  UserCheck, 
  BarChart3,
  Users
} from 'lucide-react';

const defaultStudent = {
  id: '',
  name: '',
  usn: '',
  branch: 'ISE',
  branchFullName: 'Information Science & Engineering',
  semester: '7th Semester',
  dob: '',
  phone: '',
  cgpa: '',
  tenthPercentage: '',
  twelfthPercentage: '',
  aadharNumber: '',
  passportNumber: '',
  gender: 'Male',
  activeBacklogs: 0,
  email: ''
};

export default function App() {
  // Authentication & Session
  const activeSession = getActiveSession();
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(activeSession));
  const [currentRole, setCurrentRole] = useState(() => activeSession?.role || 'student'); // 'student' or 'coordinator'

  // Active Tabs
  const [studentActiveTab, setStudentActiveTab] = useState('drives'); // 'drives', 'vault', 'applications'
  const [adminActiveTab, setAdminActiveTab] = useState('applicants'); // 'applicants', 'students', 'metrics'

  // Logged In Users
  const [student, setStudent] = useState(() => (
    activeSession?.role === 'student' && activeSession?.user
      ? { ...defaultStudent, ...activeSession.user }
      : defaultStudent
  ));
  const [adminUser, setAdminUser] = useState(() => (
    activeSession?.role === 'coordinator' && activeSession?.user
      ? activeSession.user
      : { id: 'adm-001', name: 'Admin Officer', role: 'Placement Coordinator', department: 'Admin Portal' }
  ));

  // Core Persistent Data
  const [allStudents, setAllStudents] = useState(() => Object.values(getStoredStudents()));
  const [isSyncingStudents, setIsSyncingStudents] = useState(false);
  const [drives, setDrives] = useState(() => getStoredDrives());
  const [applications, setApplications] = useState(() => getStoredApplications());
  const [resumes, setResumes] = useState(() => (
    activeSession?.role === 'student' && activeSession?.user?.usn
      ? getStoredResumes(activeSession.user.usn)
      : []
  ));

  const [selectedCoordinatorDriveId, setSelectedCoordinatorDriveId] = useState(() => drives[0]?.id || null);

  // Modals
  const [applyModalOpen, setApplyModalOpen] = useState(false);
  const [optOutModalOpen, setOptOutModalOpen] = useState(false);
  const [activeTargetDrive, setActiveTargetDrive] = useState(null);

  const [previewResumeModalOpen, setPreviewResumeModalOpen] = useState(false);
  const [selectedResumeToPreview, setSelectedResumeToPreview] = useState(null);

  const [uploadResumeModalOpen, setUploadResumeModalOpen] = useState(false);
  const [createResumeModalOpen, setCreateResumeModalOpen] = useState(false);
  const [postDriveModalOpen, setPostDriveModalOpen] = useState(false);
  const [hrExportModalOpen, setHrExportModalOpen] = useState(false);
  const [roundProgressionModalOpen, setRoundProgressionModalOpen] = useState(false);
  const [studentProfileModalOpen, setStudentProfileModalOpen] = useState(false);

  // Notifications
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);

  // Toast
  const [toast, setToast] = useState(null);

  // WhatsApp Reminders & Config
  const [whatsappReminders, setWhatsappReminders] = useState(() => getStoredWhatsAppReminders());
  const [whatsappConfig, setWhatsappConfig] = useState(() => getWhatsAppConfig());

  const showToast = (title, message, type = 'success') => {
    setToast({ title, message, type });
  };

  const runAutoWhatsAppForDrives = async (targetDrives, currentStudents, currentApps, cfg) => {
    if (!cfg?.webhookUrl || !Array.isArray(targetDrives) || targetDrives.length === 0) return;

    const existingMap = getStoredWhatsAppReminders();
    let sentCount = 0;

    for (const drive of targetDrives) {
      const deadlineInfo = getDriveDeadlineStatus(drive?.deadline);
      if (!deadlineInfo.valid || !deadlineInfo.isTriggerWindow) continue;

      const minCgpa = Number(drive.minCgpa || 0);
      const maxBacklogs = Number(drive.maxBacklogs ?? 0);
      const allowedBranches = drive.allowedBranches || [];

      const pendingEligible = (currentStudents || []).filter((s) => {
        if (!s || !s.usn || !s.phone) return false;
        const cgpa = s.cgpa !== '' && s.cgpa !== undefined && s.cgpa !== null ? Number(s.cgpa) : 0;
        const backlogs = Number(s.activeBacklogs ?? 0);
        const branchOk = allowedBranches.length === 0 || allowedBranches.includes(s.branch);
        if (isNaN(cgpa) || cgpa < minCgpa || backlogs > maxBacklogs || !branchOk) return false;

        const hasReacted = (currentApps || []).some(
          (a) =>
            a.driveId === drive.id &&
            ((a.usn && a.usn.toUpperCase() === s.usn.toUpperCase()) ||
              (s.id && a.studentId === s.id))
        );
        if (hasReacted) return false;

        const key = `${drive.id}::${s.usn.toUpperCase()}`;
        return existingMap[key]?.status !== 'sent';
      });

      for (const s of pendingEligible) {
        const phone = formatWhatsAppPhone(s.phone);
        if (!phone) continue;
        const message = buildReminderMessage(s, drive, deadlineInfo.daysLeft);

        const result = await dispatchWhatsAppViaWebhook(cfg.webhookUrl, cfg.authToken, {
          phone,
          studentName: s.name || '',
          usn: s.usn,
          companyName: drive.companyName,
          role: drive.role,
          deadline: drive.deadline,
          daysLeft: deadlineInfo.daysLeft,
          message
        });

        const updatedAll = saveWhatsAppReminder(drive.id, s.usn, {
          studentName: s.name || '',
          phone,
          companyName: drive.companyName,
          status: result.ok ? 'sent' : 'failed',
          mode: 'webhook',
          sentAt: result.ok ? new Date().toISOString() : undefined,
          error: result.ok ? undefined : result.error,
          message
        });
        setWhatsappReminders({ ...updatedAll });
        if (result.ok) sentCount += 1;
      }
    }

    if (sentCount > 0) {
      showToast(
        'WhatsApp Reminders Sent',
        `Automatically sent WhatsApp reminders to ${sentCount} pending eligible student(s).`
      );
    }
  };

  const handleMarkWhatsAppSent = (drive, studentRow, mode = 'wa_web') => {
    if (!drive?.id || !studentRow?.usn) return;
    const deadlineInfo = getDriveDeadlineStatus(drive.deadline);
    const updatedAll = saveWhatsAppReminder(drive.id, studentRow.usn, {
      studentName: studentRow.studentName || studentRow.name || '',
      phone: formatWhatsAppPhone(studentRow.phone),
      companyName: drive.companyName,
      status: 'sent',
      mode,
      sentAt: new Date().toISOString(),
      message: buildReminderMessage(studentRow, drive, deadlineInfo.daysLeft ?? 2)
    });
    setWhatsappReminders({ ...updatedAll });
    showToast(
      'WhatsApp Reminder Recorded',
      `Marked WhatsApp reminder sent for ${studentRow.studentName || studentRow.usn}.`
    );
  };

  const handleSaveWhatsAppConfig = (cfg) => {
    const saved = saveWhatsAppConfig(cfg);
    setWhatsappConfig(saved);
    showToast(
      'WhatsApp Settings Saved',
      saved.webhookUrl
        ? 'Webhook connected. Pending reminders within 2 days will auto-send.'
        : 'Webhook cleared. Use Send WA links beside students to send manually.'
    );
    if (saved.webhookUrl) {
      runAutoWhatsAppForDrives(drives, allStudents, applications, saved);
    }
  };

  const handleSyncStudents = (notifyOnDone = false) => {
    setIsSyncingStudents(true);
    try {
      const localStudents = Object.values(getStoredStudents());
      setAllStudents(localStudents);
      if (notifyOnDone) {
        showToast('Records Refreshed', `Loaded ${localStudents.length} student record(s).`);
      }
    } finally {
      setIsSyncingStudents(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && currentRole === 'coordinator') {
      const localStudents = Object.values(getStoredStudents());
      setAllStudents(localStudents);
      if (whatsappConfig?.webhookUrl) {
        runAutoWhatsAppForDrives(drives, localStudents, applications, whatsappConfig);
      }
    }
  }, [isAuthenticated, currentRole, drives.length]);

  // Auth Handlers
  const handleLoginSuccess = (role, userData) => {
    setCurrentRole(role);
    setIsAuthenticated(true);
    setActiveSession(role, userData);

    if (role === 'student' && userData) {
      const fullStudent = { ...defaultStudent, ...userData };
      setStudent(fullStudent);
      setAllStudents(Object.values(getStoredStudents()));
      const studentResumes = getStoredResumes(fullStudent.usn);
      setResumes(studentResumes);
      if (fullStudent.needsNameSetup || !fullStudent.name || fullStudent.name.trim() === '') {
        setStudentProfileModalOpen(true);
      }
    } else if (role === 'coordinator' && userData) {
      setAdminUser(userData);
      setAllStudents(Object.values(getStoredStudents()));
    }

    showToast(
      'Signed In',
      `Welcome to the ${role === 'student' ? 'Student Placement Portal' : 'Admin Portal Console'}.`
    );
  };

  const handleLogout = () => {
    clearActiveSession();
    setIsAuthenticated(false);
    setStudent(defaultStudent);
    setAdminUser({ id: 'adm-001', name: 'Admin Officer', role: 'Placement Coordinator', department: 'Admin Portal' });
    setResumes([]);
    showToast('Signed Out', 'You have been safely signed out.');
  };

  const handleSwitchRole = () => {
    const nextRole = currentRole === 'student' ? 'coordinator' : 'student';
    setCurrentRole(nextRole);
    showToast(
      'Switched Portal View',
      `Now accessing portal as ${nextRole === 'student' ? 'Student' : 'Placement Coordinator'}.`
    );
  };

  // Student Actions
  const handleSetDefaultResume = (resumeId) => {
    if (student?.usn) {
      const updated = setDefaultResumeForStudent(student.usn, resumeId);
      setResumes(updated);
    }
    const target = resumes.find(r => r.id === resumeId);
    showToast(
      'Default Resume Changed',
      `"${target?.name}" is now your active default application resume.`
    );
  };

  const handleAddResume = (newResume) => {
    if (student?.usn) {
      const updated = saveResumeForStudent(student.usn, newResume);
      setResumes(updated);
    } else {
      setResumes(prev => [...prev, newResume]);
    }
    showToast(
      newResume.source === 'created' ? 'Resume Created' : 'Resume Added',
      newResume.source === 'created'
        ? `"${newResume.name}" created and saved to your Resume Vault.`
        : `"${newResume.name}" uploaded to your vault.`
    );
  };

  const handleDownloadResume = (resume) => {
    downloadResumeFile(resume, student);
    showToast('Resume Downloaded', `"${resume.name}" downloaded as PDF.`);
  };

  const handleDeleteResume = (resumeId) => {
    const target = resumes.find(r => r.id === resumeId);
    if (student?.usn) {
      const updated = deleteResumeForStudent(student.usn, resumeId);
      setResumes(updated);
    } else {
      setResumes(prev => prev.filter(r => r.id !== resumeId));
    }
    if (selectedResumeToPreview?.id === resumeId) {
      setPreviewResumeModalOpen(false);
      setSelectedResumeToPreview(null);
    }
    showToast(
      'Resume Deleted',
      `"${target?.name || 'Resume'}" has been removed from your Resume Vault.`
    );
  };

  const handleSaveProfile = (updatedProfile) => {
    const saved = saveStudentProfile({
      ...student,
      ...updatedProfile,
      needsNameSetup: false
    });
    setStudent(saved);
    setActiveSession('student', saved);
    setAllStudents(Object.values(getStoredStudents()));

    // Synchronize student name across applications in state & storage
    const allApps = getStoredApplications();
    const updatedApps = allApps.map(app => {
      if (app.usn === saved.usn || app.studentId === saved.id) {
        return {
          ...app,
          studentName: saved.name || app.studentName,
          branch: saved.branch || app.branch,
          cgpa: saved.cgpa !== undefined ? saved.cgpa : app.cgpa,
          phone: saved.phone || app.phone,
          email: saved.email || app.email
        };
      }
      return app;
    });
    setApplications(updatedApps);
    try {
      localStorage.setItem('campus_cadence_applications_db', JSON.stringify(updatedApps));
    } catch (e) {
      console.warn('Failed saving updated applications:', e);
    }

    showToast(
      'Profile Saved',
      'Your profile details have been saved permanently. Your name will be remembered for all future logins.'
    );
  };

  const handleOpenApplyModal = (drive) => {
    setActiveTargetDrive(drive);
    setApplyModalOpen(true);
  };

  const handleOpenOptOutModal = (drive) => {
    setActiveTargetDrive(drive);
    setOptOutModalOpen(true);
  };

  const handleSubmitApplication = (driveId, attachedResume) => {
    const targetDrive = drives.find(d => d.id === driveId);

    const newApp = {
      id: `app-${Date.now()}`,
      driveId: driveId,
      companyName: targetDrive?.companyName || 'Company',
      studentId: student?.id,
      studentName: student?.name,
      usn: student?.usn,
      branch: student?.branch,
      cgpa: student?.cgpa,
      backlogs: student?.activeBacklogs,
      email: student?.email,
      phone: student?.phone,
      type: 'applied',
      attachedResumeId: attachedResume.id,
      attachedResumeName: attachedResume.name,
      appliedDate: 'Just now',
      status: 'Applied',
      roundStage: 'Round 1 (Screening)',
      history: [
        { stage: 'Applied', date: 'Just now', note: `Attached ${attachedResume.name}` }
      ]
    };

    const updated = saveApplication(newApp);
    setApplications(updated);
    showToast(
      'Application Submitted',
      `Successfully applied for ${targetDrive?.companyName} (${attachedResume.name})`
    );
  };

  const handleSubmitOptOut = (driveId, reason, remarks) => {
    const targetDrive = drives.find(d => d.id === driveId);

    const optOutRecord = {
      id: `app-${Date.now()}`,
      driveId: driveId,
      companyName: targetDrive?.companyName || 'Company',
      studentId: student?.id,
      studentName: student?.name,
      usn: student?.usn,
      branch: student?.branch,
      cgpa: student?.cgpa,
      backlogs: student?.activeBacklogs,
      email: student?.email,
      phone: student?.phone,
      type: 'opt_out',
      optOutReason: reason,
      optOutRemarks: remarks,
      appliedDate: 'Just now',
      status: 'Opted Out',
      roundStage: 'N/A',
      history: [
        { stage: 'Opted Out', date: 'Just now', note: `Reason: ${reason}` }
      ]
    };

    const updated = saveApplication(optOutRecord);
    setApplications(updated);
    showToast(
      'Opt-Out Confirmed',
      `Recorded opt-out for ${targetDrive?.companyName} (${reason}).`,
      'opt_out'
    );
  };

  const handleResetResponse = (driveId) => {
    const updated = removeApplication(driveId, student?.usn);
    setApplications(updated);
    showToast('Decision Reset', 'You can now submit a fresh application or opt-out.');
  };

  // Coordinator Actions
  const handleAddDrive = (newDrive) => {
    const updated = saveDrive(newDrive);
    setDrives(updated);
    setSelectedCoordinatorDriveId(newDrive.id);
    showToast(
      'Drive Published',
      `"${newDrive.companyName}" (${newDrive.role}) posted for students.`
    );
    if (whatsappConfig?.webhookUrl) {
      runAutoWhatsAppForDrives([newDrive], allStudents, applications, whatsappConfig);
    }
  };

  const handleUpdateRoundStatus = (driveId, studentUsns, newStatus) => {
    const updated = updateApplicationStatuses(driveId, studentUsns, newStatus);
    setApplications(updated);
    showToast(
      'Round Updated',
      `Advanced ${studentUsns.length} student(s) to "${newStatus}"`
    );
  };

  // Student Counts
  const studentApps = applications.filter(
    a => (a.studentId === student?.id || a.usn === student?.usn) && a.type === 'applied'
  );
  const studentOptOuts = applications.filter(
    a => (a.studentId === student?.id || a.usn === student?.usn) && a.type === 'opt_out'
  );
  const studentShortlisted = studentApps.filter(
    a => a.status.includes('Shortlisted') || a.status.includes('Selected')
  );

  const unreadNotifCount = notifications.filter(n => n.unread).length;

  if (!isAuthenticated) {
    return (
      <>
        <AuthPage onLoginSuccess={handleLoginSuccess} />
        <Toast toast={toast} onClose={() => setToast(null)} />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-sand text-charcoal font-sans antialiased flex flex-col">
      
      {/* Header Navbar */}
      <Navbar
        currentRole={currentRole}
        onSwitchRole={handleSwitchRole}
        student={student}
        adminUser={adminUser}
        onLogout={handleLogout}
        notifications={notifications}
        unreadCount={unreadNotifCount}
        onOpenNotifications={() => setNotificationsOpen(true)}
      />

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16 space-y-6">
        
        {/* ======================================================== */}
        {/* VIEW 1: STUDENT PORTAL                                   */}
        {/* ======================================================== */}
        {currentRole === 'student' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            
            {/* Student Profile Card (Expandable details) */}
            <StudentProfileCard
              student={student}
              appliedCount={studentApps.length}
              shortlistedCount={studentShortlisted.length}
              onOpenProfileModal={() => setStudentProfileModalOpen(true)}
            />

            {/* Clean Segmented Navigation Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-3">
              <div className="inline-flex p-1 bg-sand-100 rounded-xl border border-border-subtle">
                <button
                  onClick={() => setStudentActiveTab('drives')}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                    studentActiveTab === 'drives'
                      ? 'bg-surface text-charcoal shadow-subtle border border-border-subtle'
                      : 'text-charcoal-600 hover:text-charcoal'
                  }`}
                >
                  <Building2 className={`w-4 h-4 ${studentActiveTab === 'drives' ? 'text-sage-600' : 'text-charcoal-400'}`} />
                  <span>Campus Drives</span>
                  <span className="text-[11px] px-1.5 py-0.2 rounded-full bg-sand-200 text-charcoal-700 font-mono">
                    {drives.length}
                  </span>
                </button>

                <button
                  onClick={() => setStudentActiveTab('vault')}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                    studentActiveTab === 'vault'
                      ? 'bg-surface text-charcoal shadow-subtle border border-border-subtle'
                      : 'text-charcoal-600 hover:text-charcoal'
                  }`}
                >
                  <FileText className={`w-4 h-4 ${studentActiveTab === 'vault' ? 'text-sage-600' : 'text-charcoal-400'}`} />
                  <span>Resume Vault</span>
                  <span className="text-[11px] px-1.5 py-0.2 rounded-full bg-sand-200 text-charcoal-700 font-mono">
                    {resumes.length}
                  </span>
                </button>

                <button
                  onClick={() => setStudentActiveTab('applications')}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                    studentActiveTab === 'applications'
                      ? 'bg-surface text-charcoal shadow-subtle border border-border-subtle'
                      : 'text-charcoal-600 hover:text-charcoal'
                  }`}
                >
                  <CheckCircle2 className={`w-4 h-4 ${studentActiveTab === 'applications' ? 'text-sage-600' : 'text-charcoal-400'}`} />
                  <span>My Submissions</span>
                  <span className="text-[11px] px-1.5 py-0.2 rounded-full bg-sand-200 text-charcoal-700 font-mono">
                    {studentApps.length + studentOptOuts.length}
                  </span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <span className="hidden lg:inline text-xs text-charcoal-400 font-medium">• RRCE • Bengaluru</span>
              </div>
            </div>

            {/* TAB 1: DRIVES FEED */}
            {studentActiveTab === 'drives' && (
              <div className="space-y-4 animate-in fade-in duration-150">
                <DrivesFeed
                  drives={drives}
                  student={student}
                  applications={applications}
                  onOpenApply={handleOpenApplyModal}
                  onOpenOptOut={handleOpenOptOutModal}
                  onResetResponse={handleResetResponse}
                />
              </div>
            )}

            {/* TAB 2: RESUME VAULT */}
            {studentActiveTab === 'vault' && (
              <div className="space-y-4 animate-in fade-in duration-150">
                <ResumeVault
                  resumes={resumes}
                  onPreviewResume={(res) => {
                    setSelectedResumeToPreview(res);
                    setPreviewResumeModalOpen(true);
                  }}
                  onSetDefaultResume={handleSetDefaultResume}
                  onOpenUploadModal={() => setUploadResumeModalOpen(true)}
                  onOpenCreateModal={() => setCreateResumeModalOpen(true)}
                  onDownloadResume={handleDownloadResume}
                  onDeleteResume={handleDeleteResume}
                  defaultExpanded={true}
                />
              </div>
            )}

            {/* TAB 3: APPLICATIONS & OPT-OUT RECORD */}
            {studentActiveTab === 'applications' && (
              <div className="space-y-4 animate-in fade-in duration-150">
                <div className="bg-surface rounded-2xl border border-border-subtle p-5 shadow-subtle">
                  <div className="flex items-center justify-between mb-4 pb-3 border-b border-border-subtle">
                    <div>
                      <h3 className="text-base font-bold text-charcoal">My Placement Submissions</h3>
                      <p className="text-xs text-charcoal-500">History of company applications and opt-out records</p>
                    </div>
                    <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-sand-100 text-charcoal-700">
                      {studentApps.length} Applied • {studentOptOuts.length} Opted-Out
                    </span>
                  </div>

                  {studentApps.length === 0 && studentOptOuts.length === 0 ? (
                    <div className="py-12 text-center text-charcoal-400 text-xs">
                      <p className="font-semibold text-charcoal">No applications submitted yet.</p>
                      <p className="mt-1">Browse the <strong>Campus Drives</strong> tab to apply for eligible companies.</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {/* Applied List */}
                      {studentApps.map(app => (
                        <div key={app.id} className="p-4 rounded-xl border border-border-subtle bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-subtle">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-charcoal">{app.companyName}</span>
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-sage-50 text-sage-800 border border-sage-200">
                                {app.status}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-charcoal-600">
                              <span className="flex items-center gap-1 font-medium">
                                <FileText className="w-3.5 h-3.5 text-sage-600" />
                                {app.attachedResumeName}
                              </span>
                              <span className="text-charcoal-300">•</span>
                              <span>Stage: <strong>{app.roundStage}</strong></span>
                              <span className="text-charcoal-300">•</span>
                              <span>Applied: {app.appliedDate}</span>
                            </div>
                          </div>

                          <div className="text-right">
                            <span className="inline-block px-3 py-1 rounded-lg text-xs font-semibold bg-sand-100 text-charcoal-700">
                              Candidate Pool
                            </span>
                          </div>
                        </div>
                      ))}

                      {/* Opted-Out List */}
                      {studentOptOuts.map(app => (
                        <div key={app.id} className="p-4 rounded-xl border border-clay-200 bg-clay-50/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-charcoal">{app.companyName}</span>
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-clay-100 text-clay-800 border border-clay-200">
                                Opted Out
                              </span>
                            </div>
                            <div className="text-xs text-charcoal-600">
                              Reason: <strong>{app.optOutReason}</strong>
                              {app.optOutRemarks && <span className="text-charcoal-500"> — "{app.optOutRemarks}"</span>}
                            </div>
                          </div>

                          <div>
                            <button
                              onClick={() => handleResetResponse(app.driveId)}
                              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-white border border-clay-200 text-clay-700 hover:bg-clay-50"
                            >
                              Withdraw Opt-Out
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
        )}

        {/* ======================================================== */}
        {/* VIEW 2: PLACEMENT COORDINATOR (FACULTY / ADMIN)          */}
        {/* ======================================================== */}
        {currentRole === 'coordinator' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            
            {/* Header Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2">
              <div>
                <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-charcoal">
                  Training & Placement Directorate
                </h1>
                <p className="text-xs text-charcoal-500 mt-0.5">
                  Logged in as {adminUser.name} ({adminUser.role})
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setRoundProgressionModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-charcoal-700 bg-white hover:bg-sand-100 border border-border-subtle shadow-subtle"
                >
                  <Layers className="w-4 h-4 text-sage-600" />
                  <span>Update Rounds</span>
                </button>

                <button
                  onClick={() => setPostDriveModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-sage-600 hover:bg-sage-700 shadow-subtle"
                >
                  <Plus className="w-4 h-4" />
                  <span>Post Company Drive</span>
                </button>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex flex-wrap items-center gap-2 border-b border-border-subtle pb-3">
              <button
                onClick={() => setAdminActiveTab('applicants')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                  adminActiveTab === 'applicants'
                    ? 'bg-surface text-charcoal shadow-subtle border border-border-subtle'
                    : 'text-charcoal-600 hover:text-charcoal'
                }`}
              >
                <UserCheck className="w-4 h-4 text-sage-600" />
                <span>Applicants & Shortlists</span>
              </button>

              <button
                onClick={() => {
                  setAllStudents(Object.values(getStoredStudents()));
                  setAdminActiveTab('students');
                }}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                  adminActiveTab === 'students'
                    ? 'bg-surface text-charcoal shadow-subtle border border-border-subtle'
                    : 'text-charcoal-600 hover:text-charcoal'
                }`}
              >
                <Users className="w-4 h-4 text-sage-600" />
                <span>All Students Directory</span>
                <span className="text-[11px] px-1.5 py-0.2 rounded-full bg-sand-200 text-charcoal-700 font-mono">
                  {allStudents.length}
                </span>
              </button>

              <button
                onClick={() => setAdminActiveTab('metrics')}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all ${
                  adminActiveTab === 'metrics'
                    ? 'bg-surface text-charcoal shadow-subtle border border-border-subtle'
                    : 'text-charcoal-600 hover:text-charcoal'
                }`}
              >
                <BarChart3 className="w-4 h-4 text-sage-600" />
                <span>Placement Statistics</span>
              </button>
            </div>

            {/* ADMIN TAB 1: APPLICANTS TABLE */}
            {adminActiveTab === 'applicants' && (
              <div className="space-y-4 animate-in fade-in duration-150">
                <ApplicantsTable
                  drives={drives}
                  applications={applications}
                  students={allStudents}
                  selectedDriveId={selectedCoordinatorDriveId}
                  setSelectedDriveId={setSelectedCoordinatorDriveId}
                  onOpenExportModal={() => setHrExportModalOpen(true)}
                  onOpenProgressionTracker={() => setRoundProgressionModalOpen(true)}
                  onPreviewResumeModal={(res) => {
                    setSelectedResumeToPreview(res);
                    setPreviewResumeModalOpen(true);
                  }}
                  whatsappReminders={whatsappReminders}
                  whatsappConfig={whatsappConfig}
                  onSaveWhatsAppConfig={handleSaveWhatsAppConfig}
                  onMarkWhatsAppSent={handleMarkWhatsAppSent}
                  onTriggerAutoWhatsApp={(drive) =>
                    runAutoWhatsAppForDrives([drive], allStudents, applications, whatsappConfig)
                  }
                />
              </div>
            )}

            {/* ADMIN TAB 2: ALL STUDENTS DIRECTORY */}
            {adminActiveTab === 'students' && (
              <div className="space-y-4 animate-in fade-in duration-150">
                <AllStudentsDirectory
                  students={allStudents}
                  applications={applications}
                  onNotify={(title, msg) => showToast(title, msg)}
                  onRefreshFromCloud={() => handleSyncStudents(true)}
                  isSyncing={isSyncingStudents}
                />
              </div>
            )}

            {/* ADMIN TAB 3: METRICS */}
            {adminActiveTab === 'metrics' && (
              <div className="space-y-4 animate-in fade-in duration-150">
                {(() => {
                  const totalRegistered = allStudents.length;
                  const placedCount = applications.filter(a => a.status && (a.status.toLowerCase().includes('selected') || a.status.toLowerCase().includes('placed'))).length;
                  const rate = totalRegistered > 0 ? Math.round((placedCount / totalRegistered) * 100) : 0;
                  return (
                    <CoordinatorMetrics
                      totalStudents={totalRegistered}
                      activeDrivesCount={drives.length}
                      totalApplicationsCount={applications.length}
                      placementRate={rate}
                      placedCount={placedCount}
                      avgPackage={drives.length > 0 ? drives[0].package : 'N/A'}
                      highestPackage={drives.length > 0 ? drives[0].package : 'N/A'}
                    />
                  );
                })()}
              </div>
            )}

          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-border-subtle bg-surface/60 py-4 text-center text-xs text-charcoal-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>RajaRajeswari College of Engineering (RRCE), Mysore Road, Bengaluru</span>
          <span className="text-charcoal-400">Department of Training & Placement • placement@rrce.org</span>
        </div>
      </footer>

      {/* ======================================================== */}
      {/* MODALS                                                   */}
      {/* ======================================================== */}

      {/* Apply Modal */}
      <ApplyModal
        drive={activeTargetDrive}
        student={student}
        resumes={resumes}
        isOpen={applyModalOpen}
        onClose={() => {
          setApplyModalOpen(false);
          setActiveTargetDrive(null);
        }}
        onSubmitApplication={handleSubmitApplication}
      />

      {/* Opt-Out Modal */}
      <OptOutModal
        drive={activeTargetDrive}
        isOpen={optOutModalOpen}
        onClose={() => {
          setOptOutModalOpen(false);
          setActiveTargetDrive(null);
        }}
        onSubmitOptOut={handleSubmitOptOut}
      />

      {/* Resume Preview Modal */}
      <ResumePreviewModal
        resume={selectedResumeToPreview}
        student={student}
        isOpen={previewResumeModalOpen}
        onClose={() => {
          setPreviewResumeModalOpen(false);
          setSelectedResumeToPreview(null);
        }}
        onSetDefault={handleSetDefaultResume}
      />

      {/* Upload Resume Modal */}
      <UploadResumeModal
        isOpen={uploadResumeModalOpen}
        onClose={() => setUploadResumeModalOpen(false)}
        onAddResume={handleAddResume}
      />

      {/* Create Resume Builder Modal */}
      <CreateResumeModal
        isOpen={createResumeModalOpen}
        onClose={() => setCreateResumeModalOpen(false)}
        onAddResume={handleAddResume}
        student={student}
      />

      {/* Post Drive Modal */}
      <PostDriveModal
        isOpen={postDriveModalOpen}
        onClose={() => setPostDriveModalOpen(false)}
        onAddDrive={handleAddDrive}
      />

      {/* HR Export Modal */}
      <HrExportModal
        drive={drives.find(d => d.id === selectedCoordinatorDriveId) || drives[0]}
        applications={applications}
        isOpen={hrExportModalOpen}
        onClose={() => setHrExportModalOpen(false)}
        onNotify={(msg) => showToast('Report Exported', msg)}
      />

      {/* Round Progression Shortlist */}
      <RoundProgressionTracker
        drive={drives.find(d => d.id === selectedCoordinatorDriveId) || drives[0]}
        applications={applications}
        isOpen={roundProgressionModalOpen}
        onClose={() => setRoundProgressionModalOpen(false)}
        onUpdateRoundStatus={handleUpdateRoundStatus}
        onNotify={(msg) => showToast('Shortlist Updated', msg)}
      />

      {/* Notification Drawer */}
      <NotificationDrawer
        isOpen={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        notifications={notifications}
        onMarkAllAsRead={() => {
          setNotifications(notifications.map(n => ({ ...n, unread: false })));
          showToast('Notices Read', 'All notices marked as read.');
        }}
      />

      {/* Toast Feedback */}
      <Toast
        toast={toast}
        onClose={() => setToast(null)}
      />

      {/* Campus Placement AI Assistant (Qwen 3.8 on Groq) */}
      {student && (
        <PlacementChatbot
          student={student}
          drives={drives}
          resumes={resumes}
          applications={applications}
          currentRole={currentRole}
        />
      )}

      {/* Student Profile Fill & Edit Modal with 100% Circular Progress */}
      {student && (
        <StudentProfileModal
          student={student}
          isOpen={studentProfileModalOpen}
          onClose={() => setStudentProfileModalOpen(false)}
          onSaveProfile={handleSaveProfile}
        />
      )}

    </div>
  );
}
