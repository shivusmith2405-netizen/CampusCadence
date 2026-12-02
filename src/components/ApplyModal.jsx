import React, { useState } from 'react';
import { 
  X, 
  Send, 
  FileText, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';

export default function ApplyModal({ 
  drive, 
  student, 
  resumes, 
  isOpen, 
  onClose, 
  onSubmitApplication 
}) {
  const [selectedResumeId, setSelectedResumeId] = useState(
    resumes.find(r => r.isDefault)?.id || resumes[0]?.id || ''
  );
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState('');

  if (!isOpen || !drive) return null;

  const selectedResume = resumes.find(r => r.id === selectedResumeId);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedResumeId) {
      setValidationError('Please select which resume from your vault to attach.');
      return;
    }
    if (!agreedToTerms) {
      setValidationError('Please confirm the declaration checkbox.');
      return;
    }

    setSubmitting(true);
    setValidationError('');

    setTimeout(() => {
      onSubmitApplication(drive.id, selectedResume);
      setSubmitting(false);
      onClose();
    }, 350);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-charcoal-900/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div 
        className="bg-surface w-full max-w-lg rounded-2xl shadow-modal border border-border-subtle overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-sand-100 border-b border-border-subtle flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-base text-charcoal">Apply for {drive.companyName}</h3>
              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-sage-50 text-sage-800 border border-sage-200">
                {drive.package}
              </span>
            </div>
            <p className="text-xs text-charcoal-500 mt-0.5">{drive.role} • {drive.location}</p>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg text-charcoal-400 hover:text-charcoal hover:bg-sand-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 text-xs">
          
          {/* Eligibility Note */}
          <div className="bg-sand-50 p-3 rounded-xl border border-border-subtle text-charcoal-700 space-y-1">
            <span className="font-semibold text-charcoal text-xs block">
              Placement Criteria Check:
            </span>
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-charcoal-600">
              <span>Your CGPA: <strong>{student.cgpa}</strong> (Required: {drive.minCgpa})</span>
              <span>•</span>
              <span>Backlogs: <strong>{student.activeBacklogs}</strong> (Max: {drive.maxBacklogs})</span>
              <span>•</span>
              <span>Branch: <strong>{student.branch}</strong></span>
            </div>
          </div>

          {/* Forced Resume Selection from Vault */}
          <div>
            <label className="block font-bold text-charcoal mb-1 text-xs">
              Attach Resume from Vault <span className="text-clay-600">*</span>
            </label>
            <p className="text-[11px] text-charcoal-500 mb-2.5">
              Select the resume version to forward to {drive.companyName}'s recruiting team:
            </p>

            <div className="space-y-2">
              {resumes.length === 0 ? (
                <div className="p-4 rounded-xl bg-clay-50 border border-clay-200 text-clay-700 text-xs space-y-1">
                  <p className="font-bold flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-clay-600 flex-shrink-0" />
                    <span>No Resume in Your Vault</span>
                  </p>
                  <p className="text-[11px] text-clay-600">
                    You must upload at least one PDF resume into your Resume Vault before submitting an application. Please close this dialog and upload your resume.
                  </p>
                </div>
              ) : (
                resumes.map((resume) => {
                  const isSelected = selectedResumeId === resume.id;
                  return (
                    <label
                      key={resume.id}
                      onClick={() => {
                        setSelectedResumeId(resume.id);
                        setValidationError('');
                      }}
                      className={`block p-3 rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'border-sage-600 bg-sage-50/60 ring-1 ring-sage-600 text-charcoal'
                          : 'border-border-subtle bg-white hover:bg-sand-50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          <input
                            type="radio"
                            name="resumeOption"
                            checked={isSelected}
                            onChange={() => setSelectedResumeId(resume.id)}
                            className="mt-0.5 text-sage-600 focus:ring-sage-500"
                          />
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-charcoal text-xs">{resume.name}</span>
                              {resume.isDefault && (
                                <span className="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-sand-200 text-charcoal-700">
                                  Default
                                </span>
                              )}
                            </div>
                            <span className="text-[11px] text-charcoal-500 block mt-0.5">
                              {resume.category} • {resume.size}
                            </span>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono text-charcoal-400">
                          {resume.lastUpdated}
                        </span>
                      </div>
                    </label>
                  );
                })
              )}
            </div>
          </div>

          {/* Declaration Checkbox */}
          <div className="pt-1">
            <label className="flex items-start gap-2 cursor-pointer bg-sand-50 p-3 rounded-xl border border-border-subtle">
              <input
                type="checkbox"
                checked={agreedToTerms}
                onChange={(e) => {
                  setAgreedToTerms(e.target.checked);
                  if (e.target.checked) setValidationError('');
                }}
                className="mt-0.5 rounded text-sage-600 focus:ring-sage-500 w-4 h-4 border-border-strong cursor-pointer"
              />
              <span className="text-[11px] text-charcoal-600 leading-relaxed">
                I confirm that my academic record (CGPA {student.cgpa}) and resume credentials are authentic. I agree to attend the online assessment and interviews on time.
              </span>
            </label>
          </div>

          {validationError && (
            <div className="text-clay-600 text-[11px] font-medium flex items-center gap-1.5 bg-clay-50 p-2.5 rounded-lg border border-clay-200">
              <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Footer Actions */}
          <div className="pt-2 border-t border-border-subtle flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-3.5 py-2 rounded-xl text-xs font-semibold text-charcoal-700 bg-sand-100 hover:bg-sand-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-sage-600 hover:bg-sage-700 disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submitting ? 'Submitting...' : 'Submit Application'}</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
