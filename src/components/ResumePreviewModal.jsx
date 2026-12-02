import React from 'react';
import { 
  X, 
  FileText, 
  Download, 
  GraduationCap, 
  Code2, 
  Briefcase,
  Star
} from 'lucide-react';

export default function ResumePreviewModal({ 
  resume, 
  student, 
  isOpen, 
  onClose, 
  onSetDefault 
}) {
  if (!isOpen || !resume) return null;

  const handleDownload = () => {
    const text = `RESUME - ${student.name.toUpperCase()}
======================================================
Candidate: ${student.name}
USN: ${student.usn} | Department: ${student.branchFullName}
Email: ${student.email} | Phone: ${student.phone}
Target Focus: ${resume.category}
File: ${resume.name}

ACADEMIC QUALIFICATIONS:
- B.E. in ${student.branchFullName} (2021 – 2025)
  M.S. Ramaiah Institute of Technology, Bengaluru
  Cumulative CGPA: ${student.cgpa} / 10.0 (Semesters 1 to 6)
  Active Arrears: Nil

TECHNICAL SKILLS:
${resume.tags.map(t => `- ${t}`).join('\n')}

PROJECT HIGHLIGHTS:
1. Distributed Order Management Microservices
   Tech Stack: React, Node.js, Express, PostgreSQL, Docker
   - Developed resilient event-driven order checkout flow with transactional consistency.
   - Containerized services and optimized database queries with indexed joins.

2. Collaborative Workspace & Task Tracker
   Tech Stack: TypeScript, React, Tailwind CSS, Redis
   - Implemented real-time board updates with WebSocket listeners and optimistic UI updates.

INTERNSHIP:
- Software Engineering Intern at Bangalore Cloud Labs (June 2024 – August 2024)
  Worked on REST API services, unit tests with Jest, and CI/CD pipelines.

======================================================
`;

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = resume.name.replace('.pdf', '.txt');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-charcoal-900/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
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
              <p className="text-[11px] text-charcoal-500">{resume.category} • {resume.size}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-charcoal-700 bg-white border border-border-subtle hover:bg-sand-100 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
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
                <h1 className="text-xl font-bold text-charcoal">{student.name}</h1>
                <p className="font-medium text-sage-800 text-xs mt-0.5">{student.branchFullName} ({student.branch})</p>
                <div className="flex flex-wrap gap-2 text-[11px] text-charcoal-500 mt-1.5 font-mono">
                  <span>USN: {student.usn}</span>
                  <span>•</span>
                  <span>{student.email}</span>
                  <span>•</span>
                  <span>{student.phone}</span>
                </div>
              </div>

              <div className="sm:text-right bg-sand-50 p-2.5 rounded-lg border border-border-subtle">
                <span className="text-[10px] uppercase font-bold text-charcoal-400 block">Undergraduate Aggregate</span>
                <span className="text-base font-extrabold text-sage-800">{student.cgpa} CGPA</span>
                <span className="text-[10px] text-charcoal-500 block">0 Standing Backlogs</span>
              </div>
            </div>

            {/* Profile Focus */}
            <div>
              <h5 className="font-bold text-xs uppercase text-charcoal-500 tracking-wider mb-1">
                Candidate Focus
              </h5>
              <p className="text-xs text-charcoal-600 leading-relaxed bg-sand-50/70 p-2.5 rounded-lg border border-border-subtle">
                {resume.summary}
              </p>
            </div>

            {/* Skills */}
            <div>
              <h5 className="font-bold text-xs uppercase text-charcoal-500 tracking-wider mb-1.5">
                Technical Skills & Tools
              </h5>
              <div className="flex flex-wrap gap-1.5">
                {resume.tags.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-0.5 rounded text-xs bg-sand-100 text-charcoal-700 border border-border-subtle font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Academic Snapshot */}
            <div>
              <h5 className="font-bold text-xs uppercase text-charcoal-500 tracking-wider mb-1.5">
                Education
              </h5>
              <div className="flex justify-between items-start text-xs">
                <div>
                  <div className="font-semibold text-charcoal">Bachelor of Engineering ({student.branch})</div>
                  <div className="text-charcoal-500 text-[11px]">M.S. Ramaiah Institute of Technology • Batch 2021–25</div>
                </div>
                <div className="text-right font-semibold text-sage-800">
                  {student.cgpa} / 10.0
                </div>
              </div>
            </div>

            {/* Projects */}
            <div>
              <h5 className="font-bold text-xs uppercase text-charcoal-500 tracking-wider mb-1.5">
                Key Academic Projects
              </h5>
              <div className="space-y-2 text-xs">
                <div className="p-2.5 bg-sand-50/60 rounded-lg border border-border-subtle">
                  <div className="font-semibold text-charcoal">Distributed Order Processing Microservices</div>
                  <p className="text-charcoal-600 text-[11px] mt-0.5">
                    Engineered asynchronous messaging pipelines and PostgreSQL relational schemas for high-traffic commerce workflows.
                  </p>
                </div>
                <div className="p-2.5 bg-sand-50/60 rounded-lg border border-border-subtle">
                  <div className="font-semibold text-charcoal">Real-Time Team Workspace Application</div>
                  <p className="text-charcoal-600 text-[11px] mt-0.5">
                    Built single-page user interface using React and TypeScript with optimistic client caching and real-time state synchronization.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-sand-100 border-t border-border-subtle flex items-center justify-between">
          <span className="text-[11px] text-charcoal-500">
            Uploaded to Student Vault on {resume.lastUpdated}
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
