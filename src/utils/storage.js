// Centralized Persistent Storage for Campus Cadence Placement Portal
// Stores all application data locally in browser storage (localStorage) without any backend.

const STORAGE_KEYS = {
  STUDENTS: 'campus_cadence_students_db',
  ADMINS: 'campus_cadence_admins_db',
  DRIVES: 'campus_cadence_drives_db',
  APPLICATIONS: 'campus_cadence_applications_db',
  RESUMES: 'campus_cadence_resumes_db',
  AUTH_SESSION: 'campus_cadence_active_session',
  NOTIFICATIONS: 'campus_cadence_notifications_db',
  WHATSAPP_REMINDERS: 'campus_cadence_whatsapp_reminders_db',
  WHATSAPP_CONFIG: 'campus_cadence_whatsapp_config'
};

// Safe helper for localStorage
const getJson = (key, fallback) => {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    console.warn(`Failed reading storage for ${key}:`, e);
    return fallback;
  }
};

const setJson = (key, data) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.warn(`Failed writing storage for ${key}:`, e);
  }
};

/* ==========================================================================
   1. STUDENT ACCOUNTS & PROFILES
   ========================================================================== */
export const getStoredStudents = () => {
  return getJson(STORAGE_KEYS.STUDENTS, {});
};

export const getStudentByUsn = (usn) => {
  if (!usn) return null;
  const normalized = usn.trim().toUpperCase();
  const all = getStoredStudents();
  return all[normalized] || null;
};

export const saveStudentProfile = (studentData) => {
  if (!studentData || !studentData.usn) return studentData;
  const normalized = studentData.usn.trim().toUpperCase();
  const all = getStoredStudents();

  const existing = all[normalized] || {};
  const updated = {
    ...existing,
    ...studentData,
    usn: normalized,
    updatedAt: new Date().toISOString()
  };

  all[normalized] = updated;
  setJson(STORAGE_KEYS.STUDENTS, all);

  return updated;
};

/* ==========================================================================
   2. COORDINATOR / ADMIN ACCOUNTS
   ========================================================================== */
export const getStoredAdmins = () => {
  return getJson(STORAGE_KEYS.ADMINS, {});
};

export const getAdminByEmailOrId = (identifier) => {
  if (!identifier) return null;
  const clean = identifier.trim().toLowerCase();
  const all = getStoredAdmins();
  if (all[clean]) return all[clean];
  const found = Object.values(all).find(
    adm => adm?.username?.toLowerCase() === clean || 
           adm?.email?.toLowerCase() === clean || 
           adm?.staffId?.toLowerCase() === clean ||
           adm?.name?.toLowerCase() === clean
  );
  return found || null;
};

export const saveAdminProfile = (adminData) => {
  if (!adminData || (!adminData.email && !adminData.staffId && !adminData.username)) return adminData;
  const key = (adminData.username || adminData.email || adminData.staffId).trim().toLowerCase();
  const all = getStoredAdmins();

  const existing = all[key] || {};
  const updated = {
    ...existing,
    ...adminData,
    updatedAt: new Date().toISOString()
  };

  all[key] = updated;
  setJson(STORAGE_KEYS.ADMINS, all);

  return updated;
};

/* ==========================================================================
   3. RECRUITMENT DRIVES
   ========================================================================== */
export const getStoredDrives = () => {
  return getJson(STORAGE_KEYS.DRIVES, []);
};

export const saveDrive = (newDrive) => {
  if (!newDrive) return [];
  const drives = getStoredDrives();
  const updated = [newDrive, ...drives.filter(d => d.id !== newDrive.id)];
  setJson(STORAGE_KEYS.DRIVES, updated);

  return updated;
};

export const deleteDrive = (driveId) => {
  const drives = getStoredDrives();
  const updated = drives.filter(d => d.id !== driveId);
  setJson(STORAGE_KEYS.DRIVES, updated);
  return updated;
};

/* ==========================================================================
   4. STUDENT RESUMES (Keyed by Student USN)
   ========================================================================== */
export const getStoredResumes = (usn) => {
  if (!usn) return [];
  const normalized = usn.trim().toUpperCase();
  const all = getJson(STORAGE_KEYS.RESUMES, {});
  return all[normalized] || [];
};

export const saveResumeForStudent = (usn, resumeData) => {
  if (!usn || !resumeData) return [];
  const normalized = usn.trim().toUpperCase();
  const all = getJson(STORAGE_KEYS.RESUMES, {});
  const userResumes = all[normalized] || [];

  let updatedList;
  if (resumeData.isDefault) {
    updatedList = [
      ...userResumes.map(r => ({ ...r, isDefault: false })),
      resumeData
    ];
  } else {
    updatedList = [...userResumes, resumeData];
  }

  all[normalized] = updatedList;
  setJson(STORAGE_KEYS.RESUMES, all);

  return updatedList;
};

export const setDefaultResumeForStudent = (usn, resumeId) => {
  if (!usn || !resumeId) return [];
  const normalized = usn.trim().toUpperCase();
  const all = getJson(STORAGE_KEYS.RESUMES, {});
  const userResumes = all[normalized] || [];

  const updatedList = userResumes.map(r => ({
    ...r,
    isDefault: r.id === resumeId
  }));

  all[normalized] = updatedList;
  setJson(STORAGE_KEYS.RESUMES, all);
  return updatedList;
};

export const deleteResumeForStudent = (usn, resumeId) => {
  if (!usn || !resumeId) return [];
  const normalized = usn.trim().toUpperCase();
  const all = getJson(STORAGE_KEYS.RESUMES, {});
  const userResumes = all[normalized] || [];

  const removed = userResumes.find(r => r.id === resumeId);
  let updatedList = userResumes.filter(r => r.id !== resumeId);

  if (removed?.isDefault && updatedList.length > 0 && !updatedList.some(r => r.isDefault)) {
    updatedList = updatedList.map((r, idx) => ({ ...r, isDefault: idx === 0 }));
  }

  all[normalized] = updatedList;
  setJson(STORAGE_KEYS.RESUMES, all);

  return updatedList;
};

/* ==========================================================================
   5. APPLICATIONS & OPT-OUTS
   ========================================================================== */
export const getStoredApplications = () => {
  return getJson(STORAGE_KEYS.APPLICATIONS, []);
};

export const saveApplication = (applicationData) => {
  if (!applicationData) return [];
  const applications = getStoredApplications();

  // Deduplicate on (driveId + usn)
  const clean = applications.filter(
    a => !(a.driveId === applicationData.driveId && a.usn === applicationData.usn)
  );

  const updated = [applicationData, ...clean];
  setJson(STORAGE_KEYS.APPLICATIONS, updated);

  return updated;
};

export const removeApplication = (driveId, usn) => {
  const applications = getStoredApplications();
  const updated = applications.filter(
    a => !(a.driveId === driveId && a.usn === usn)
  );
  setJson(STORAGE_KEYS.APPLICATIONS, updated);
  return updated;
};

export const updateApplicationStatuses = (driveId, studentUsns, newStatus) => {
  const applications = getStoredApplications();
  const updated = applications.map(app => {
    if (app.driveId === driveId && studentUsns.includes(app.usn)) {
      const stageName = newStatus.replace('Shortlisted for ', '');
      const newHistory = [
        ...(app.history || []),
        {
          stage: newStatus,
          date: 'Just now',
          note: `Advanced to ${stageName}`
        }
      ];

      return {
        ...app,
        status: newStatus,
        roundStage: stageName,
        history: newHistory
      };
    }
    return app;
  });

  setJson(STORAGE_KEYS.APPLICATIONS, updated);
  return updated;
};

/* ==========================================================================
   6. ACTIVE AUTH SESSION
   ========================================================================== */
export const getActiveSession = () => {
  return getJson(STORAGE_KEYS.AUTH_SESSION, null);
};

export const setActiveSession = (role, user) => {
  if (!role || !user) {
    setJson(STORAGE_KEYS.AUTH_SESSION, null);
    return;
  }
  setJson(STORAGE_KEYS.AUTH_SESSION, {
    role,
    user,
    timestamp: new Date().toISOString()
  });
};

export const clearActiveSession = () => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEYS.AUTH_SESSION);
  } catch (e) {
    console.warn('Failed to clear active session:', e);
  }
};

/* ==========================================================================
   7. WHATSAPP REMINDERS & WEBHOOK CONFIG
   ========================================================================== */
export const getStoredWhatsAppReminders = () => {
  return getJson(STORAGE_KEYS.WHATSAPP_REMINDERS, {});
};

export const saveWhatsAppReminder = (driveId, usn, reminderRecord) => {
  if (!driveId || !usn || !reminderRecord) return getStoredWhatsAppReminders();
  const normalizedUsn = usn.trim().toUpperCase();
  const key = `${driveId}::${normalizedUsn}`;
  const all = getStoredWhatsAppReminders();

  const updatedRecord = {
    ...all[key],
    ...reminderRecord,
    id: key,
    driveId,
    usn: normalizedUsn,
    updatedAt: new Date().toISOString()
  };

  const updatedAll = {
    ...all,
    [key]: updatedRecord
  };

  setJson(STORAGE_KEYS.WHATSAPP_REMINDERS, updatedAll);

  return updatedAll;
};

export const getWhatsAppConfig = () => {
  const stored = getJson(STORAGE_KEYS.WHATSAPP_CONFIG, null);
  return {
    webhookUrl: stored?.webhookUrl || import.meta.env.VITE_WHATSAPP_WEBHOOK_URL || '',
    authToken: stored?.authToken || import.meta.env.VITE_WHATSAPP_AUTH_TOKEN || ''
  };
};

export const saveWhatsAppConfig = (config) => {
  const clean = {
    webhookUrl: (config?.webhookUrl || '').trim(),
    authToken: (config?.authToken || '').trim(),
    updatedAt: new Date().toISOString()
  };
  setJson(STORAGE_KEYS.WHATSAPP_CONFIG, clean);
  return clean;
};
