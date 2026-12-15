import React, { useState } from 'react';
import { 
  ShieldCheck, 
  UserCheck, 
  Lock, 
  Mail, 
  Hash, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  AlertCircle,
  CheckCircle2,
  User 
} from 'lucide-react';
import { 
  authenticateStudent, 
  registerStudent, 
  authenticateAdmin, 
  registerAdmin,
  getRememberedCredentials,
  setRememberedCredentials
} from '../utils/storage';

export default function AuthPage({ onLoginSuccess }) {
  const [portal, setPortal] = useState('student'); // 'student' or 'admin'
  const [mode, setMode] = useState('login'); // 'login' or 'register'
  const [showPassword, setShowPassword] = useState(false);

  // Student Login Fields
  const savedStudentCreds = getRememberedCredentials('student');
  const [studentLoginId, setStudentLoginId] = useState(() => savedStudentCreds.identifier);
  const [studentPassword, setStudentPassword] = useState(() => savedStudentCreds.password);
  const [rememberStudent, setRememberStudent] = useState(() => Boolean(savedStudentCreds.identifier));

  // Student Register Fields
  const [studentRegName, setStudentRegName] = useState('');
  const [studentRegUsn, setStudentRegUsn] = useState('');
  const [studentRegBranch, setStudentRegBranch] = useState('ISE');
  const [studentRegEmail, setStudentRegEmail] = useState('');
  const [studentRegPassword, setStudentRegPassword] = useState('');

  // Admin Login Fields
  const savedAdminCreds = getRememberedCredentials('admin');
  const [adminLoginId, setAdminLoginId] = useState(() => savedAdminCreds.identifier);
  const [adminPassword, setAdminPassword] = useState(() => savedAdminCreds.password);
  const [rememberAdmin, setRememberAdmin] = useState(() => Boolean(savedAdminCreds.identifier));

  // Admin Register Fields
  const [adminRegName, setAdminRegName] = useState('');
  const [adminRegRole, setAdminRegRole] = useState('Placement Coordinator');
  const [adminRegStaffId, setAdminRegStaffId] = useState('');
  const [adminRegEmail, setAdminRegEmail] = useState('');
  const [adminRegAuthCode, setAdminRegAuthCode] = useState('');
  const [adminRegPassword, setAdminRegPassword] = useState('');

  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const USN_REGEX = /^1RR\d{2}[A-Z]{2}\d{3}$/i;

  const handleStudentSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setIsSubmitting(true);

    try {
      if (mode === 'login') {
        const enteredUsn = studentLoginId.trim().toUpperCase();
        if (!enteredUsn || !studentPassword.trim()) {
          setErrorMessage('Please enter both your USN and Password.');
          return;
        }

        const loggedInStudent = await authenticateStudent(enteredUsn, studentPassword);
        setRememberedCredentials('student', enteredUsn, studentPassword, rememberStudent);
        onLoginSuccess('student', loggedInStudent);
      } else {
        const trimmedName = studentRegName.trim();
        const normalizedUsn = studentRegUsn.trim().toUpperCase();
        const trimmedEmail = studentRegEmail.trim().toLowerCase();

        if (
          !trimmedName ||
          !normalizedUsn ||
          !trimmedEmail ||
          !studentRegBranch ||
          !studentRegPassword
        ) {
          setErrorMessage('Please fill in all required registration fields (Full Name, USN, Branch, Email, Password).');
          return;
        }

        if (!USN_REGEX.test(normalizedUsn)) {
          setErrorMessage('Invalid USN format. Expected format like 1RR24IS071 (1RR<Year><2-letter Branch><3-digit RollNo>).');
          return;
        }

        if (studentRegPassword.length < 6) {
          setErrorMessage('Password must be at least 6 characters long.');
          return;
        }

        await registerStudent(
          {
            name: trimmedName,
            usn: normalizedUsn,
            branch: studentRegBranch,
            cgpa: null,
            activeBacklogs: 0,
            email: trimmedEmail
          },
          studentRegPassword
        );

        setStudentLoginId(normalizedUsn);
        setStudentPassword('');
        setStudentRegPassword('');
        setMode('login');
        setSuccessMessage('Registration successful! Please sign in with your USN and password.');
      }
    } catch (err) {
      setErrorMessage(err?.message || 'Authentication failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setIsSubmitting(true);

    try {
      if (mode === 'login') {
        const cleanId = adminLoginId.trim();
        if (!cleanId || !adminPassword.trim()) {
          setErrorMessage('Please enter your Admin ID and Password.');
          return;
        }

        const loggedInAdmin = await authenticateAdmin(cleanId, adminPassword);
        setRememberedCredentials('admin', cleanId, adminPassword, rememberAdmin);
        onLoginSuccess('coordinator', loggedInAdmin);
      } else {
        if (!adminRegName.trim() || !adminRegEmail.trim() || !adminRegPassword) {
          setErrorMessage('Please complete all admin registration fields.');
          return;
        }

        if (adminRegPassword.length < 6) {
          setErrorMessage('Password must be at least 6 characters long.');
          return;
        }

        const registeredAdmin = await registerAdmin(
          {
            name: adminRegName.trim(),
            role: adminRegRole || 'Placement Coordinator',
            staffId: adminRegStaffId
              ? adminRegStaffId.trim().toUpperCase()
              : `STAFF-${Date.now().toString().slice(-4)}`,
            email: adminRegEmail.trim().toLowerCase(),
            department: 'Department of Training & Placement'
          },
          adminRegPassword
        );

        setAdminLoginId(registeredAdmin.adminId);
        setAdminPassword('');
        setAdminRegPassword('');
        setMode('login');
        setSuccessMessage(`Admin account (${registeredAdmin.adminId}) created! Please sign in.`);
      }
    } catch (err) {
      setErrorMessage(err?.message || 'Admin authentication failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-sand flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      
      {/* College Placement Crest & Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-6">
        <img
          src="/rrce-logo.png"
          alt="RajaRajeswari College of Engineering Logo"
          className="h-16 w-auto object-contain mx-auto drop-shadow-sm mb-3"
        />
        <h1 className="text-xl sm:text-2xl font-bold text-charcoal tracking-tight">
          RajaRajeswari College of Engineering
        </h1>
        <p className="text-xs text-charcoal-500 mt-0.5">
          Department of Training & Placement • Bengaluru
        </p>
      </div>

      {/* Main Container */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-surface rounded-2xl border border-border-subtle shadow-card p-6 sm:p-7 space-y-5">
          
          {/* Portal Switcher (Student vs Faculty/Admin) */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-sand-100 rounded-xl border border-border-subtle">
            <button
              type="button"
              onClick={() => {
                setPortal('student');
                setErrorMessage('');
                setSuccessMessage('');
              }}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                portal === 'student'
                  ? 'bg-surface text-charcoal shadow-subtle'
                  : 'text-charcoal-500 hover:text-charcoal'
              }`}
            >
              <UserCheck className="w-3.5 h-3.5 text-sage-600" />
              <span>Student Portal</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPortal('admin');
                setErrorMessage('');
                setSuccessMessage('');
              }}
              className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                portal === 'admin'
                  ? 'bg-surface text-charcoal shadow-subtle'
                  : 'text-charcoal-500 hover:text-charcoal'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-sage-600" />
              <span>Admin Portal</span>
            </button>
          </div>

          {/* Mode Switcher: Login vs Register */}
          <div className="flex items-center justify-between pb-3 border-b border-border-subtle">
            <div>
              <h2 className="font-bold text-sm sm:text-base text-charcoal">
                {portal === 'student'
                  ? mode === 'login' ? 'Student Sign In' : 'Register as Student'
                  : mode === 'login' ? 'Admin Sign In' : 'Admin Registration'}
              </h2>
              <p className="text-[11px] text-charcoal-500">
                {portal === 'student'
                  ? 'View upcoming company drives & manage resumes'
                  : 'Manage college placements & shortlist rounds'}
              </p>
            </div>

            <div className="inline-flex p-0.5 bg-sand-100 rounded-lg border border-border-subtle text-[11px]">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMessage('');
                  setSuccessMessage('');
                }}
                className={`px-2.5 py-1 rounded font-semibold transition-all ${
                  mode === 'login' ? 'bg-surface text-charcoal shadow-subtle' : 'text-charcoal-500'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMessage('');
                  setSuccessMessage('');
                }}
                className={`px-2.5 py-1 rounded font-semibold transition-all ${
                  mode === 'register' ? 'bg-surface text-charcoal shadow-subtle' : 'text-charcoal-500'
                }`}
              >
                Register
              </button>
            </div>
          </div>

          {/* Success Message */}
          {successMessage && (
            <div className="p-2.5 rounded-lg bg-sage-50 border border-sage-200 text-sage-800 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-sage-600 flex-shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          {/* Error Message */}
          {errorMessage && (
            <div className="p-2.5 rounded-lg bg-clay-50 border border-clay-200 text-clay-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-clay-600 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Student Portal Forms */}
          {portal === 'student' && (
            <form onSubmit={handleStudentSubmit} className="space-y-3.5 text-xs">
              
              {mode === 'login' ? (
                <>
                  <div>
                    <label className="block font-semibold text-charcoal mb-1">
                      University Seat Number (USN)
                    </label>
                    <div className="relative">
                      <Hash className="w-3.5 h-3.5 text-charcoal-400 absolute left-3 top-2.5 pointer-events-none" />
                      <input
                        type="text"
                        name="usn"
                        autoComplete="username"
                        required
                        placeholder="e.g. 1RR24IS071"
                        value={studentLoginId}
                        onChange={(e) => setStudentLoginId(e.target.value.toUpperCase())}
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs font-mono uppercase"
                      />
                    </div>
                    <p className="text-[10px] text-charcoal-400 mt-1">
                      Format: 1RR&lt;Year&gt;&lt;Branch&gt;&lt;RollNo&gt; (e.g. 1RR24IS071)
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-semibold text-charcoal">Password</label>
                      <button type="button" className="text-[11px] text-sage-800 hover:underline">
                        Forgot?
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-3.5 h-3.5 text-charcoal-400 absolute left-3 top-2.5 pointer-events-none" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        autoComplete="current-password"
                        required
                        value={studentPassword}
                        onChange={(e) => setStudentPassword(e.target.value)}
                        className="w-full pl-9 pr-10 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-charcoal-400 hover:text-charcoal"
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <label className="inline-flex items-center gap-2 cursor-pointer select-none text-xs text-charcoal-600">
                    <input
                      type="checkbox"
                      checked={rememberStudent}
                      onChange={(e) => setRememberStudent(e.target.checked)}
                      className="w-3.5 h-3.5 rounded border-border-subtle text-sage-600 focus:ring-sage-500"
                    />
                    <span>Remember me (save USN &amp; password on this device)</span>
                  </label>
                </>
              ) : (
                /* Registration Form */
                <>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-semibold text-charcoal mb-1">Full Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Rohan Sharma"
                        value={studentRegName}
                        onChange={(e) => setStudentRegName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-charcoal mb-1">USN *</label>
                      <input
                        type="text"
                        name="usn"
                        autoComplete="username"
                        required
                        placeholder="e.g. 1RR24IS071"
                        value={studentRegUsn}
                        onChange={(e) => setStudentRegUsn(e.target.value.toUpperCase())}
                        className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 text-xs font-mono uppercase"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-charcoal mb-1">Branch *</label>
                    <select
                      value={studentRegBranch}
                      onChange={(e) => setStudentRegBranch(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 text-xs font-medium"
                    >
                      <option value="ISE">ISE</option>
                      <option value="CSE">CSE</option>
                      <option value="ECE">ECE</option>
                      <option value="AI&DS">AI&DS</option>
                      <option value="EEE">EEE</option>
                      <option value="Civil">Civil</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-charcoal mb-1">College Email *</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. rohan.s@rrce.org"
                      value={studentRegEmail}
                      onChange={(e) => setStudentRegEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-charcoal mb-1">Create Password *</label>
                    <input
                      type="password"
                      required
                      placeholder="At least 6 characters"
                      value={studentRegPassword}
                      onChange={(e) => setStudentRegPassword(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 text-xs"
                    />
                  </div>
                </>
              )}

              <div className="pt-1">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 rounded-xl bg-sage-600 hover:bg-sage-700 disabled:opacity-60 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-subtle transition-all"
                >
                  <span>{isSubmitting ? 'Please wait...' : mode === 'login' ? 'Sign In to Portal' : 'Register for Placements'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </form>
          )}

          {/* Admin Forms */}
          {portal === 'admin' && (
            <form onSubmit={handleAdminSubmit} className="space-y-3.5 text-xs">
              
              {mode === 'login' ? (
                <>
                  <div>
                    <label className="block font-semibold text-charcoal mb-1">
                      Admin ID
                    </label>
                    <div className="relative">
                      <User className="w-3.5 h-3.5 text-charcoal-400 absolute left-3 top-2.5 pointer-events-none" />
                      <input
                        type="text"
                        name="adminId"
                        autoComplete="username"
                        required
                        placeholder="e.g. RRCE-ADMIN"
                        value={adminLoginId}
                        onChange={(e) => setAdminLoginId(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-charcoal mb-1">
                      Admin Password
                    </label>
                    <div className="relative">
                      <Lock className="w-3.5 h-3.5 text-charcoal-400 absolute left-3 top-2.5 pointer-events-none" />
                      <input
                        type={showPassword ? 'text' : 'password'}
                        name="adminPassword"
                        autoComplete="current-password"
                        required
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        className="w-full pl-9 pr-10 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-charcoal-400 hover:text-charcoal"
                      >
                        {showPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  <label className="inline-flex items-center gap-2 cursor-pointer select-none text-xs text-charcoal-600">
                    <input
                      type="checkbox"
                      checked={rememberAdmin}
                      onChange={(e) => setRememberAdmin(e.target.checked)}
                      className="w-3.5 h-3.5 rounded border-border-subtle text-sage-600 focus:ring-sage-500"
                    />
                    <span>Remember me (save Admin ID &amp; password on this device)</span>
                  </label>
                </>
              ) : (
                /* Admin Register Form */
                <>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block font-semibold text-charcoal mb-1">Faculty Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Dr. K. Sharma"
                        value={adminRegName}
                        onChange={(e) => setAdminRegName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 text-xs"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-charcoal mb-1">Staff ID</label>
                      <input
                        type="text"
                        placeholder="EMP-8041"
                        value={adminRegStaffId}
                        onChange={(e) => setAdminRegStaffId(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 text-xs font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-charcoal mb-1">Role / Designation *</label>
                    <select
                      value={adminRegRole}
                      onChange={(e) => setAdminRegRole(e.target.value)}
                      className="w-full px-2.5 py-2 rounded-xl border border-border-subtle bg-sand-50 text-xs font-medium"
                    >
                      <option value="Chief Placement Officer">Chief Placement Officer</option>
                      <option value="Assistant Placement Director">Assistant Placement Director</option>
                      <option value="Department Placement Lead - ISE">Department Placement Lead - ISE</option>
                      <option value="Department Placement Lead - CSE">Department Placement Lead - CSE</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-charcoal mb-1">Official Email *</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. k.sharma@msrit.edu"
                      value={adminRegEmail}
                      onChange={(e) => setAdminRegEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 text-xs"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-charcoal mb-1">Create Password *</label>
                    <input
                      type="password"
                      required
                      value={adminRegPassword}
                      onChange={(e) => setAdminRegPassword(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 text-xs"
                    />
                  </div>
                </>
              )}

              <div className="pt-1">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 px-4 rounded-xl bg-sage-600 hover:bg-sage-700 disabled:opacity-60 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-subtle transition-all"
                >
                  <span>{isSubmitting ? 'Please wait...' : mode === 'login' ? 'Sign In to Admin Portal' : 'Complete Setup & Register'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

            </form>
          )}

          <div className="pt-2 text-center text-[11px] text-charcoal-400">
            For support or account queries, contact Admin Portal Office (Ground Floor, Admin Block)
          </div>

        </div>
      </div>
    </div>
  );
}
