// Centralized Supabase Persistent Storage for CampusCadence Placement Portal
import bcrypt from 'bcryptjs';
import { supabase } from '../lib/supabaseClient';

const BRANCH_FULL_NAMES = {
  ISE: 'Information Science & Engineering',
  CSE: 'Computer Science & Engineering',
  ECE: 'Electronics & Communication Engineering',
  'AI&DS': 'Artificial Intelligence & Data Science',
  EEE: 'Electrical & Electronics Engineering',
  Mech: 'Mechanical Engineering',
  Civil: 'Civil Engineering'
};

export const hashPassword = async (password) => {
  return bcrypt.hash(String(password || ''), 10);
};

export const verifyPassword = async (password, storedHash) => {
  if (!storedHash) return false;
  if (storedHash.startsWith('$2a$') || storedHash.startsWith('$2b$') || storedHash.startsWith('$2y$')) {
    return bcrypt.compare(String(password || ''), storedHash);
  }
  // Fallback for legacy SHA-256 hex hashes
  const data = new TextEncoder().encode(String(password || ''));
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const shaHex = Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return shaHex === storedHash;
};

const mapStudentFromDb = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    usn: row.usn,
    name: row.full_name || '',
    full_name: row.full_name || '',
    email: row.email || '',
    branch: row.branch || 'ISE',
    branchFullName: BRANCH_FULL_NAMES[row.branch] || row.branch || '',
    cgpa: row.cgpa !== null && row.cgpa !== undefined ? Number(row.cgpa) : '',
    activeBacklogs: row.active_backlogs ?? 0,
    phone: row.phone || '',
    semester: row.semester || '7th Semester',
    tenthPercentage: row.tenth_percentage ?? '',
    twelfthPercentage: row.twelfth_percentage ?? '',
    gender: row.gender || 'Male',
    dob: row.dob || '',
    aadharNumber: row.aadhar_number || '',
    passportNumber: row.passport_number || '',
    verified: true,
    needsNameSetup: !row.full_name || row.full_name.trim() === '' || row.full_name === row.usn,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
};

const mapAdminFromDb = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    adminId: row.admin_id,
    staffId: row.admin_id,
    username: row.admin_id,
    name: row.name,
    email: row.email || '',
    role: row.role || 'Placement Coordinator',
    department: row.department || 'Department of Training & Placement',
    createdAt: row.created_at
  };
};

const mapDriveFromDb = (row) => {
  if (!row) return null;
  const companyName = row.company_name || 'Company';
  const initials = companyName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return {
    id: row.id,
    companyName,
    companyLogoInitials: initials || 'CO',
    role: row.role || '',
    package: row.package_lpa || '',
    packageNumeric: parseFloat(row.package_lpa) || 0,
    minCgpa: row.min_cgpa !== null && row.min_cgpa !== undefined ? Number(row.min_cgpa) : 0,
    maxBacklogs: row.max_backlogs ?? 0,
    allowedBranches: Array.isArray(row.allowed_branches) ? row.allowed_branches : [],
    deadline: row.deadline || '',
    location: row.location || 'Bengaluru',
    jobType: row.job_type || 'Full-time',
    description: row.description || '',
    rounds: Array.isArray(row.rounds) ? row.rounds : [],
    createdAt: row.created_at
  };
};

const mapResumeFromDb = (row) => {
  if (!row) return null;
  const tagsFromStructured = row.structured_data?.skills;
  return {
    id: row.id,
    studentUsn: row.student_usn,
    name: row.file_name,
    fileName: row.file_name,
    fileUrl: row.file_url || '',
    tag: row.tag || 'Tech',
    tags: Array.isArray(tagsFromStructured) && tagsFromStructured.length > 0
      ? tagsFromStructured
      : [row.tag || 'Tech'],
    isDefault: Boolean(row.is_default),
    source: row.source || 'uploaded',
    structuredData: row.structured_data || null,
    uploadDate: row.created_at ? new Date(row.created_at).toLocaleDateString() : 'Just now',
    createdAt: row.created_at
  };
};

const mapApplicationFromDb = (row) => {
  if (!row) return null;
  const isOptOut = row.status === 'Opted-Out' || row.status === 'Opted Out';
  const joinedStudent = row.students || null;
  const joinedDrive = row.drives || null;
  const joinedResume = row.resumes || null;

  return {
    id: row.id,
    driveId: row.drive_id,
    companyName: joinedDrive?.company_name || 'Company',
    studentId: joinedStudent?.id || undefined,
    studentName: joinedStudent?.full_name || row.student_usn,
    usn: row.student_usn,
    studentUsn: row.student_usn,
    branch: joinedStudent?.branch || '',
    cgpa: joinedStudent?.cgpa !== null && joinedStudent?.cgpa !== undefined ? Number(joinedStudent.cgpa) : '',
    backlogs: joinedStudent?.active_backlogs ?? 0,
    email: joinedStudent?.email || '',
    phone: joinedStudent?.phone || '',
    status: isOptOut ? 'Opted Out' : row.status,
    type: isOptOut ? 'opt_out' : 'applied',
    attachedResumeId: row.resume_id || null,
    attachedResumeName: joinedResume?.file_name || 'Resume.pdf',
    optOutReason: row.opt_out_reason || '',
    optOutRemarks: row.opt_out_remarks || '',
    roundStage: row.current_round || (isOptOut ? 'N/A' : 'Applied'),
    history: Array.isArray(row.history) ? row.history : [],
    appliedDate: row.updated_at ? new Date(row.updated_at).toLocaleDateString() : 'Just now',
    updatedAt: row.updated_at
  };
};

export const checkSupabaseConnection = async () => {
  try {
    const { error } = await supabase
      .from('drives')
      .select('id', { head: true, count: 'exact' });
    if (error) {
      return { connected: false, error: error.message };
    }
    return { connected: true, error: null };
  } catch (err) {
    return { connected: false, error: err?.message || 'Connection failed' };
  }
};

/* ==========================================================================
   1. STUDENT ACCOUNTS & PROFILES
   ========================================================================== */
export const getStoredStudents = async () => {
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching students:', error);
    return [];
  }
  return (data || []).map(mapStudentFromDb);
};

export const getStudentByUsn = async (usn) => {
  if (!usn) return null;
  const normalized = usn.trim().toUpperCase();
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('usn', normalized)
    .maybeSingle();

  if (error) {
    console.error('Error fetching student by USN:', error);
    return null;
  }
  return mapStudentFromDb(data);
};

export const authenticateStudent = async (usn, password) => {
  const normalized = (usn || '').trim().toUpperCase();
  const { data, error } = await supabase
    .from('students')
    .select('*')
    .eq('usn', normalized)
    .maybeSingle();

  if (error) {
    throw new Error(error.message || 'Failed to verify student credentials.');
  }
  if (!data) {
    throw new Error('Account not found. Please register first.');
  }

  const isMatch = await verifyPassword(password, data.password_hash);
  if (!isMatch) {
    throw new Error('Invalid credentials. Please check your USN and password.');
  }

  return mapStudentFromDb(data);
};

export const registerStudent = async (studentData, password) => {
  const normalizedUsn = (studentData.usn || '').trim().toUpperCase();
  const normalizedEmail = (studentData.email || '').trim().toLowerCase();

  // Check Supabase students table first for duplicate USN or Email
  const { data: existingRows, error: checkError } = await supabase
    .from('students')
    .select('usn, email')
    .or(`usn.eq.${normalizedUsn},email.eq.${normalizedEmail}`);

  if (checkError) {
    throw new Error(checkError.message || 'Failed to check existing student records.');
  }
  if (existingRows && existingRows.length > 0) {
    throw new Error('USN or Email already registered. Please sign in.');
  }

  const passwordHash = await hashPassword(password);

  const payload = {
    usn: normalizedUsn,
    full_name: (studentData.name || studentData.full_name || '').trim(),
    email: normalizedEmail,
    branch: studentData.branch || 'ISE',
    cgpa: studentData.cgpa !== '' && studentData.cgpa !== undefined && studentData.cgpa !== null ? Number(studentData.cgpa) : null,
    active_backlogs: Number(studentData.activeBacklogs ?? 0),
    password_hash: passwordHash
  };

  const { data, error } = await supabase
    .from('students')
    .insert(payload)
    .select('*')
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error('USN or Email already registered. Please sign in.');
    }
    if (error.code === '23514') {
      throw new Error('Invalid USN format. Expected format like 1RR24IS071.');
    }
    throw new Error(error.message || 'Failed to register student.');
  }

  return mapStudentFromDb(data);
};

export const saveStudentProfile = async (studentData) => {
  if (!studentData || !studentData.usn) return studentData;
  const normalizedUsn = studentData.usn.trim().toUpperCase();

  const payload = {
    full_name: (studentData.name || studentData.full_name || '').trim(),
    email: (studentData.email || '').trim().toLowerCase(),
    branch: studentData.branch || 'ISE',
    cgpa: studentData.cgpa !== '' && studentData.cgpa !== undefined && studentData.cgpa !== null ? Number(studentData.cgpa) : null,
    active_backlogs: Number(studentData.activeBacklogs ?? 0)
  };

  const { data, error } = await supabase
    .from('students')
    .update(payload)
    .eq('usn', normalizedUsn)
    .select('*')
    .single();

  if (error) {
    throw new Error(error.message || 'Failed to update student profile.');
  }

  return mapStudentFromDb(data);
};

/* ==========================================================================
   2. COORDINATOR / ADMIN ACCOUNTS
   ========================================================================== */
export const authenticateAdmin = async (identifier, password) => {
  const clean = (identifier || '').trim();
  const { data, error } = await supabase
    .from('admins')
    .select('*')
    .ilike('admin_id', clean)
    .maybeSingle();

  if (error) {
    throw new Error(error.message || 'Failed to verify admin credentials.');
  }
  if (!data) {
    throw new Error('Account not found. Please register first.');
  }

  const isMatch = await verifyPassword(password, data.password_hash);
  if (!isMatch) {
    throw new Error('Invalid credentials. Please check your Admin ID and password.');
  }

  return mapAdminFromDb(data);
};

export const registerAdmin = async (adminData, password) => {
  const adminId = (adminData.staffId || adminData.adminId || '').trim().toUpperCase();

  const { data: existingAdmin, error: checkError } = await supabase
    .from('admins')
    .select('admin_id')
    .ilike('admin_id', adminId)
    .maybeSingle();

  if (checkError) {
    throw new Error(checkError.message || 'Failed to check existing admin records.');
  }
  if (existingAdmin) {
    throw new Error('An admin with this Admin ID already exists. Please sign in.');
  }

  const passwordHash = await hashPassword(password);

  const payload = {
    admin_id: adminId,
    name: (adminData.name || '').trim(),
    password_hash: passwordHash
  };

  const { data, error } = await supabase
    .from('admins')
    .insert(payload)
    .select('*')
    .single();

  if (error) {
    if (error.code === '23505') {
      throw new Error('An admin with this Staff/Admin ID already exists.');
    }
    throw new Error(error.message || 'Failed to register admin.');
  }

  return mapAdminFromDb(data);
};

/* ==========================================================================
   3. RECRUITMENT DRIVES
   ========================================================================== */
export const getStoredDrives = async () => {
  const { data, error } = await supabase
    .from('drives')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching drives:', error);
    return [];
  }
  return (data || []).map(mapDriveFromDb);
};

export const saveDrive = async (newDrive) => {
  if (!newDrive) return getStoredDrives();

  const payload = {
    company_name: newDrive.companyName,
    role: newDrive.role,
    package_lpa: newDrive.package || '',
    min_cgpa: Number(newDrive.minCgpa ?? 0),
    max_backlogs: Number(newDrive.maxBacklogs ?? 0),
    allowed_branches: Array.isArray(newDrive.allowedBranches) ? newDrive.allowedBranches : [],
    deadline: newDrive.deadline || null
  };

  const { error } = await supabase.from('drives').insert(payload);
  if (error) {
    throw new Error(error.message || 'Failed to save recruitment drive.');
  }
  return getStoredDrives();
};

export const deleteDrive = async (driveId) => {
  const { error } = await supabase.from('drives').delete().eq('id', driveId);
  if (error) {
    throw new Error(error.message || 'Failed to delete drive.');
  }
  return getStoredDrives();
};

/* ==========================================================================
   4. STUDENT RESUMES (Keyed by Student USN)
   ========================================================================== */
export const getStoredResumes = async (usn) => {
  if (!usn) return [];
  const normalized = usn.trim().toUpperCase();
  const { data, error } = await supabase
    .from('resumes')
    .select('*')
    .eq('student_usn', normalized);

  if (error) {
    console.error('Error fetching resumes:', error);
    return [];
  }
  return (data || []).map(mapResumeFromDb);
};

export const saveResumeForStudent = async (usn, resumeData) => {
  if (!usn || !resumeData) return [];
  const normalized = usn.trim().toUpperCase();

  const primaryTag = Array.isArray(resumeData.tags) && resumeData.tags.length > 0
    ? resumeData.tags[0]
    : (resumeData.tag || 'Tech');

  let resolvedFileUrl = resumeData.fileUrl || resumeData.fileDataUrl || '';
  if (resumeData.rawFile) {
    try {
      const safeName = (resumeData.name || 'Resume.pdf').replace(/[^a-zA-Z0-9._-]/g, '_');
      const storagePath = `${normalized}/${Date.now()}_${safeName}`;
      const { error: uploadError } = await supabase.storage
        .from('resumes')
        .upload(storagePath, resumeData.rawFile, { upsert: true });

      if (!uploadError) {
        const { data: publicUrlData } = supabase.storage
          .from('resumes')
          .getPublicUrl(storagePath);
        if (publicUrlData?.publicUrl) {
          resolvedFileUrl = publicUrlData.publicUrl;
        }
      }
    } catch (storageErr) {
      console.warn('Supabase Storage upload skipped, saving metadata only:', storageErr);
    }
  }

  const payload = {
    student_usn: normalized,
    tag: primaryTag,
    file_name: resumeData.name || resumeData.fileName || 'Resume.pdf',
    file_url: resolvedFileUrl
  };

  const { error } = await supabase.from('resumes').insert(payload);
  if (error) {
    throw new Error(error.message || 'Failed to save resume.');
  }
  return getStoredResumes(normalized);
};

export const setDefaultResumeForStudent = async (usn, resumeId) => {
  if (!usn || !resumeId) return [];
  const normalized = usn.trim().toUpperCase();
  const list = await getStoredResumes(normalized);
  return list.map((r) => ({
    ...r,
    isDefault: r.id === resumeId
  }));
};

export const deleteResumeForStudent = async (usn, resumeId) => {
  if (!usn || !resumeId) return [];
  const normalized = usn.trim().toUpperCase();

  const { error } = await supabase
    .from('resumes')
    .delete()
    .eq('id', resumeId)
    .eq('student_usn', normalized);

  if (error) {
    throw new Error(error.message || 'Failed to delete resume.');
  }

  return getStoredResumes(normalized);
};

/* ==========================================================================
   5. APPLICATIONS & OPT-OUTS
   ========================================================================== */
export const getStoredApplications = async () => {
  const { data, error } = await supabase
    .from('applications')
    .select(`
      *,
      students:student_usn (id, usn, full_name, email, branch, cgpa, active_backlogs),
      drives:drive_id (id, company_name, role),
      resumes:resume_id (id, file_name, tag, file_url)
    `)
    .order('updated_at', { ascending: false });

  if (error) {
    console.error('Error fetching applications:', error);
    return [];
  }
  return (data || []).map(mapApplicationFromDb);
};

export const saveApplication = async (applicationData) => {
  if (!applicationData) return getStoredApplications();

  const isOptOut = applicationData.type === 'opt_out' || applicationData.status === 'Opted Out' || applicationData.status === 'Opted-Out';
  const normalizedUsn = (applicationData.usn || '').trim().toUpperCase();
  const payload = {
    drive_id: applicationData.driveId,
    student_usn: normalizedUsn,
    status: isOptOut ? 'Opted-Out' : (applicationData.status || 'Applied'),
    resume_id: isOptOut ? null : (applicationData.attachedResumeId || null),
    opt_out_reason: isOptOut ? (applicationData.optOutReason || null) : null,
    current_round: applicationData.roundStage || (isOptOut ? 'N/A' : 'Applied'),
    updated_at: new Date().toISOString()
  };

  const { data: existing } = await supabase
    .from('applications')
    .select('id')
    .eq('drive_id', applicationData.driveId)
    .eq('student_usn', normalizedUsn)
    .maybeSingle();

  const { error } = existing
    ? await supabase.from('applications').update(payload).eq('id', existing.id)
    : await supabase.from('applications').insert(payload);

  if (error) {
    throw new Error(error.message || 'Failed to save application.');
  }
  return getStoredApplications();
};

export const removeApplication = async (driveId, usn) => {
  const normalized = (usn || '').trim().toUpperCase();
  const { error } = await supabase
    .from('applications')
    .delete()
    .eq('drive_id', driveId)
    .eq('student_usn', normalized);

  if (error) {
    throw new Error(error.message || 'Failed to remove application.');
  }
  return getStoredApplications();
};

export const updateApplicationStatuses = async (driveId, studentUsns, newStatus) => {
  const normalizedUsns = (studentUsns || []).map((u) => u.trim().toUpperCase());
  const stageName = newStatus.replace('Shortlisted for ', '');

  const { data: existingRows, error: fetchError } = await supabase
    .from('applications')
    .select('*')
    .eq('drive_id', driveId)
    .in('student_usn', normalizedUsns);

  if (fetchError) {
    throw new Error(fetchError.message || 'Failed to fetch applications for round update.');
  }

  for (const row of existingRows || []) {
    const { error: updateError } = await supabase
      .from('applications')
      .update({
        status: newStatus,
        current_round: stageName,
        updated_at: new Date().toISOString()
      })
      .eq('id', row.id);

    if (updateError) {
      throw new Error(updateError.message || 'Failed to update application round status.');
    }
  }

  return getStoredApplications();
};

/* ==========================================================================
   6. SESSION PERSISTENCE & REMEMBER-ME IDENTIFIER HELPERS
   ========================================================================== */
const AUTH_SESSION_KEY = 'campus_cadence_auth_session';
const REMEMBER_STUDENT_KEY = 'campus_cadence_remember_student_usn';
const REMEMBER_ADMIN_KEY = 'campus_cadence_remember_admin_id';
const REMEMBER_STUDENT_CREDS_KEY = 'campus_cadence_remember_student_creds';
const REMEMBER_ADMIN_CREDS_KEY = 'campus_cadence_remember_admin_creds';

export const getPersistedSession = () => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(AUTH_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || !parsed.role || !parsed.user) return null;
    if (parsed.role !== 'student' && parsed.role !== 'coordinator') return null;
    return parsed;
  } catch {
    return null;
  }
};

export const savePersistedSession = (role, user) => {
  if (typeof window === 'undefined' || !role || !user) return;
  try {
    const identifier = role === 'student' ? user.usn : (user.adminId || user.staffId);
    window.localStorage.setItem(
      AUTH_SESSION_KEY,
      JSON.stringify({
        role,
        identifier,
        user,
        savedAt: new Date().toISOString()
      })
    );
  } catch (e) {
    console.warn('Failed to persist auth session:', e);
  }
};

export const clearPersistedSession = () => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(AUTH_SESSION_KEY);
  } catch (e) {
    console.warn('Failed to clear auth session:', e);
  }
};

export const getRememberedCredentials = (portal) => {
  if (typeof window === 'undefined') return { identifier: '', password: '' };
  try {
    const credsKey = portal === 'admin' ? REMEMBER_ADMIN_CREDS_KEY : REMEMBER_STUDENT_CREDS_KEY;
    const legacyKey = portal === 'admin' ? REMEMBER_ADMIN_KEY : REMEMBER_STUDENT_KEY;
    const raw = window.localStorage.getItem(credsKey);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        identifier: parsed?.identifier || '',
        password: parsed?.password ? atob(parsed.password) : ''
      };
    }
    return {
      identifier: window.localStorage.getItem(legacyKey) || '',
      password: ''
    };
  } catch {
    return { identifier: '', password: '' };
  }
};

export const setRememberedCredentials = (portal, identifier, password, remember) => {
  if (typeof window === 'undefined') return;
  try {
    const credsKey = portal === 'admin' ? REMEMBER_ADMIN_CREDS_KEY : REMEMBER_STUDENT_CREDS_KEY;
    const legacyKey = portal === 'admin' ? REMEMBER_ADMIN_KEY : REMEMBER_STUDENT_KEY;
    if (remember && identifier && identifier.trim()) {
      window.localStorage.setItem(
        credsKey,
        JSON.stringify({
          identifier: identifier.trim(),
          password: password ? btoa(password) : ''
        })
      );
      window.localStorage.setItem(legacyKey, identifier.trim());
    } else {
      window.localStorage.removeItem(credsKey);
      window.localStorage.removeItem(legacyKey);
    }
  } catch (e) {
    console.warn('Failed to update remembered credentials:', e);
  }
};

/* ==========================================================================
   7. WHATSAPP WEBHOOK CONFIG (Environment-backed)
   ========================================================================== */
export const getWhatsAppConfig = () => ({
  webhookUrl: import.meta.env.VITE_WHATSAPP_WEBHOOK_URL || '',
  authToken: import.meta.env.VITE_WHATSAPP_AUTH_TOKEN || ''
});
