import React, { useState } from 'react';
import { 
  GraduationCap, 
  ShieldCheck, 
  UserCheck, 
  Lock, 
  Mail, 
  Hash, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  AlertCircle,
  User 
} from 'lucide-react';
import { 
  getStudentByUsn, 
  saveStudentProfile, 
  getAdminByEmailOrId, 
  saveAdminProfile 
} from '../utils/storage';

export default function AuthPage({ onLoginSuccess }) {
  const [portal, setPortal] = useState('student'); // 'student' or 'admin'
  const [mode, setMode] = useState('login'); // 'login' or 'register'
  const [showPassword, setShowPassword] = useState(false);

  // Student Login Fields
  const [studentLoginId, setStudentLoginId] = useState('');
  const [studentPassword, setStudentPassword] = useState('');

  // Student Register Fields
  const [studentRegName, setStudentRegName] = useState('');
  const [studentRegUsn, setStudentRegUsn] = useState('');
  const [studentRegBranch, setStudentRegBranch] = useState('ISE');
  const [studentRegCgpa, setStudentRegCgpa] = useState('');
  const [studentRegBacklogs, setStudentRegBacklogs] = useState('0');
  const [studentRegEmail, setStudentRegEmail] = useState('');
  const [studentRegPassword, setStudentRegPassword] = useState('');

  // Admin Login Fields
  const [adminLoginId, setAdminLoginId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  // Admin Register Fields
  const [adminRegName, setAdminRegName] = useState('');
  const [adminRegRole, setAdminRegRole] = useState('Placement Coordinator');
  const [adminRegStaffId, setAdminRegStaffId] = useState('');
  const [adminRegEmail, setAdminRegEmail] = useState('');
  const [adminRegAuthCode, setAdminRegAuthCode] = useState('');
  const [adminRegPassword, setAdminRegPassword] = useState('');

  const [errorMessage, setErrorMessage] = useState('');

  const handleStudentSubmit = (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (mode === 'login') {
      const enteredUsn = studentLoginId.trim().toUpperCase();
      if (!enteredUsn || !studentPassword.trim()) {
        setErrorMessage('Please enter both your USN and Password.');
        return;
      }

      // Check if student profile is already saved in localStorage for this USN
      const existingStudent = getStudentByUsn(enteredUsn);

      if (existingStudent && existingStudent.name && existingStudent.name.trim() !== '' && existingStudent.name !== enteredUsn) {
        // Saved profile found with real name! Login directly without re-asking
        onLoginSuccess('student', existingStudent);
      } else {
        // First-time login for this USN or name not yet set
        let branchCode = 'ISE';
        let branchFullName = 'Information Science & Engineering';

        if (enteredUsn.includes('CS')) {
          branchCode = 'CSE';
          branchFullName = 'Computer Science & Engineering';
        } else if (enteredUsn.includes('IS')) {
          branchCode = 'ISE';
          branchFullName = 'Information Science & Engineering';
        } else if (enteredUsn.includes('EC')) {
          branchCode = 'ECE';
          branchFullName = 'Electronics & Communication Engineering';
        } else if (enteredUsn.includes('AI')) {
          branchCode = 'AI&DS';
          branchFullName = 'Artificial Intelligence & Data Science';
        } else if (enteredUsn.includes('EE')) {
          branchCode = 'EEE';
          branchFullName = 'Electrical & Electronics Engineering';
        } else if (enteredUsn.includes('ME')) {
          branchCode = 'Mech';
          branchFullName = 'Mechanical Engineering';
        } else if (enteredUsn.includes('CV')) {
          branchCode = 'Civil';
          branchFullName = 'Civil Engineering';
        }

        const newStudent = {
          id: existingStudent?.id || `std-${Date.now()}`,
          name: '', // Do NOT set to USN! User will enter their real name once
          usn: enteredUsn,
          branch: existingStudent?.branch || branchCode,
          branchFullName: existingStudent?.branchFullName || branchFullName,
          semester: existingStudent?.semester || '7th Semester',
          dob: existingStudent?.dob || '',
          phone: existingStudent?.phone || '',
          cgpa: existingStudent?.cgpa !== undefined ? existingStudent.cgpa : '',
          tenthPercentage: existingStudent?.tenthPercentage || '',
          twelfthPercentage: existingStudent?.twelfthPercentage || '',
          aadharNumber: existingStudent?.aadharNumber || '',
          passportNumber: existingStudent?.passportNumber || '',
          gender: existingStudent?.gender || 'Male',
          activeBacklogs: existingStudent?.activeBacklogs !== undefined ? existingStudent.activeBacklogs : 0,
          email: existingStudent?.email || `${enteredUsn.toLowerCase()}@rrce.org`,
          departmentRank: existingStudent?.departmentRank || 1,
          totalStudentsInBranch: 120,
          verified: true,
          needsNameSetup: true // Signals App to prompt for name once
        };

        saveStudentProfile(newStudent);
        onLoginSuccess('student', newStudent);
      }
    } else {
      if (!studentRegName || !studentRegUsn || !studentRegEmail || !studentRegPassword) {
        setErrorMessage('Please fill in all required registration fields.');
        return;
      }

      const branchFullNames = {
        ISE: 'Information Science & Engineering',
        CSE: 'Computer Science & Engineering',
        ECE: 'Electronics & Communication Engineering',
        'AI&DS': 'Artificial Intelligence & Data Science',
        EEE: 'Electrical & Electronics Engineering',
        Mech: 'Mechanical Engineering',
        Civil: 'Civil Engineering'
      };

      const normalizedUsn = studentRegUsn.trim().toUpperCase();

      const registeredStudent = {
        id: `std-${Date.now()}`,
        name: studentRegName.trim(),
        usn: normalizedUsn,
        branch: studentRegBranch,
        branchFullName: branchFullNames[studentRegBranch] || studentRegBranch,
        semester: '7th Semester',
        dob: '',
        phone: '',
        cgpa: parseFloat(studentRegCgpa) || '',
        tenthPercentage: '',
        twelfthPercentage: '',
        aadharNumber: '',
        passportNumber: '',
        gender: 'Male',
        activeBacklogs: parseInt(studentRegBacklogs) || 0,
        email: studentRegEmail.trim(),
        departmentRank: 1,
        totalStudentsInBranch: 120,
        verified: true,
        needsNameSetup: false
      };

      saveStudentProfile(registeredStudent);
      onLoginSuccess('student', registeredStudent);
    }
  };

  const handleAdminSubmit = (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (mode === 'login') {
      const cleanId = adminLoginId.trim();
      if (!cleanId || !adminPassword.trim()) {
        setErrorMessage('Please enter your Admin Username and Password.');
        return;
      }

      const existingAdmin = getAdminByEmailOrId(cleanId);
      if (existingAdmin) {
        onLoginSuccess('coordinator', existingAdmin);
      } else {
        const formattedName = cleanId.toLowerCase() === 'admin' 
          ? 'Admin Officer' 
          : cleanId.includes('@') ? cleanId.split('@')[0] : cleanId;
        const newAdmin = {
          id: `adm-${Date.now()}`,
          username: cleanId,
          name: formattedName,
          role: 'Placement Coordinator',
          staffId: cleanId.toUpperCase(),
          email: cleanId.includes('@') ? cleanId : `${cleanId.toLowerCase()}@rrce.org`,
          department: 'Department of Training & Placement'
        };
        saveAdminProfile(newAdmin);
        onLoginSuccess('coordinator', newAdmin);
      }
    } else {
      if (!adminRegName || !adminRegEmail || !adminRegPassword) {
        setErrorMessage('Please complete all admin registration fields.');
        return;
      }

      const registeredAdmin = {
        id: `adm-${Date.now()}`,
        name: adminRegName.trim(),
        role: adminRegRole || 'Placement Coordinator',
        staffId: adminRegStaffId ? adminRegStaffId.trim().toUpperCase() : `STAFF-${Date.now().toString().slice(-4)}`,
        email: adminRegEmail.trim().toLowerCase(),
        department: 'Department of Training & Placement'
      };

      saveAdminProfile(registeredAdmin);
      onLoginSuccess('coordinator', registeredAdmin);
    }
  };

  return (
    <div className="min-h-screen bg-sand flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      
      {/* College Placement Crest & Header */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center mb-6">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-sage-600 text-white shadow-subtle mb-3">
          <GraduationCap className="w-6 h-6" />
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-charcoal tracking-tight">
          RajaRajeswari College of Engineering (RRCE)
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
                }}
                className={`px-2.5 py-1 rounded font-semibold transition-all ${
                  mode === 'register' ? 'bg-surface text-charcoal shadow-subtle' : 'text-charcoal-500'
                }`}
              >
                Register
              </button>
            </div>
          </div>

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
                        required
                        placeholder="e.g. 1RR24IS071"
                        value={studentRegUsn}
                        onChange={(e) => setStudentRegUsn(e.target.value.toUpperCase())}
                        className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 text-xs font-mono uppercase"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block font-semibold text-charcoal mb-1">Branch *</label>
                      <select
                        value={studentRegBranch}
                        onChange={(e) => setStudentRegBranch(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-xl border border-border-subtle bg-sand-50 text-xs font-medium"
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
                      <label className="block font-semibold text-charcoal mb-1">CGPA *</label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="10"
                        required
                        value={studentRegCgpa}
                        onChange={(e) => setStudentRegCgpa(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 text-xs font-bold"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-charcoal mb-1">Backlogs</label>
                      <select
                        value={studentRegBacklogs}
                        onChange={(e) => setStudentRegBacklogs(e.target.value)}
                        className="w-full px-2 py-2 rounded-xl border border-border-subtle bg-sand-50 text-xs font-medium"
                      >
                        <option value="0">0 Clear</option>
                        <option value="1">1 Active</option>
                        <option value="2">2 Active</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-charcoal mb-1">College Email *</label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. rohan.s@msrit.edu"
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
                  className="w-full py-2.5 px-4 rounded-xl bg-sage-600 hover:bg-sage-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-subtle transition-all"
                >
                  <span>{mode === 'login' ? 'Sign In to Portal' : 'Register for Placements'}</span>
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
                      Admin Username
                    </label>
                    <div className="relative">
                      <User className="w-3.5 h-3.5 text-charcoal-400 absolute left-3 top-2.5 pointer-events-none" />
                      <input
                        type="text"
                        required
                        placeholder="e.g. admin"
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
                  className="w-full py-2.5 px-4 rounded-xl bg-sage-600 hover:bg-sage-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-subtle transition-all"
                >
                  <span>{mode === 'login' ? 'Sign In to Admin Portal' : 'Complete Setup & Sign In'}</span>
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
