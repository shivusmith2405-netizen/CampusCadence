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
import { supabase } from './lib/supabaseClient';
import {
  getStoredStudents,
  getStudentByUsn,
  saveStudentProfile,
  getStoredDrives,
  saveDrive,
  getStoredResumes,
  saveResumeForStudent,
  setDefaultResumeForStudent,
  deleteResumeForStudent,
  getStoredApplications,
  saveApplication,
  removeApplication,
  updateApplicationStatuses,
  getWhatsAppConfig,
  checkSupabaseConnection,
  getPersistedSession,
  savePersistedSession,
  clearPersistedSession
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
  // Authentication & Session (restored from localStorage on page refresh)
  const initialSession = getPersistedSession();
  const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(initialSession));
  const [currentRole, setCurrentRole] = useState(() => initialSession?.role || 'student'); // 'student' or 'coordinator'

  // Active Tabs
  const [studentActiveTab, setStudentActiveTab] = useState('drives'); // 'drives', 'vault', 'applications'
  const [adminActiveTab, setAdminActiveTab] = useState('applicants'); // 'applicants', 'students', 'metrics'

  // Logged In Users
  const [student, setStudent] = useState(() =>
    initialSession?.role === 'student' && initialSession?.user
      ? { ...defaultStudent, ...initialSession.user }
      : defaultStudent
  );
  const [adminUser, setAdminUser] = useState(() =>
    initialSession?.role === 'coordinator' && initialSession?.user
      ? initialSession.user
      : {
          id: 'adm-001',
          name: 'Admin Officer',
          role: 'Placement Coordinator',
          department: 'Admin Portal'
        }
  );

  // Core Persistent Data (loaded from Supabase)
  const [allStudents, setAllStudents] = useState([]);
  const [isSyncingStudents, setIsSyncingStudents] = useState(false);
  const [drives, setDrives] = useState([]);
  const [applications, setApplications] = useState([]);
  const [resumes, setResumes] = useState([]);

  const [selectedCoordinatorDriveId, setSelectedCoordinatorDriveId] = useState(null);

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
  const [supabaseStatus, setSupabaseStatus] = useState('checking'); // 'checking' | 'connected' | 'disconnected'

  // WhatsApp Reminders & Config
  const [whatsappReminders, setWhatsappReminders] = useState({});
  const [whatsappConfig, setWhatsappConfig] = useState(() => getWhatsAppConfig());

  const showToast = (title, message, type = 'success') => {
    setToast({ title, message, type });
  };

  const enrichApplications = (rawApps, studentsList, drivesList, resumesList = []) => {
    const studentByUsn = new Map((studentsList || []).map((s) => [s.usn?.toUpperCase(), s]));
    const driveById = new Map((drivesList || []).map((d) => [d.id, d]));
    const resumeById = new Map((resumesList || []).map((r) => [r.id, r]));

    return (rawApps || []).map((app) => {
      const stu = studentByUsn.get(app.usn?.toUpperCase());
      const drv = driveById.get(app.driveId);
      const res = app.attachedResumeId ? resumeById.get(app.attachedResumeId) : null;
      return {
        ...app,
        studentId: stu?.id || app.studentId,
        studentName: stu?.name || app.studentName || app.usn,
        branch: stu?.branch || app.branch || '',
        cgpa: stu?.cgpa ?? app.cgpa ?? '',
        backlogs: stu?.activeBacklogs ?? app.backlogs ?? 0,
        email: stu?.email || app.email || '',
        phone: stu?.phone || app.phone || '',
        companyName: drv?.companyName || app.companyName || 'Company',
        attachedResumeName: res?.name || app.attachedResumeName || 'Resume.pdf'
      };
    });
  };

  const READ_NOTIFS_KEY = (usn) => `campus_cadence_read_notifs_${(usn || 'guest').toUpperCase()}`;

  const getReadNotifIds = (usn) => {
    try {
      const raw = localStorage.getItem(READ_NOTIFS_KEY(usn));
      return new Set(raw ? JSON.parse(raw) : []);
    } catch {
      return new Set();
    }
  };

  const markNotifsReadInStorage = (usn, ids) => {
    try {
      const existing = getReadNotifIds(usn);
      ids.forEach((id) => existing.add(id));
      localStorage.setItem(READ_NOTIFS_KEY(usn), JSON.stringify(Array.from(existing)));
    } catch {
      // ignore storage errors
    }
  };

  const buildStudentNotices = (usn, enrichedApps, drivesList) => {
    const readIds = getReadNotifIds(usn);
    const notices = [];

    // 1. Admin responses (shortlists, round updates, selections)
    (enrichedApps || [])
      .filter((a) => a.usn?.toUpperCase() === usn?.toUpperCase() && a.type === 'applied')
      .forEach((app) => {
        const isAdminResponse =
          app.status !== 'Applied' ||
          (app.roundStage && app.roundStage !== 'Applied' && app.roundStage !== 'Round 1 (Screening)');
        if (isAdminResponse) {
          const id = `admin-resp-${app.driveId}-${app.status}-${app.roundStage}`;
          notices.push({
            id,
            isAdminResponse: true,
            title: `Admin Response • ${app.companyName}`,
            message: `Placement Cell updated your application status to "${app.status}" (Current Stage: ${app.roundStage}).`,
            time: app.appliedDate || 'Recently',
            badge: app.status,
            unread: !readIds.has(id)
          });
        }
      });

    // 2. Active drive announcements
    (drivesList || []).slice(0, 5).forEach((d) => {
      const id = `drive-notice-${d.id}`;
      notices.push({
        id,
        isAdminResponse: false,
        title: `Campus Drive • ${d.companyName}`,
        message: `${d.role} (${d.package || 'Package TBD'}) — Cutoff ${d.minCgpa ?? 0} CGPA. Apply or opt out before ${d.deadline || 'deadline'}.`,
        time: d.deadline || 'Active',
        badge: 'Drive Open',
        unread: !readIds.has(id)
      });
    });

    return notices;
  };

  const loadPortalData = async (studentUsn = null) => {
    const [fetchedDrives, fetchedStudents, fetchedApps] = await Promise.all([
      getStoredDrives(),
      getStoredStudents(),
      getStoredApplications()
    ]);

    let fetchedResumes = [];
    if (studentUsn) {
      const [latestStudent, studentResumes] = await Promise.all([
        getStudentByUsn(studentUsn),
        getStoredResumes(studentUsn)
      ]);
      if (latestStudent) {
        setStudent({ ...defaultStudent, ...latestStudent });
      }
      fetchedResumes = studentResumes;
      setResumes(fetchedResumes);
    }

    const enrichedApps = enrichApplications(fetchedApps, fetchedStudents, fetchedDrives, fetchedResumes);
    setDrives(fetchedDrives);
    setAllStudents(fetchedStudents);
    setApplications(enrichedApps);
    setSelectedCoordinatorDriveId((prev) => prev || fetchedDrives[0]?.id || null);

    if (studentUsn) {
      const notices = buildStudentNotices(studentUsn, enrichedApps, fetchedDrives);
      setNotifications(notices);
      if (notices.some((n) => n.isAdminResponse && n.unread)) {
        setNotificationsOpen(true);
        showToast('Placement Notice Board', 'You have a new response from the Placement Cell!');
      }
    }

    return { fetchedDrives, fetchedStudents, fetchedApps, fetchedResumes };
  };

  const runAutoWhatsAppForDrives = async (targetDrives, currentStudents, currentApps, cfg) => {
    if (!cfg?.webhookUrl || !Array.isArray(targetDrives) || targetDrives.length === 0) return;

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
        return whatsappReminders[key]?.status !== 'sent';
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

        const key = `${drive.id}::${s.usn.toUpperCase()}`;
        setWhatsappReminders((prev) => ({
          ...prev,
          [key]: {
            id: key,
            driveId: drive.id,
            usn: s.usn.toUpperCase(),
            studentName: s.name || '',
            phone,
            companyName: drive.companyName,
            status: result.ok ? 'sent' : 'failed',
            mode: 'webhook',
            sentAt: result.ok ? new Date().toISOString() : undefined,
            error: result.ok ? undefined : result.error,
            message
          }
        }));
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
    const normalizedUsn = studentRow.usn.trim().toUpperCase();
    const key = `${drive.id}::${normalizedUsn}`;
    setWhatsappReminders((prev) => ({
      ...prev,
      [key]: {
        id: key,
        driveId: drive.id,
        usn: normalizedUsn,
        studentName: studentRow.studentName || studentRow.name || '',
        phone: formatWhatsAppPhone(studentRow.phone),
        companyName: drive.companyName,
        status: 'sent',
        mode,
        sentAt: new Date().toISOString(),
        message: buildReminderMessage(studentRow, drive, deadlineInfo.daysLeft ?? 2)
      }
    }));
    showToast(
      'WhatsApp Reminder Recorded',
      `Marked WhatsApp reminder sent for ${studentRow.studentName || studentRow.usn}.`
    );
  };

  const handleSaveWhatsAppConfig = (cfg) => {
    const clean = {
      webhookUrl: (cfg?.webhookUrl || '').trim(),
      authToken: (cfg?.authToken || '').trim()
    };
    setWhatsappConfig(clean);
    showToast(
      'WhatsApp Settings Saved',
      clean.webhookUrl
        ? 'Webhook connected. Pending reminders within 2 days will auto-send.'
        : 'Webhook cleared. Use Send WA links beside students to send manually.'
    );
    if (clean.webhookUrl) {
      runAutoWhatsAppForDrives(drives, allStudents, applications, clean);
    }
  };

  const handleSyncStudents = async (notifyOnDone = false) => {
    setIsSyncingStudents(true);
    try {
      const { fetchedStudents } = await loadPortalData(currentRole === 'student' ? student?.usn : null);
      if (notifyOnDone) {
        showToast('Records Refreshed', `Loaded ${fetchedStudents.length} student record(s) from Supabase.`);
      }
    } catch (err) {
      showToast('Sync Failed', err?.message || 'Unable to fetch records from Supabase.', 'error');
    } finally {
      setIsSyncingStudents(false);
    }
  };

  useEffect(() => {
    let active = true;
    checkSupabaseConnection().then(({ connected }) => {
      if (active) {
        setSupabaseStatus(connected ? 'connected' : 'disconnected');
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;

    checkSupabaseConnection().then(({ connected }) => {
      setSupabaseStatus(connected ? 'connected' : 'disconnected');
    });

    if (currentRole === 'coordinator') {
      loadPortalData().then(({ fetchedDrives, fetchedStudents, fetchedApps }) => {
        if (whatsappConfig?.webhookUrl) {
          runAutoWhatsAppForDrives(fetchedDrives, fetchedStudents, fetchedApps, whatsappConfig);
        }
      });
    } else if (currentRole === 'student' && student?.usn) {
      loadPortalData(student.usn);

      // Listen for live admin responses (round progression / new drives)
      const upperUsn = student.usn.trim().toUpperCase();
      const channel = supabase
        .channel(`student-notices-${upperUsn}`)
        .on(
          'postgres_changes',
          { event: 'UPDATE', schema: 'public', table: 'applications', filter: `student_usn=eq.${upperUsn}` },
          () => {
            loadPortalData(upperUsn);
          }
        )
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'drives' },
          () => {
            loadPortalData(upperUsn);
          }
        )
        .subscribe();

      return () => {
        supabase.removeChannel(channel);
      };
    }
  }, [isAuthenticated, currentRole]);

  // Auth Handlers
  const handleLoginSuccess = async (role, userData) => {
    savePersistedSession(role, userData);
    setCurrentRole(role);
    setIsAuthenticated(true);

    if (role === 'student' && userData) {
      const fullStudent = { ...defaultStudent, ...userData };
      setStudent(fullStudent);
      await loadPortalData(fullStudent.usn);
      if (fullStudent.needsNameSetup || !fullStudent.name || fullStudent.name.trim() === '') {
        setStudentProfileModalOpen(true);
      }
    } else if (role === 'coordinator' && userData) {
      setAdminUser(userData);
      await loadPortalData();
    }

    showToast(
      'Signed In',
      `Welcome to the ${role === 'student' ? 'Student Placement Portal' : 'Admin Portal Console'}.`
    );
  };

  const handleLogout = () => {
    clearPersistedSession();
    setIsAuthenticated(false);
    setCurrentRole('student');
    setStudent(defaultStudent);
    setAdminUser({ id: 'adm-001', name: 'Admin Officer', role: 'Placement Coordinator', department: 'Admin Portal' });
    setResumes([]);
    setDrives([]);
    setApplications([]);
    setAllStudents([]);
    showToast('Signed Out', 'You have been safely signed out.');
  };

  // Student Actions
  const handleSetDefaultResume = async (resumeId) => {
    try {
      if (student?.usn) {
        const updated = await setDefaultResumeForStudent(student.usn, resumeId);
        setResumes(updated);
      }
      const target = resumes.find(r => r.id === resumeId);
      showToast(
        'Default Resume Changed',
        `"${target?.name}" is now your active default application resume.`
      );
    } catch (err) {
      showToast('Update Failed', err?.message || 'Unable to set default resume.', 'error');
    }
  };

  const handleAddResume = async (newResume) => {
    try {
      if (student?.usn) {
        const updated = await saveResumeForStudent(student.usn, newResume);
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
    } catch (err) {
      showToast('Upload Failed', err?.message || 'Unable to save resume to Supabase.', 'error');
    }
  };

  const handleDownloadResume = (resume) => {
    downloadResumeFile(resume, student);
    showToast('Resume Downloaded', `"${resume.name}" downloaded as PDF.`);
  };

  const handleDeleteResume = async (resumeId) => {
    try {
      const target = resumes.find(r => r.id === resumeId);
      if (student?.usn) {
        const updated = await deleteResumeForStudent(student.usn, resumeId);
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
    } catch (err) {
      showToast('Delete Failed', err?.message || 'Unable to delete resume.', 'error');
    }
  };

  const handleSaveProfile = async (updatedProfile) => {
    try {
      const saved = await saveStudentProfile({
        ...student,
        ...updatedProfile,
        needsNameSetup: false
      });
      setStudent(saved);
      savePersistedSession('student', saved);
      await loadPortalData(saved.usn);

      showToast(
        'Profile Saved',
        'Your profile details have been saved to Supabase.'
      );
    } catch (err) {
      showToast('Save Failed', err?.message || 'Unable to save profile to Supabase.', 'error');
    }
  };

  const handleOpenApplyModal = (drive) => {
    setActiveTargetDrive(drive);
    setApplyModalOpen(true);
  };

  const handleOpenOptOutModal = (drive) => {
    setActiveTargetDrive(drive);
    setOptOutModalOpen(true);
  };

  const handleSubmitApplication = async (driveId, attachedResume) => {
    try {
      const targetDrive = drives.find(d => d.id === driveId);

      const newApp = {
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
        status: 'Applied',
        roundStage: 'Round 1 (Screening)',
        history: [
          { stage: 'Applied', date: new Date().toLocaleDateString(), note: `Attached ${attachedResume.name}` }
        ]
      };

      const updated = await saveApplication(newApp);
      setApplications(enrichApplications(updated, allStudents, drives, resumes));
      showToast(
        'Application Submitted',
        `Successfully applied for ${targetDrive?.companyName} (${attachedResume.name})`
      );
    } catch (err) {
      showToast('Application Failed', err?.message || 'Unable to submit application.', 'error');
    }
  };

  const handleSubmitOptOut = async (driveId, reason, remarks) => {
    try {
      const targetDrive = drives.find(d => d.id === driveId);

      const optOutRecord = {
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
        status: 'Opted-Out',
        roundStage: 'N/A',
        history: [
          { stage: 'Opted-Out', date: new Date().toLocaleDateString(), note: `Reason: ${reason}` }
        ]
      };

      const updated = await saveApplication(optOutRecord);
      setApplications(enrichApplications(updated, allStudents, drives, resumes));
      showToast(
        'Opt-Out Confirmed',
        `Recorded opt-out for ${targetDrive?.companyName} (${reason}).`,
        'opt_out'
      );
    } catch (err) {
      showToast('Opt-Out Failed', err?.message || 'Unable to save opt-out.', 'error');
    }
  };

  const handleResetResponse = async (driveId) => {
    try {
      const updated = await removeApplication(driveId, student?.usn);
      setApplications(enrichApplications(updated, allStudents, drives, resumes));
      showToast('Decision Reset', 'You can now submit a fresh application or opt-out.');
    } catch (err) {
      showToast('Reset Failed', err?.message || 'Unable to reset decision.', 'error');
    }
  };

  // Coordinator Actions
  const handleAddDrive = async (newDrive) => {
    try {
      const updated = await saveDrive(newDrive);
      setDrives(updated);
      if (updated[0]?.id) {
        setSelectedCoordinatorDriveId(updated[0].id);
      }
      showToast(
        'Drive Published',
        `"${newDrive.companyName}" (${newDrive.role}) posted for students.`
      );
      if (whatsappConfig?.webhookUrl && updated[0]) {
        runAutoWhatsAppForDrives([updated[0]], allStudents, applications, whatsappConfig);
      }
    } catch (err) {
      showToast('Publish Failed', err?.message || 'Unable to publish drive to Supabase.', 'error');
    }
  };

  const handleUpdateRoundStatus = async (driveId, studentUsns, newStatus) => {
    try {
      const updated = await updateApplicationStatuses(driveId, studentUsns, newStatus);
      setApplications(enrichApplications(updated, allStudents, drives, resumes));
      showToast(
        'Round Updated',
        `Advanced ${studentUsns.length} student(s) to "${newStatus}"`
      );
    } catch (err) {
      showToast('Update Failed', err?.message || 'Unable to update round progression.', 'error');
    }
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
    <div className="min-h-screen bg-light-surface text-light-on-surface font-body antialiased flex flex-col">
      
      {/* Header Navbar */}
      <Navbar
        currentRole={currentRole}
        student={student}
        adminUser={adminUser}
        onLogout={handleLogout}
        notifications={notifications}
        unreadCount={unreadNotifCount}
        onOpenNotifications={() => setNotificationsOpen(true)}
      />

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-page-margin py-section flex flex-col gap-section">
        
        {/* ======================================================== */}
        {/* VIEW 1: STUDENT PORTAL                                   */}
        {/* ======================================================== */}
        {currentRole === 'student' && (
          <div className="flex flex-col gap-section animate-in fade-in duration-150">
            
            {/* Top Profile Strip (Plum Gradient + 7-Stop Sunset Spectrum Bar) */}
            <StudentProfileCard
              student={student}
              onOpenProfileModal={() => setStudentProfileModalOpen(true)}
            />

            {/* Main Workspace: Live Drives, My Submissions, and Resume Vault beside My Submissions */}
            <div className="flex flex-col gap-gutter-md">
              <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
                <div className="inline-flex flex-wrap items-center p-1 rounded-full bg-light-surface-container-low border border-light-outline-variant gap-1">
                  <button
                    onClick={() => setStudentActiveTab('drives')}
                    className={`flex items-center gap-2 px-gutter-md py-1.5 rounded-full font-label text-label-sm transition-all ${
                      studentActiveTab === 'drives'
                        ? 'bg-light-primary text-light-on-primary shadow-subtle'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Live placement drives</span>
                    <span className={`font-mono text-[11px] px-1.5 rounded-full ${
                      studentActiveTab === 'drives'
                        ? 'bg-light-on-primary/20 text-light-on-primary'
                        : 'bg-light-surface-container text-light-on-surface-variant'
                    }`}>
                      {drives.length}
                    </span>
                  </button>

                  <button
                    onClick={() => setStudentActiveTab('applications')}
                    className={`flex items-center gap-2 px-gutter-md py-1.5 rounded-full font-label text-label-sm transition-all ${
                      studentActiveTab === 'applications'
                        ? 'bg-light-primary text-light-on-primary shadow-subtle'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>My submissions</span>
                    <span className={`font-mono text-[11px] px-1.5 rounded-full ${
                      studentActiveTab === 'applications'
                        ? 'bg-light-on-primary/20 text-light-on-primary'
                        : 'bg-light-surface-container text-light-on-surface-variant'
                    }`}>
                      {studentApps.length + studentOptOuts.length}
                    </span>
                  </button>

                  <button
                    onClick={() => setStudentActiveTab('vault')}
                    className={`flex items-center gap-2 px-gutter-md py-1.5 rounded-full font-label text-label-sm transition-all ${
                      studentActiveTab === 'vault'
                        ? 'bg-light-primary text-light-on-primary shadow-subtle'
                        : 'text-light-on-surface-variant hover:text-light-on-surface'
                    }`}
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>Resume vault</span>
                    <span className={`font-mono text-[11px] px-1.5 rounded-full ${
                      studentActiveTab === 'vault'
                        ? 'bg-light-on-primary/20 text-light-on-primary'
                        : 'bg-light-surface-container text-light-on-surface-variant'
                    }`}>
                      {resumes.length}
                    </span>
                  </button>
                </div>

                <span className="hidden sm:inline font-mono text-mono-md text-light-on-surface-variant">
                  RRCE • Bengaluru
                </span>
              </div>

              {/* TAB 1: DRIVES FEED */}
              {studentActiveTab === 'drives' && (
                <div className="animate-in fade-in duration-150">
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

              {/* TAB 2: APPLICATIONS & OPT-OUT RECORD */}
              {studentActiveTab === 'applications' && (
                <div className="bg-light-surface-container-lowest rounded-md border border-light-outline-variant overflow-hidden animate-in fade-in duration-150">
                  <div className="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-light-outline-variant bg-light-surface-container-low">
                    <div>
                      <h3 className="font-headline text-headline-md text-light-on-surface">My placement submissions</h3>
                      <p className="font-body text-body-sm text-light-on-surface-variant">History of company applications and opt-out records</p>
                    </div>
                    <span className="font-mono text-mono-md px-gutter-sm py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface">
                      {studentApps.length} Applied • {studentOptOuts.length} Opted-Out
                    </span>
                  </div>

                  {studentApps.length === 0 && studentOptOuts.length === 0 ? (
                    <div className="py-12 text-center text-light-on-surface-variant text-xs">
                      <p className="font-title text-title-md text-light-on-surface">No applications submitted yet.</p>
                      <p className="mt-1 font-body text-body-sm">Browse <strong>Live placement drives</strong> to apply for eligible companies.</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-light-outline-variant">
                      {/* Applied List */}
                      {studentApps.map(app => (
                        <div key={app.id} className="p-gutter-lg bg-light-surface-container-lowest flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-title text-title-md text-light-on-surface">{app.companyName}</span>
                              <span className="px-gutter-sm py-0.5 rounded-full font-label text-label-sm bg-light-primary-container text-light-on-primary-container">
                                {app.status}
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 font-body text-body-sm text-light-on-surface-variant">
                              <span className="flex items-center gap-1 font-medium text-light-on-surface">
                                <FileText className="w-3.5 h-3.5 text-light-primary" />
                                {app.attachedResumeName}
                              </span>
                              <span>•</span>
                              <span>Stage: <strong className="text-light-on-surface">{app.roundStage}</strong></span>
                              <span>•</span>
                              <span>Applied: {app.appliedDate}</span>
                            </div>
                          </div>

                          <div className="text-right">
                            <span className="inline-block px-gutter-md py-1 rounded-full font-label text-label-sm bg-light-surface-container-low border border-light-outline-variant text-light-on-surface">
                              Candidate Pool
                            </span>
                          </div>
                        </div>
                      ))}

                      {/* Opted-Out List */}
                      {studentOptOuts.map(app => (
                        <div key={app.id} className="p-gutter-lg bg-light-error-container/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-title text-title-md text-light-on-surface">{app.companyName}</span>
                              <span className="px-gutter-sm py-0.5 rounded-full font-label text-label-sm bg-light-error-container text-light-on-error-container">
                                Opted Out
                              </span>
                            </div>
                            <div className="font-body text-body-sm text-light-on-surface-variant">
                              Reason: <strong className="text-light-on-surface">{app.optOutReason}</strong>
                              {app.optOutRemarks && <span> — "{app.optOutRemarks}"</span>}
                            </div>
                          </div>

                          <div>
                            <button
                              onClick={() => handleResetResponse(app.driveId)}
                              className="px-gutter-md py-1.5 rounded-full font-label text-label-sm bg-light-surface-container-lowest border border-light-error/30 text-light-error hover:bg-light-error-container/50 transition-colors"
                            >
                              Withdraw Opt-Out
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: RESUME VAULT (beside My Submissions) */}
              {studentActiveTab === 'vault' && (
                <div className="animate-in fade-in duration-150">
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
                  />
                </div>
              )}

            </div>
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

              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                    supabaseStatus === 'connected'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : supabaseStatus === 'disconnected'
                        ? 'bg-red-50 text-red-700 border-red-200'
                        : 'bg-sand-100 text-charcoal-500 border-border-subtle'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      supabaseStatus === 'connected'
                        ? 'bg-emerald-500'
                        : supabaseStatus === 'disconnected'
                          ? 'bg-red-500'
                          : 'bg-charcoal-400'
                    }`}
                  />
                  {supabaseStatus === 'connected'
                    ? 'Supabase: Connected'
                    : supabaseStatus === 'disconnected'
                      ? 'Supabase: Disconnected'
                      : 'Supabase: Checking...'}
                </span>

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
          <span>RajaRajeswari College of Engineering, Mysore Road, Bengaluru</span>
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
          markNotifsReadInStorage(student?.usn, notifications.map((n) => n.id));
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
