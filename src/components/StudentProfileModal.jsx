import React, { useState, useEffect } from 'react';
import { 
  X, 
  User, 
  Hash, 
  Calendar, 
  Phone, 
  Mail, 
  Award, 
  BookOpen, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle, 
  Save, 
  FileCheck,
  CreditCard,
  Plane,
  Sparkles
} from 'lucide-react';

export default function StudentProfileModal({ 
  student, 
  isOpen, 
  onClose, 
  onSaveProfile 
}) {
  const [formData, setFormData] = useState({
    name: student?.name || '',
    usn: student?.usn || '',
    dob: student?.dob || '',
    phone: student?.phone || '',
    email: student?.email || '',
    branch: student?.branch || 'ISE',
    semester: student?.semester || '7th Semester',
    cgpa: student?.cgpa !== undefined ? student.cgpa : 8.4,
    tenthPercentage: student?.tenthPercentage || '',
    twelfthPercentage: student?.twelfthPercentage || '',
    aadharNumber: student?.aadharNumber || '',
    passportNumber: student?.passportNumber || '',
    gender: student?.gender || 'Male',
    activeBacklogs: student?.activeBacklogs !== undefined ? student.activeBacklogs : 0,
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  useEffect(() => {
    if (student) {
      setFormData({
        name: student.name || '',
        usn: student.usn || '',
        dob: student.dob || '',
        phone: student.phone || '',
        email: student.email || '',
        branch: student.branch || 'ISE',
        semester: student.semester || '7th Semester',
        cgpa: student.cgpa !== undefined ? student.cgpa : '',
        tenthPercentage: student.tenthPercentage || '',
        twelfthPercentage: student.twelfthPercentage || '',
        aadharNumber: student.aadharNumber || '',
        passportNumber: student.passportNumber || '',
        gender: student.gender || 'Male',
        activeBacklogs: student.activeBacklogs !== undefined ? student.activeBacklogs : 0,
      });
    }
  }, [student, isOpen]);

  if (!isOpen) return null;

  // Calculate live completion percentage based on requested fields
  const checklist = [
    { key: 'name', label: 'Full Name', filled: Boolean(formData.name?.trim()), weight: 12 },
    { key: 'usn', label: 'USN (University Seat No)', filled: Boolean(formData.usn?.trim()), weight: 12 },
    { key: 'dob', label: 'Date of Birth (DOB)', filled: Boolean(formData.dob?.trim()), weight: 10 },
    { key: 'phone', label: 'Phone Number', filled: Boolean(formData.phone?.trim()), weight: 10 },
    { key: 'cgpa', label: 'B.E. Cumulative CGPA', filled: Boolean(formData.cgpa !== '' && !isNaN(Number(formData.cgpa))), weight: 14 },
    { key: 'tenthPercentage', label: '10th / SSLC Percentage', filled: Boolean(formData.tenthPercentage && !isNaN(Number(formData.tenthPercentage))), weight: 14 },
    { key: 'twelfthPercentage', label: '12th / PUC Percentage', filled: Boolean(formData.twelfthPercentage && !isNaN(Number(formData.twelfthPercentage))), weight: 14 },
    { key: 'aadharNumber', label: 'Aadhar Card Number', filled: Boolean(formData.aadharNumber?.trim()), weight: 10 },
    { key: 'passportNumber', label: 'Passport (Optional/Bonus)', filled: Boolean(formData.passportNumber?.trim()), weight: 4 },
  ];

  const totalScore = checklist.reduce((acc, item) => item.filled ? acc + item.weight : acc, 0);
  const completionPercentage = Math.min(100, Math.round(totalScore));

  // SVG Circular progress math
  const radius = 48;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (completionPercentage / 100) * circumference;

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setSavedSuccess(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveProfile(formData);
    setSavedSuccess(true);
    setTimeout(() => {
      onClose();
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-charcoal-900/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div 
        className="bg-surface w-full max-w-4xl rounded-2xl shadow-modal border border-border-subtle overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-sand-100 border-b border-border-subtle flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sage-600 text-white flex items-center justify-center font-bold text-base shadow-subtle flex-shrink-0">
              {formData.name ? formData.name.split(' ').filter(Boolean).map(n => n[0]).join('').slice(0, 2).toUpperCase() : 'ST'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-charcoal">Student Placement Profile</h3>
                <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-sand-200 text-charcoal-700">
                  {formData.usn || 'USN Required'}
                </span>
              </div>
              <p className="text-xs text-charcoal-500">
                Official candidate records required for recruitment eligibility & verification
              </p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="p-1 rounded-lg text-charcoal-400 hover:text-charcoal hover:bg-sand-200"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: Two Column Form & Circular Progress */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 bg-sand-50/40">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left 8 Cols: Editable Form Fields */}
            <form id="student-profile-form" onSubmit={handleSubmit} className="lg:col-span-8 space-y-5 text-xs">
              
              {/* First-time Setup Prompt Banner */}
              {(!formData.name || student?.needsNameSetup) && (
                <div className="p-3.5 rounded-xl bg-sage-50 border border-sage-200 text-sage-900 text-xs flex items-start gap-2.5">
                  <Sparkles className="w-4 h-4 text-sage-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-sage-900">Welcome to Student Placement Portal</p>
                    <p className="text-[11px] text-sage-700 mt-0.5">
                      Please enter your Full Name and complete your profile below. Once you click "Save Profile Records", your details will be remembered permanently for all future logins with your USN ({formData.usn}).
                    </p>
                  </div>
                </div>
              )}

              {/* SECTION 1: Personal & Contact Details */}
              <div className="bg-surface p-4 sm:p-5 rounded-xl border border-border-subtle shadow-subtle space-y-3.5">
                <h4 className="font-bold text-xs uppercase tracking-wider text-charcoal flex items-center gap-1.5 pb-2 border-b border-border-subtle">
                  <User className="w-4 h-4 text-sage-600" />
                  <span>Personal & Contact Information</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-charcoal mb-1">
                      Full Student Name <span className="text-clay-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => handleChange('name', e.target.value)}
                      placeholder="e.g. Full Name"
                      className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-sage-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-charcoal mb-1">
                      University Seat Number (USN) <span className="text-clay-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.usn}
                      onChange={(e) => handleChange('usn', e.target.value.toUpperCase())}
                      placeholder="e.g. 1RR24IS071"
                      className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs font-mono uppercase text-charcoal focus:outline-none focus:ring-2 focus:ring-sage-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-charcoal mb-1">
                      Date of Birth (DOB) <span className="text-clay-600">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.dob}
                      onChange={(e) => handleChange('dob', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-sage-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-charcoal mb-1">
                      Primary Phone Number <span className="text-clay-600">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => handleChange('phone', e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-sage-500"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-charcoal mb-1">Gender</label>
                    <select
                      value={formData.gender}
                      onChange={(e) => handleChange('gender', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs text-charcoal font-medium"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-charcoal mb-1">
                    Official College Email <span className="text-clay-600">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    placeholder="e.g. 1rr24is071@rrce.org"
                    className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-sage-500"
                  />
                </div>
              </div>

              {/* SECTION 2: Academic Scores (CGPA, 10th %, 12th %) */}
              <div className="bg-surface p-4 sm:p-5 rounded-xl border border-border-subtle shadow-subtle space-y-3.5">
                <h4 className="font-bold text-xs uppercase tracking-wider text-charcoal flex items-center gap-1.5 pb-2 border-b border-border-subtle">
                  <Award className="w-4 h-4 text-sage-600" />
                  <span>Academic Record & Percentages</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-charcoal mb-1">
                      B.E. Cumulative CGPA <span className="text-clay-600">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="10"
                        required
                        value={formData.cgpa}
                        onChange={(e) => handleChange('cgpa', parseFloat(e.target.value) || '')}
                        placeholder="e.g. 8.4"
                        className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs font-bold text-sage-800"
                      />
                      <span className="absolute right-3 top-2 text-[10px] text-charcoal-400 font-mono">/ 10</span>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-charcoal mb-1">
                      10th (SSLC / CBSE) % <span className="text-clay-600">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="100"
                        required
                        value={formData.tenthPercentage}
                        onChange={(e) => handleChange('tenthPercentage', e.target.value)}
                        placeholder="e.g. 94.2"
                        className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs font-bold text-charcoal"
                      />
                      <span className="absolute right-3 top-2 text-[11px] text-charcoal-400 font-mono">%</span>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-charcoal mb-1">
                      12th (PUC / Diploma) % <span className="text-clay-600">*</span>
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="100"
                        required
                        value={formData.twelfthPercentage}
                        onChange={(e) => handleChange('twelfthPercentage', e.target.value)}
                        placeholder="e.g. 91.8"
                        className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs font-bold text-charcoal"
                      />
                      <span className="absolute right-3 top-2 text-[11px] text-charcoal-400 font-mono">%</span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-charcoal mb-1">Branch / Department</label>
                    <input
                      type="text"
                      disabled
                      value={`${formData.branch || 'Engineering'} (${formData.branchFullName || 'Department of Engineering'})`}
                      className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-100 text-charcoal-600 text-xs font-medium cursor-not-allowed"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-charcoal mb-1">
                      Current Semester <span className="text-clay-600">*</span>
                    </label>
                    <select
                      value={formData.semester}
                      onChange={(e) => handleChange('semester', e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs font-medium text-charcoal"
                    >
                      <option value="1st Semester">1st Semester</option>
                      <option value="2nd Semester">2nd Semester</option>
                      <option value="3rd Semester">3rd Semester</option>
                      <option value="4th Semester">4th Semester</option>
                      <option value="5th Semester">5th Semester</option>
                      <option value="6th Semester">6th Semester</option>
                      <option value="7th Semester">7th Semester</option>
                      <option value="8th Semester">8th Semester</option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-semibold text-charcoal mb-1">Active Backlogs / Standing Arrears</label>
                    <select
                      value={formData.activeBacklogs}
                      onChange={(e) => handleChange('activeBacklogs', parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs font-medium text-charcoal"
                    >
                      <option value={0}>0 (Strictly No Standing Backlogs)</option>
                      <option value={1}>1 Standing Backlog</option>
                      <option value={2}>2 Standing Backlogs</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* SECTION 3: Official Government Identifiers (Aadhar & Passport) */}
              <div className="bg-surface p-4 sm:p-5 rounded-xl border border-border-subtle shadow-subtle space-y-3.5">
                <h4 className="font-bold text-xs uppercase tracking-wider text-charcoal flex items-center gap-1.5 pb-2 border-b border-border-subtle">
                  <CreditCard className="w-4 h-4 text-sage-600" />
                  <span>Government Verification Documents</span>
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-charcoal mb-1">
                      Aadhar Card Number <span className="text-clay-600">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.aadharNumber}
                      onChange={(e) => handleChange('aadharNumber', e.target.value)}
                      placeholder="e.g. 4821 9081 2341"
                      className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs font-mono text-charcoal"
                    />
                    <span className="text-[10px] text-charcoal-400 mt-0.5 block">
                      Mandatory for campus background check & onboarding
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-semibold text-charcoal">Passport Number</label>
                      <span className="text-[10px] text-charcoal-400 font-semibold">(If Available)</span>
                    </div>
                    <div className="relative">
                      <Plane className="w-3.5 h-3.5 text-charcoal-400 absolute left-3 top-2.5 pointer-events-none" />
                      <input
                        type="text"
                        value={formData.passportNumber}
                        onChange={(e) => handleChange('passportNumber', e.target.value.toUpperCase())}
                        placeholder="e.g. Z6841920 (or leave blank)"
                        className="w-full pl-9 pr-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs font-mono uppercase text-charcoal"
                      />
                    </div>
                    <span className="text-[10px] text-charcoal-400 mt-0.5 block">
                      Recommended for companies offering US/overseas training
                    </span>
                  </div>
                </div>
              </div>

            </form>

            {/* Right 4 Cols: Live Circular Progress Ring (Circle of 100%) */}
            <div className="lg:col-span-4 space-y-4">
              
              {/* Sticky Progress Widget Card */}
              <div className="bg-surface p-5 rounded-2xl border border-border-subtle shadow-subtle text-center space-y-4 sticky top-4">
                <div>
                  <h4 className="font-bold text-sm text-charcoal">Profile Completion</h4>
                  <p className="text-[11px] text-charcoal-500 mt-0.5">Real-time placement verification readiness</p>
                </div>

                {/* SVG Circular Progress Ring */}
                <div className="relative w-32 h-32 mx-auto flex items-center justify-center">
                  <svg className="w-32 h-32 transform -rotate-90" viewBox="0 0 120 120">
                    {/* Background Track */}
                    <circle
                      cx="60"
                      cy="60"
                      r={radius}
                      className="text-sand-200"
                      strokeWidth="10"
                      stroke="currentColor"
                      fill="transparent"
                    />
                    {/* Foreground Animated Ring */}
                    <circle
                      cx="60"
                      cy="60"
                      r={radius}
                      className={`transition-all duration-500 ease-out ${
                        completionPercentage === 100
                          ? 'text-sage-600'
                          : completionPercentage >= 75
                          ? 'text-sage-500'
                          : 'text-clay-600'
                      }`}
                      strokeWidth="10"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="transparent"
                    />
                  </svg>

                  {/* Percentage in Center */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-extrabold text-charcoal tracking-tight">
                      {completionPercentage}%
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-500">
                      {completionPercentage === 100 ? 'Complete' : 'Completed'}
                    </span>
                  </div>
                </div>

                {/* Status Pill */}
                <div>
                  {completionPercentage === 100 ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-sage-50 text-sage-800 border border-sage-200">
                      <CheckCircle2 className="w-3.5 h-3.5 text-sage-600" />
                      100% Verified Profile
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-clay-50 text-clay-700 border border-clay-200">
                      <AlertCircle className="w-3.5 h-3.5 text-clay-600" />
                      Incomplete Profile ({100 - completionPercentage}% Remaining)
                    </span>
                  )}
                </div>

                {/* Checklist Breakdown */}
                <div className="pt-3 border-t border-border-subtle text-left space-y-1.5 text-[11px]">
                  <span className="font-bold text-charcoal block text-[11px] mb-1">
                    Requirements Checklist:
                  </span>
                  {checklist.map((item) => (
                    <div key={item.key} className="flex items-center justify-between text-charcoal-600">
                      <span className="flex items-center gap-1.5">
                        {item.filled ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-sage-600 flex-shrink-0" />
                        ) : (
                          <div className="w-3.5 h-3.5 rounded-full border border-charcoal-300 flex-shrink-0" />
                        )}
                        <span className={item.filled ? 'text-charcoal-800 font-medium' : 'text-charcoal-400'}>
                          {item.label}
                        </span>
                      </span>
                      <span className="font-mono text-[10px] text-charcoal-400">
                        {item.filled ? `+${item.weight}%` : 'Pending'}
                      </span>
                    </div>
                  ))}
                </div>

              </div>

            </div>

          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-4 bg-sand-100 border-t border-border-subtle flex items-center justify-between">
          <div className="text-[11px] text-charcoal-500">
            {savedSuccess ? (
              <span className="text-sage-800 font-semibold flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-sage-600" />
                Profile changes saved successfully!
              </span>
            ) : (
              <span>All updates reflect immediately in drive eligibility checks.</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-charcoal-700 bg-white hover:bg-sand-200 border border-border-subtle transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="student-profile-form"
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl text-xs font-semibold text-white bg-sage-600 hover:bg-sage-700 transition-colors shadow-subtle"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save & Update Profile</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
