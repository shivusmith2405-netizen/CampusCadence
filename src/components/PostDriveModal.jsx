import React, { useState, useEffect } from 'react';
import { 
  X, 
  Building2, 
  Sliders, 
  Check, 
  Plus,
  Calendar
} from 'lucide-react';

export default function PostDriveModal({ isOpen, onClose, onAddDrive }) {
  const [companyName, setCompanyName] = useState('');
  const [role, setRole] = useState('');
  const [packageAmount, setPackageAmount] = useState('');
  const [minCgpa, setMinCgpa] = useState(7.0);
  const [maxBacklogs, setMaxBacklogs] = useState(0);
  const [allowedBranches, setAllowedBranches] = useState(['CSE', 'ISE', 'ECE', 'AI&DS', 'EEE', 'Civil']);
  const [location, setLocation] = useState('');
  const [deadline, setDeadline] = useState('');
  const [driveDate, setDriveDate] = useState('');
  const [description, setDescription] = useState('');
  const [roleCategory, setRoleCategory] = useState('Software Engineering');

  const branchOptions = ['CSE', 'ISE', 'ECE', 'AI&DS', 'EEE', 'Civil'];

  const resetForm = () => {
    setCompanyName('');
    setRole('');
    setPackageAmount('');
    setMinCgpa(7.0);
    setMaxBacklogs(0);
    setAllowedBranches(['CSE', 'ISE', 'ECE', 'AI&DS', 'EEE', 'Civil']);
    setLocation('');
    setDeadline('');
    setDriveDate('');
    setDescription('');
    setRoleCategory('Software Engineering');
  };

  // Whenever modal opens or closes, reset all fields so it's always clean for the next drive
  useEffect(() => {
    if (!isOpen) {
      resetForm();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const toggleBranch = (branch) => {
    if (allowedBranches.includes(branch)) {
      if (allowedBranches.length > 1) {
        setAllowedBranches(allowedBranches.filter(b => b !== branch));
      }
    } else {
      setAllowedBranches([...allowedBranches, branch]);
    }
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!companyName.trim() || !role.trim()) return;

    const companyInitials = companyName
      .trim()
      .split(' ')
      .map(w => w[0])
      .join('')
      .slice(0, 3)
      .toUpperCase() || 'COMP';

    const newDrive = {
      id: `drv-${Date.now()}`,
      companyName: companyName.trim(),
      companyLogo: companyInitials,
      role: role.trim(),
      roleCategory: roleCategory,
      package: packageAmount.trim(),
      packageNumeric: parseFloat(packageAmount) || 10.0,
      minCgpa: Number(minCgpa),
      maxBacklogs: Number(maxBacklogs),
      allowedBranches: allowedBranches,
      deadline: deadline.trim(),
      driveDate: driveDate.trim() || deadline.trim(),
      location: location.trim(),
      workMode: 'In-Office',
      description: description.trim() || `${companyName} is recruiting 2025 engineering graduates for ${role}.`,
      requirements: [
        `Minimum ${minCgpa} CGPA with max ${maxBacklogs} active backlogs`,
        `Eligible branches: ${allowedBranches.join(', ')}`,
        'Strong problem-solving foundation and clean coding practices'
      ],
      rounds: [
        { id: 'r1', name: 'Online Aptitude & Coding Test', date: driveDate || deadline || 'TBD', status: 'Upcoming' },
        { id: 'r2', name: 'Technical Interview', date: 'TBD', status: 'Pending' },
        { id: 'r3', name: 'HR & Final Offer', date: 'TBD', status: 'Pending' }
      ],
      venue: 'Lab 2 & 3, Central Computing Facility',
      totalApplications: 0
    };

    onAddDrive(newDrive);
    resetForm();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-charcoal-900/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div 
        className="bg-surface w-full max-w-xl rounded-2xl shadow-modal border border-border-subtle overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-sand-100 border-b border-border-subtle flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base text-charcoal">Post Campus Placement Drive</h3>
            <p className="text-xs text-charcoal-500 mt-0.5">Publish new company hiring details to eligible students</p>
          </div>
          <button 
            onClick={handleClose}
            className="p-1 rounded-lg text-charcoal-400 hover:text-charcoal hover:bg-sand-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 text-xs">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-charcoal mb-1">Company Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Cisco Systems"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-charcoal mb-1">Designation / Role Title *</label>
              <input
                type="text"
                required
                placeholder="e.g. Software Engineer"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-charcoal mb-1">Offered CTC / Package *</label>
              <input
                type="text"
                required
                placeholder="e.g. 14.5 LPA"
                value={packageAmount}
                onChange={(e) => setPackageAmount(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs font-semibold"
              />
            </div>

            <div>
              <label className="block font-semibold text-charcoal mb-1">Job Location</label>
              <input
                type="text"
                placeholder="e.g. Bengaluru"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs"
              />
            </div>
          </div>

          {/* Cutoff Slider */}
          <div className="bg-sand-50 p-3.5 rounded-xl border border-border-subtle space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-charcoal flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-sage-600" />
                <span>Minimum Cutoff CGPA:</span>
              </label>
              <span className="px-2.5 py-0.5 rounded-lg bg-sage-600 text-white font-extrabold text-xs">
                {minCgpa.toFixed(1)} CGPA
              </span>
            </div>

            <input
              type="range"
              min="5.0"
              max="9.0"
              step="0.1"
              value={minCgpa}
              onChange={(e) => setMinCgpa(parseFloat(e.target.value))}
              className="w-full h-1.5 bg-sand-300 rounded appearance-none cursor-pointer accent-sage-600"
            />

            <div className="flex justify-between text-[10px] text-charcoal-400 font-mono">
              <span>5.0 (All Branches)</span>
              <span>7.5 (Standard)</span>
              <span>8.5 (Dream Firms)</span>
            </div>
          </div>

          {/* Max Backlogs & Branches */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-charcoal mb-1">Max Active Backlogs</label>
              <select
                value={maxBacklogs}
                onChange={(e) => setMaxBacklogs(parseInt(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 text-xs font-medium"
              >
                <option value={0}>0 (Strictly No Standing Arrears)</option>
                <option value={1}>1 Standing Backlog Permitted</option>
                <option value={2}>2 Standing Backlogs Permitted</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-charcoal mb-1">
                Registration Last Date *
              </label>
              <input
                type="date"
                required
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs cursor-pointer"
              />
            </div>
          </div>

          {/* Branch Checkboxes */}
          <div>
            <label className="block font-semibold text-charcoal mb-1.5">
              Eligible Engineering Branches *
            </label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
              {branchOptions.map((branch) => {
                const isSelected = allowedBranches.includes(branch);
                return (
                  <button
                    key={branch}
                    type="button"
                    onClick={() => toggleBranch(branch)}
                    className={`py-1.5 px-2 rounded-lg border text-xs font-semibold flex items-center justify-center gap-1 transition-colors ${
                      isSelected
                        ? 'bg-sage-600 text-white border-sage-700'
                        : 'bg-sand-50 text-charcoal-700 border-border-subtle hover:bg-sand-100'
                    }`}
                  >
                    {isSelected && <Check className="w-3 h-3" />}
                    <span>{branch}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Role Summary */}
          <div>
            <label className="block font-semibold text-charcoal mb-1">Job Description & Responsibilities</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline role expectations and required tech proficiencies..."
              className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs resize-none"
            />
          </div>

          {/* Actions */}
          <div className="pt-2 border-t border-border-subtle flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleClose}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-charcoal-700 bg-sand-100 hover:bg-sand-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-sage-600 hover:bg-sage-700 shadow-subtle flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Publish Drive</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
