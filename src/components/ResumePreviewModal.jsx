import React from 'react';
import {
  X,
  Download
} from 'lucide-react';
import { downloadResumeFile } from '../utils/resumeDownload';

export default function ResumePreviewModal({
  resume,
  student,
  isOpen,
  onClose,
  onSetDefault
}) {
  if (!isOpen || !resume) return null;

  const s = resume.structuredData || {};
  const displayName = s.fullName || student?.name || 'Student Candidate';
  const displayUsn = s.usn || student?.usn || '';
  const displayBranch = s.branch || student?.branch || '';
  const displayBranchFull = s.branchFullName || student?.branchFullName || displayBranch || 'Engineering';
  const displayEmail = s.email || student?.email || '';
  const displayPhone = s.phone || student?.phone || '';
  const displayCgpa = s.cgpa !== undefined && s.cgpa !== '' ? s.cgpa : student?.cgpa;
  const displayTenth = s.tenthPercentage || student?.tenthPercentage || '';
  const displayTwelfth = s.twelfthPercentage || student?.twelfthPercentage || '';
  const displayBacklogs = s.activeBacklogs ?? student?.activeBacklogs ?? 0;

  const skills =
    Array.isArray(s.skills) && s.skills.length > 0
      ? s.skills
      : Array.isArray(resume.tags)
        ? resume.tags
        : [];
  const projects = Array.isArray(s.projects) ? s.projects.filter((p) => p?.title?.trim()) : [];
  const internships = Array.isArray(s.internships)
    ? s.internships.filter((i) => i?.role?.trim() || i?.company?.trim())
    : [];
  const certifications = Array.isArray(s.certifications) ? s.certifications.filter(Boolean) : [];

  const handleDownload = () => {
    downloadResumeFile(resume, student);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-charcoal-900/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-surface w-full max-w-2xl rounded-2xl shadow-modal border border-border-subtle overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-sand-100 border-b border-border-subtle flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sand-200 text-charcoal-700 flex items-center justify-center font-bold text-xs">
              PDF
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-bold text-sm text-charcoal">{resume.name}</h4>
                {resume.isDefault && (
                  <span className="px-2 py-0.2 rounded text-[10px] font-bold bg-sage-50 text-sage-800 border border-sage-200">
                    Primary Default
                  </span>
                )}
              </div>
              <p className="text-[11px] text-charcoal-500">
                {resume.category} • {resume.size}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-sage-600 hover:bg-sage-700 transition-colors shadow-subtle"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-charcoal-400 hover:text-charcoal hover:bg-sand-200"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Resume Preview Sheet */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 bg-sand-50/60 space-y-4">
          <div className="bg-white rounded-xl border border-border-subtle p-6 shadow-sm space-y-5 text-xs text-charcoal-700 font-sans">
            {/* Header info */}
            <div className="border-b border-border-subtle pb-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div>
                <h1 className="text-xl font-bold text-charcoal">{displayName}</h1>
                <p className="font-medium text-sage-800 text-xs mt-0.5">
                  {displayBranchFull}
                  {displayBranch ? ` (${displayBranch})` : ''}
                </p>
                <div className="flex flex-wrap gap-2 text-[11px] text-charcoal-500 mt-1.5 font-mono">
                  {displayUsn && <span>USN: {displayUsn}</span>}
                  {displayEmail && (
                    <>
                      <span>•</span>
                      <span>{displayEmail}</span>
                    </>
                  )}
                  {displayPhone && (
                    <>
                      <span>•</span>
                      <span>{displayPhone}</span>
                    </>
                  )}
                </div>
                {(s.linkedin || s.github) && (
                  <div className="flex flex-wrap gap-3 text-[11px] text-sage-800 mt-1 font-medium">
                    {s.linkedin && <span>LinkedIn: {s.linkedin}</span>}
                    {s.github && <span>GitHub: {s.github}</span>}
                  </div>
                )}
              </div>

              <div className="sm:text-right bg-sand-50 p-2.5 rounded-lg border border-border-subtle">
                <span className="text-[10px] uppercase font-bold text-charcoal-400 block">
                  Academic Aggregate
                </span>
                <span className="text-base font-extrabold text-sage-800">
                  {displayCgpa !== '' && displayCgpa !== undefined ? `${displayCgpa} CGPA` : '—'}
                </span>
                <span className="text-[10px] text-charcoal-500 block">
                  {displayBacklogs} Standing Backlogs
                </span>
              </div>
            </div>

            {/* Profile Summary / Focus */}
            {(s.summary || resume.summary) && (
              <div>
                <h5 className="font-bold text-xs uppercase text-charcoal-500 tracking-wider mb-1">
                  Career Summary
                </h5>
                <p className="text-xs text-charcoal-600 leading-relaxed bg-sand-50/70 p-2.5 rounded-lg border border-border-subtle">
                  {s.summary || resume.summary}
                </p>
              </div>
            )}

            {/* Skills */}
            {skills.length > 0 && (
              <div>
                <h5 className="font-bold text-xs uppercase text-charcoal-500 tracking-wider mb-1.5">
                  Technical Skills & Tools
                </h5>
                <div className="flex flex-wrap gap-1.5">
                  {skills.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded text-xs bg-sand-100 text-charcoal-700 border border-border-subtle font-medium"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Academic Snapshot */}
            <div>
              <h5 className="font-bold text-xs uppercase text-charcoal-500 tracking-wider mb-1.5">
                Education
              </h5>
              <div className="flex justify-between items-start text-xs">
                <div>
                  <div className="font-semibold text-charcoal">
                    Bachelor of Engineering ({displayBranch || 'B.E.'})
                  </div>
                  <div className="text-charcoal-500 text-[11px]">
                    RajaRajeswari College of Engineering (RRCE), Bengaluru
                  </div>
                  {(displayTenth || displayTwelfth) && (
                    <div className="text-[11px] text-charcoal-500 mt-0.5">
                      {displayTenth && <span>10th: {displayTenth}%</span>}
                      {displayTenth && displayTwelfth && <span> • </span>}
                      {displayTwelfth && <span>12th / PUC: {displayTwelfth}%</span>}
                    </div>
                  )}
                </div>
                <div className="text-right font-semibold text-sage-800">
                  {displayCgpa !== '' && displayCgpa !== undefined ? `${displayCgpa} / 10.0` : '—'}
                </div>
              </div>
            </div>

            {/* Projects */}
            {projects.length > 0 && (
              <div>
                <h5 className="font-bold text-xs uppercase text-charcoal-500 tracking-wider mb-1.5">
                  Projects
                </h5>
                <div className="space-y-2 text-xs">
                  {projects.map((proj, idx) => (
                    <div key={idx} className="p-2.5 bg-sand-50/60 rounded-lg border border-border-subtle">
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className="font-semibold text-charcoal">{proj.title}</span>
                        {proj.techStack && (
                          <span className="text-[11px] text-sage-800 font-medium">{proj.techStack}</span>
                        )}
                      </div>
                      {proj.description && (
                        <p className="text-charcoal-600 text-[11px] mt-1 whitespace-pre-line">
                          {proj.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Internships */}
            {internships.length > 0 && (
              <div>
                <h5 className="font-bold text-xs uppercase text-charcoal-500 tracking-wider mb-1.5">
                  Internships & Experience
                </h5>
                <div className="space-y-2 text-xs">
                  {internships.map((intern, idx) => (
                    <div key={idx} className="p-2.5 bg-sand-50/60 rounded-lg border border-border-subtle">
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <span className="font-semibold text-charcoal">
                          {[intern.role, intern.company].filter(Boolean).join(' — ')}
                        </span>
                        {intern.duration && (
                          <span className="text-[11px] text-charcoal-500">{intern.duration}</span>
                        )}
                      </div>
                      {intern.description && (
                        <p className="text-charcoal-600 text-[11px] mt-1 whitespace-pre-line">
                          {intern.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Certifications */}
            {certifications.length > 0 && (
              <div>
                <h5 className="font-bold text-xs uppercase text-charcoal-500 tracking-wider mb-1.5">
                  Certifications & Achievements
                </h5>
                <ul className="list-disc pl-4 space-y-1 text-[11px] text-charcoal-600">
                  {certifications.map((cert, idx) => (
                    <li key={idx}>{cert}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-sand-100 border-t border-border-subtle flex items-center justify-between">
          <span className="text-[11px] text-charcoal-500">
            Saved in Student Vault • {resume.lastUpdated}
          </span>
          <div className="flex items-center gap-2">
            {!resume.isDefault && (
              <button
                onClick={() => {
                  onSetDefault(resume.id);
                  onClose();
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-charcoal-700 bg-white border border-border-subtle hover:bg-sand-200"
              >
                Set as Default
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg text-xs font-semibold text-white bg-sage-600 hover:bg-sage-700"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
