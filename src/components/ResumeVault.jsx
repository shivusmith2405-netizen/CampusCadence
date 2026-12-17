import React, { useState } from 'react';
import {
  FileText,
  UploadCloud,
  FilePlus2,
  Eye,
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
  onDeleteResume
}) {
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  return (
    <div className="flex flex-col gap-gutter-md">
      {/* Header Row matching mockup */}
      <div className="flex items-center justify-between gap-gutter-sm">
        <h2 id="vault-heading" className="font-headline text-headline-md text-light-on-surface">
          Resume vault
        </h2>
        <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums">
          {resumes.length} {resumes.length === 1 ? 'PDF' : 'PDFs'}
        </span>
      </div>

      {/* Elevated Hairline Card */}
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden shadow-subtle">
        <div className="p-gutter-md border-b border-light-outline-variant bg-light-surface-container-low space-y-3">
          <p className="font-body text-body-sm text-light-on-surface-variant">
            Switch your active default tag in one click, or preview any PDF before attaching it.
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {onOpenCreateModal && (
              <button
                onClick={onOpenCreateModal}
                className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded-full font-label text-label-sm text-light-on-primary bg-light-primary hover:opacity-90 transition-opacity"
              >
                <FilePlus2 className="w-3.5 h-3.5" />
                <span>Create Resume</span>
              </button>
            )}
            <button
              onClick={onOpenUploadModal}
              className="inline-flex items-center gap-1.5 px-gutter-md py-1.5 rounded-full font-label text-label-sm text-light-on-surface bg-light-surface-container-lowest border border-light-outline-variant hover:bg-light-surface-container transition-colors"
            >
              <UploadCloud className="w-3.5 h-3.5 text-light-on-surface-variant" />
              <span>Upload PDF</span>
            </button>
          </div>
        </div>

        {resumes.length === 0 ? (
          <div className="text-center py-8 px-4 bg-light-surface-container-lowest">
            <UploadCloud className="w-9 h-9 text-light-outline mx-auto mb-2" />
            <p className="font-title text-title-md text-light-on-surface">No resumes in your vault yet</p>
            <p className="font-body text-body-sm text-light-on-surface-variant mt-1">
              Create an ATS-friendly resume or upload an existing PDF to apply for drives.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-light-outline-variant">
            {resumes.map((resume) => (
              <div
                key={resume.id}
                className={`p-gutter-md flex flex-col gap-gutter-sm transition-colors ${
                  resume.isDefault
                    ? 'bg-light-surface-container-low/50'
                    : 'bg-light-surface-container-lowest'
                }`}
              >
                <div className="flex items-start justify-between gap-gutter-sm">
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <FileText
                      className={`w-4 h-4 shrink-0 ${
                        resume.isDefault ? 'text-light-primary' : 'text-light-on-surface-variant'
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="font-title text-title-md text-light-on-surface truncate">
                        {resume.name}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {resume.tag || resume.category || 'Tech'}
                        {resume.size ? ` • ${resume.size}` : ''}
                      </p>
                    </div>
                  </div>

                  {resume.isDefault && (
                    <span className="px-gutter-sm py-0.5 rounded-full bg-peach-glow text-light-on-surface font-label text-label-sm shrink-0">
                      Active
                    </span>
                  )}
                </div>

                {resume.tags && resume.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {resume.tags.slice(0, 3).map((tag, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-full font-label text-[11px] bg-light-secondary-container text-plum-deep border border-light-outline-variant"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1">
                  <button
                    onClick={() => onPreviewResume(resume)}
                    className="inline-flex items-center gap-1 px-gutter-md py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-container-low transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5 text-light-on-surface-variant" />
                    <span>Preview</span>
                  </button>

                  {onDownloadResume && (
                    <button
                      onClick={() => onDownloadResume(resume)}
                      className="inline-flex items-center gap-1 px-gutter-sm py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-sm hover:bg-light-surface-container-low transition-colors"
                      title="Download Resume PDF"
                    >
                      <Download className="w-3.5 h-3.5 text-light-primary" />
                    </button>
                  )}

                  {!resume.isDefault && (
                    <button
                      onClick={() => onSetDefaultResume(resume.id)}
                      className="inline-flex items-center gap-1 px-gutter-md py-1 rounded-full text-light-primary hover:bg-light-primary-container/50 font-label text-label-sm transition-colors"
                    >
                      <span>Set active</span>
                    </button>
                  )}

                  {onDeleteResume && confirmDeleteId !== resume.id && (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(resume.id)}
                      className="p-1.5 rounded-full text-light-error hover:bg-light-error-container/60 transition-colors"
                      title="Delete Resume"
                      aria-label={`Delete ${resume.name}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {onDeleteResume && confirmDeleteId === resume.id && (
                  <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-md bg-light-error-container/50 border border-light-error/30 text-[11px]">
                    <span className="font-semibold text-light-on-error-container">Delete this resume?</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteResume(resume.id);
                          setConfirmDeleteId(null);
                        }}
                        className="px-2.5 py-0.5 rounded-full bg-light-error text-light-on-error font-bold"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="px-2.5 py-0.5 rounded-full bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant font-semibold"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
