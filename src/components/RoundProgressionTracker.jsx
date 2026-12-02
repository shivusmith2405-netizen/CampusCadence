import React, { useState } from 'react';
import { 
  Layers, 
  CheckCircle2, 
  X, 
  Users 
} from 'lucide-react';

export default function RoundProgressionTracker({ 
  drive, 
  applications, 
  onUpdateRoundStatus, 
  isOpen, 
  onClose, 
  onNotify 
}) {
  const [selectedRound, setSelectedRound] = useState('Shortlisted for Round 2');
  const [selectedStudentUsns, setSelectedStudentUsns] = useState([]);

  if (!isOpen || !drive) return null;

  const appliedCandidates = applications.filter(
    a => a.driveId === drive.id && a.type === 'applied'
  );

  const toggleStudent = (usn) => {
    if (selectedStudentUsns.includes(usn)) {
      setSelectedStudentUsns(selectedStudentUsns.filter(u => u !== usn));
    } else {
      setSelectedStudentUsns([...selectedStudentUsns, usn]);
    }
  };

  const handleApplyProgression = () => {
    if (selectedStudentUsns.length === 0) return;

    onUpdateRoundStatus(drive.id, selectedStudentUsns, selectedRound);
    if (onNotify) {
      onNotify(`Updated round status for ${selectedStudentUsns.length} candidate(s) to "${selectedRound}"`);
    }
    onClose();
  };

  const roundsList = [
    { id: 'Shortlisted for Round 1', label: 'Round 1: Online Coding Test / MCQ', stage: 'Round 1' },
    { id: 'Shortlisted for Round 2', label: 'Round 2: Technical Interview (DSA & Core)', stage: 'Round 2' },
    { id: 'Shortlisted for Round 3', label: 'Round 3: System Design / Managerial', stage: 'Round 3' },
    { id: 'Selected / Offer Extended', label: 'Final Offer Extended (Selected)', stage: 'Offer' }
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-charcoal-900/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div 
        className="bg-surface w-full max-w-xl rounded-2xl shadow-modal border border-border-subtle overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-sand-100 border-b border-border-subtle flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base text-charcoal">Update Candidate Rounds</h3>
            <p className="text-xs text-charcoal-500 mt-0.5">{drive.companyName} • {drive.role}</p>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg text-charcoal-400 hover:text-charcoal hover:bg-sand-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 text-xs">
          
          {/* Target Round Selection */}
          <div>
            <label className="block font-bold text-charcoal mb-1.5">
              Select Target Round Stage:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {roundsList.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setSelectedRound(r.id)}
                  className={`p-2.5 rounded-xl border text-left flex items-start gap-2 transition-all ${
                    selectedRound === r.id
                      ? 'border-sage-600 bg-sage-50/70 ring-1 ring-sage-600'
                      : 'border-border-subtle bg-white text-charcoal-600 hover:bg-sand-50'
                  }`}
                >
                  <div className={`mt-0.5 w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                    selectedRound === r.id ? 'border-sage-600 bg-sage-600' : 'border-charcoal-300'
                  }`}>
                    {selectedRound === r.id && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                  <div>
                    <span className="font-bold text-xs text-charcoal block">{r.stage}</span>
                    <span className="text-[11px] text-charcoal-500 block leading-tight">{r.label}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Student Checklist */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-bold text-charcoal">
                Registered Candidates ({appliedCandidates.length})
              </span>
              <span className="text-[11px] text-sage-800 font-semibold">
                {selectedStudentUsns.length} selected
              </span>
            </div>

            <div className="max-h-56 overflow-y-auto space-y-1.5 border border-border-subtle rounded-xl p-2 bg-sand-50/50">
              {appliedCandidates.length === 0 ? (
                <div className="py-6 text-center text-charcoal-400">
                  No applicants registered for this drive yet.
                </div>
              ) : (
                appliedCandidates.map((c) => {
                  const isChecked = selectedStudentUsns.includes(c.usn);
                  return (
                    <label
                      key={c.id}
                      className={`p-2 rounded-lg border flex items-center justify-between cursor-pointer transition-colors ${
                        isChecked
                          ? 'border-sage-300 bg-white shadow-sm'
                          : 'border-border-subtle bg-white/70 hover:bg-white text-charcoal-600'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleStudent(c.usn)}
                          className="rounded text-sage-600 focus:ring-sage-500 w-4 h-4"
                        />
                        <div>
                          <div className="font-semibold text-charcoal text-xs">
                            {c.studentName}
                          </div>
                          <span className="text-[11px] text-charcoal-500 font-mono">
                            {c.usn} • {c.branch} • CGPA {c.cgpa}
                          </span>
                        </div>
                      </div>

                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sand-100 text-charcoal-700">
                        {c.status}
                      </span>
                    </label>
                  );
                })
              )}
            </div>
          </div>

          <p className="text-[11px] text-charcoal-500 leading-relaxed bg-sand-50 p-2.5 rounded-xl border border-border-subtle">
            Advancing candidates updates their recruitment status in the placement database. The student portal will show the updated stage badge.
          </p>

        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-sand-100 border-t border-border-subtle flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-charcoal-700 bg-white hover:bg-sand-200 border border-border-subtle"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={selectedStudentUsns.length === 0}
            onClick={handleApplyProgression}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-sage-600 hover:bg-sage-700 disabled:opacity-50"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Apply Shortlist ({selectedStudentUsns.length})</span>
          </button>
        </div>

      </div>
    </div>
  );
}
