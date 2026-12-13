import React, { useState } from 'react';
import { 
  FileText, 
  UploadCloud, 
  FilePlus2,
  Eye, 
  Check, 
  Star, 
  ChevronDown, 
  ChevronUp,
  Download,
  Trash2
} from 'lucide-react';

export default function ResumeVault({ 
  resumes, 
  onPreviewResume, 
  onSetDefaultResume, 
  onOpenUploadModal,
  onOpenCreateModal,
  onDownloadResume,
  onDeleteResume,
  defaultExpanded = true 
}) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const defaultResume = resumes.find(r => r.isDefault) || resumes[0];

  return (
    <div className="bg-surface rounded-2xl border border-border-subtle shadow-subtle overflow-hidden transition-all duration-200">
      
      {/* Header Bar */}
      <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sand-100 border border-border-subtle text-charcoal-700 flex items-center justify-center flex-shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-charcoal">Resume Vault</h3>
              <span className="text-xs px-2 py-0.5 rounded-full bg-sand-200 text-charcoal-700 font-semibold">
                {resumes.length} Saved
              </span>
              {defaultResume && (
                <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-semibold text-sage-800 bg-sage-50 px-2.5 py-0.5 rounded-full border border-sage-200">
                  <Star className="w-3 h-3 fill-sage-600 text-sage-600" />
                  Default: {defaultResume.name}
                </span>
              )}
            </div>
            <p className="text-xs text-charcoal-500">
              Upload existing PDFs or create custom ATS-friendly resumes for campus recruitment drives
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-end sm:self-center">
          {onOpenCreateModal && (
            <button
              onClick={onOpenCreateModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-white bg-sage-600 hover:bg-sage-700 shadow-subtle transition-colors"
            >
              <FilePlus2 className="w-3.5 h-3.5" />
              <span>Create Resume</span>
            </button>
          )}

          <button
            onClick={onOpenUploadModal}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-charcoal-700 bg-sand-100 hover:bg-sand-200 border border-border-subtle transition-colors"
          >
            <UploadCloud className="w-3.5 h-3.5 text-charcoal-600" />
            <span>Upload Resume</span>
          </button>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold text-charcoal-700 bg-sand-100 hover:bg-sand-200 border border-border-subtle transition-colors"
          >
            <span>{isExpanded ? 'Hide' : 'Show Files'}</span>
            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Resumes Grid */}
      {isExpanded && (
        <div className="p-5 pt-3 border-t border-border-subtle bg-sand-50/50 space-y-4 animate-in fade-in duration-150">
          {resumes.length === 0 ? (
            <div className="text-center py-8 px-4 bg-white rounded-xl border border-dashed border-border-subtle">
              <UploadCloud className="w-9 h-9 text-charcoal-300 mx-auto mb-2" />
              <p className="text-xs font-bold text-charcoal">No resumes in your vault yet</p>
              <p className="text-[11px] text-charcoal-500 mt-0.5">
                Create a resume using the built-in builder or upload an existing PDF to apply for drives.
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                {onOpenCreateModal && (
                  <button
                    onClick={onOpenCreateModal}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-sage-600 hover:bg-sage-700 text-white shadow-subtle transition-colors"
                  >
                    <FilePlus2 className="w-3.5 h-3.5" />
                    <span>Create Resume</span>
                  </button>
                )}
                <button
                  onClick={onOpenUploadModal}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-sand-100 hover:bg-sand-200 text-charcoal-700 border border-border-subtle transition-colors"
                >
                  <UploadCloud className="w-3.5 h-3.5" />
                  <span>Upload First Resume</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {resumes.map((resume) => (
                <div
                  key={resume.id}
                  className={`rounded-xl border p-4 flex flex-col justify-between transition-all bg-white ${
                    resume.isDefault
                      ? 'border-sage-400 ring-1 ring-sage-300 shadow-sm'
                      : 'border-border-subtle hover:border-charcoal-300 hover:shadow-subtle'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-sand-200 text-charcoal-700">
                          PDF
                        </span>
                        {resume.source === 'created' && (
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-sage-50 text-sage-800 border border-sage-200">
                            Created
                          </span>
                        )}
                      </div>

                      {resume.isDefault ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sage-800">
                          <Star className="w-3 h-3 fill-sage-600 text-sage-600" />
                          Primary Default
                        </span>
                      ) : (
                        <span className="text-[11px] text-charcoal-400 font-mono">
                          {resume.size}
                        </span>
                      )}
                    </div>

                    <h4 className="font-semibold text-xs text-charcoal break-words leading-snug">
                      {resume.name}
                    </h4>
                    <p className="text-[11px] text-charcoal-500 mt-0.5 font-medium">
                      {resume.category}
                    </p>

                    <div className="flex flex-wrap gap-1 mt-3">
                      {resume.tags?.slice(0, 4).map((tag, idx) => (
                        <span
                          key={idx}
                          className="px-1.5 py-0.5 rounded text-[10px] bg-sand-100 text-charcoal-700 border border-border-subtle"
                        >
                          {tag}
                        </span>
                      ))}
                      {resume.tags?.length > 4 && (
                        <span className="text-[10px] text-charcoal-400">
                          +{resume.tags.length - 4}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-border-subtle space-y-2">
                    <div className="flex items-center justify-between gap-1.5">
                      <button
                        onClick={() => onPreviewResume(resume)}
                        className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-charcoal-700 bg-sand-100 hover:bg-sand-200 border border-border-subtle transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5 text-charcoal-500" />
                        <span>View</span>
                      </button>

                      {onDownloadResume && (
                        <button
                          onClick={() => onDownloadResume(resume)}
                          className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-sage-800 bg-sage-50 hover:bg-sage-100 border border-sage-200 transition-colors"
                          title="Download Resume PDF"
                        >
                          <Download className="w-3.5 h-3.5 text-sage-700" />
                          <span>Download</span>
                        </button>
                      )}

                      {resume.isDefault ? (
                        <span className="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-sage-800 bg-sage-50 border border-sage-200">
                          <Check className="w-3.5 h-3.5 text-sage-700" />
                          <span>Selected</span>
                        </span>
                      ) : (
                        <button
                          onClick={() => onSetDefaultResume(resume.id)}
                          className="flex-1 inline-flex items-center justify-center px-2.5 py-1.5 rounded-lg text-xs font-medium text-charcoal-600 hover:text-charcoal hover:bg-sand-200 border border-border-subtle transition-colors"
                        >
                          Make Default
                        </button>
                      )}

                      {onDeleteResume && confirmDeleteId !== resume.id && (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(resume.id)}
                          className="p-1.5 rounded-lg text-clay-600 hover:text-clay-800 bg-clay-50 hover:bg-clay-100 border border-clay-200 transition-colors"
                          title="Delete Resume"
                          aria-label={`Delete ${resume.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>

                    {onDeleteResume && confirmDeleteId === resume.id && (
                      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-clay-50 border border-clay-200 text-[11px]">
                        <span className="font-semibold text-clay-800">Delete this resume?</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteResume(resume.id);
                              setConfirmDeleteId(null);
                            }}
                            className="px-2 py-0.5 rounded bg-clay-600 hover:bg-clay-700 text-white font-bold transition-colors"
                          >
                            Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-0.5 rounded bg-white hover:bg-sand-100 text-charcoal-700 border border-border-subtle font-semibold transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                </div>
              ))}
            </div>
          )}

          <p className="text-[11px] text-charcoal-500">
            Note: The default resume is automatically attached when you click Apply on a drive, but you can choose another version in the application dialog.
          </p>
        </div>
      )}

    </div>
  );
}
