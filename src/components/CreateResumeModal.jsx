import React, { useEffect, useState } from 'react';
import {
  X,
  FilePlus2,
  Plus,
  Trash2,
  Download,
  Save,
  User,
  Code2,
  FolderGit2,
  Briefcase,
  Award
} from 'lucide-react';
import { downloadResumeFile } from '../utils/resumeDownload';

const TRACK_OPTIONS = [
  'Full-Stack & Web Engineering',
  'AI / ML & Data Science',
  'Systems & Core Software',
  'DevOps, SRE & Cloud',
  'Mobile Application Development',
  'Core Engineering'
];

export default function CreateResumeModal({
  isOpen,
  onClose,
  onAddResume,
  student
}) {
  const buildDefaultFileName = () => {
    const cleanName = (student?.name || student?.usn || 'Student')
      .trim()
      .replace(/[^a-zA-Z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');
    return `${cleanName || 'Student'}_Resume.pdf`;
  };

  const [resumeName, setResumeName] = useState(buildDefaultFileName);
  const [category, setCategory] = useState(TRACK_OPTIONS[0]);
  const [fullName, setFullName] = useState(student?.name || '');
  const [email, setEmail] = useState(student?.email || '');
  const [phone, setPhone] = useState(student?.phone || '');
  const [linkedin, setLinkedin] = useState('');
  const [github, setGithub] = useState('');
  const [summary, setSummary] = useState('');
  const [skillInput, setSkillInput] = useState('');
  const [skills, setSkills] = useState([]);
  const [projects, setProjects] = useState([
    { title: '', techStack: '', description: '' }
  ]);
  const [internships, setInternships] = useState([]);
  const [certifications, setCertifications] = useState('');
  const [setAsDefault, setSetAsDefault] = useState(true);

  const resetToStudentDefaults = () => {
    setResumeName(buildDefaultFileName());
    setCategory(TRACK_OPTIONS[0]);
    setFullName(student?.name || '');
    setEmail(student?.email || '');
    setPhone(student?.phone || '');
    setLinkedin('');
    setGithub('');
    setSummary('');
    setSkillInput('');
    setSkills([]);
    setProjects([{ title: '', techStack: '', description: '' }]);
    setInternships([]);
    setCertifications('');
    setSetAsDefault(true);
  };

  useEffect(() => {
    if (isOpen) {
      resetToStudentDefaults();
    }
  }, [isOpen, student?.usn, student?.name, student?.email, student?.phone]);

  if (!isOpen) return null;

  const handleAddSkill = () => {
    const parts = skillInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s && !skills.includes(s));
    if (parts.length > 0) {
      setSkills((prev) => [...prev, ...parts]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setSkills((prev) => prev.filter((s) => s !== skillToRemove));
  };

  const updateProject = (idx, field, value) => {
    setProjects((prev) =>
      prev.map((proj, i) => (i === idx ? { ...proj, [field]: value } : proj))
    );
  };

  const addProjectRow = () => {
    setProjects((prev) => [...prev, { title: '', techStack: '', description: '' }]);
  };

  const removeProjectRow = (idx) => {
    setProjects((prev) => (prev.length > 1 ? prev.filter((_, i) => i !== idx) : prev));
  };

  const updateInternship = (idx, field, value) => {
    setInternships((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: value } : item))
    );
  };

  const addInternshipRow = () => {
    setInternships((prev) => [
      ...prev,
      { role: '', company: '', duration: '', description: '' }
    ]);
  };

  const removeInternshipRow = (idx) => {
    setInternships((prev) => prev.filter((_, i) => i !== idx));
  };

  const buildResumeObject = () => {
    const rawName = resumeName.trim() || buildDefaultFileName();
    const finalName = rawName.toLowerCase().endsWith('.pdf') ? rawName : `${rawName}.pdf`;

    const cleanProjects = projects.filter(
      (p) => p.title.trim() || p.techStack.trim() || p.description.trim()
    );
    const cleanInternships = internships.filter(
      (i) => i.role.trim() || i.company.trim() || i.description.trim()
    );
    const certList = certifications
      .split('\n')
      .map((c) => c.trim())
      .filter(Boolean);

    const structuredData = {
      fullName: fullName.trim() || student?.name || '',
      usn: student?.usn || '',
      branch: student?.branch || '',
      branchFullName: student?.branchFullName || student?.branch || '',
      semester: student?.semester || '7th Semester',
      email: email.trim() || student?.email || '',
      phone: phone.trim() || student?.phone || '',
      linkedin: linkedin.trim(),
      github: github.trim(),
      cgpa: student?.cgpa !== undefined ? student.cgpa : '',
      tenthPercentage: student?.tenthPercentage || '',
      twelfthPercentage: student?.twelfthPercentage || '',
      activeBacklogs: student?.activeBacklogs ?? 0,
      summary: summary.trim(),
      skills,
      projects: cleanProjects,
      internships: cleanInternships,
      certifications: certList
    };

    const approxBytes = JSON.stringify(structuredData).length + 2400;
    const sizeKb = Math.max(12, Math.round(approxBytes / 1024));

    return {
      id: `res-${Date.now()}`,
      name: finalName,
      category,
      size: `${sizeKb} KB`,
      lastUpdated: 'Just now',
      isDefault: setAsDefault,
      tags: skills.length > 0 ? skills : [student?.branch || 'Engineering'],
      downloads: 0,
      fileType: 'application/pdf',
      source: 'created',
      summary: summary.trim() || `Resume tailored for ${category} roles.`,
      structuredData
    };
  };

  const handleSave = (e, shouldDownload = false) => {
    e.preventDefault();
    if (!fullName.trim() && !student?.name?.trim()) return;

    const newResume = buildResumeObject();
    onAddResume(newResume);

    if (shouldDownload) {
      downloadResumeFile(newResume, student);
    }

    resetToStudentDefaults();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-charcoal-900/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="bg-surface w-full max-w-3xl rounded-2xl shadow-modal border border-border-subtle overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-sand-100 border-b border-border-subtle flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-sage-600 text-white flex items-center justify-center shadow-subtle">
              <FilePlus2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-base text-charcoal">Create Resume Builder</h3>
              <p className="text-[11px] text-charcoal-500">
                Build an ATS-friendly resume using your RRCE academic profile — saved to Vault & ready to download as PDF
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-charcoal-400 hover:text-charcoal hover:bg-sand-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          id="create-resume-form"
          onSubmit={(e) => handleSave(e, false)}
          className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 bg-sand-50/40 text-xs"
        >
          {/* Resume Version Settings */}
          <div className="bg-white p-4 rounded-xl border border-border-subtle shadow-subtle space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-charcoal mb-1">
                  Resume File Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Naveen_FullStack_Resume.pdf"
                  value={resumeName}
                  onChange={(e) => setResumeName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs font-medium"
                />
              </div>

              <div>
                <label className="block font-semibold text-charcoal mb-1">
                  Role Focus / Track *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs font-medium"
                >
                  {TRACK_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer pt-0.5">
              <input
                type="checkbox"
                checked={setAsDefault}
                onChange={(e) => setSetAsDefault(e.target.checked)}
                className="rounded text-sage-600 focus:ring-sage-500 w-4 h-4"
              />
              <span className="text-charcoal-700 font-medium">
                Set as primary default resume in Resume Vault
              </span>
            </label>
          </div>

          {/* Personal & Contact Info */}
          <div className="bg-white p-4 rounded-xl border border-border-subtle shadow-subtle space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-border-subtle">
              <h4 className="font-bold uppercase tracking-wider text-charcoal flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-sage-600" />
                <span>Candidate Header & Links</span>
              </h4>
              <span className="text-[10px] text-charcoal-400">
                Education auto-synced from profile ({student?.usn || 'USN'} • CGPA {student?.cgpa || '—'})
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-charcoal mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your Full Name"
                  className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-charcoal mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@rrce.org"
                  className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-charcoal mb-1">Phone Number *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-charcoal mb-1">
                  LinkedIn Profile (Optional)
                </label>
                <input
                  type="text"
                  value={linkedin}
                  onChange={(e) => setLinkedin(e.target.value)}
                  placeholder="linkedin.com/in/username"
                  className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-charcoal mb-1">
                  GitHub / Portfolio URL (Optional)
                </label>
                <input
                  type="text"
                  value={github}
                  onChange={(e) => setGithub(e.target.value)}
                  placeholder="github.com/username"
                  className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-charcoal mb-1">
                Career Summary / Objective
              </label>
              <textarea
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Brief overview of your engineering strengths, tech stack, and career objective..."
                className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs resize-none"
              />
            </div>
          </div>

          {/* Technical Skills */}
          <div className="bg-white p-4 rounded-xl border border-border-subtle shadow-subtle space-y-3">
            <h4 className="font-bold uppercase tracking-wider text-charcoal flex items-center gap-1.5 pb-2 border-b border-border-subtle">
              <Code2 className="w-3.5 h-3.5 text-sage-600" />
              <span>Technical Skills</span>
            </h4>

            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Type skills separated by commas or press Enter (e.g. React, Java, Python, SQL)"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                className="flex-1 px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs"
              />
              <button
                type="button"
                onClick={handleAddSkill}
                className="px-3.5 py-2 rounded-xl bg-sand-200 hover:bg-sand-300 font-semibold text-charcoal text-xs"
              >
                Add Skill
              </button>
            </div>

            {skills.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sage-50 text-sage-800 border border-sage-200 text-[11px] font-medium"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      className="hover:text-clay-600 font-bold ml-0.5"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Projects */}
          <div className="bg-white p-4 rounded-xl border border-border-subtle shadow-subtle space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-border-subtle">
              <h4 className="font-bold uppercase tracking-wider text-charcoal flex items-center gap-1.5">
                <FolderGit2 className="w-3.5 h-3.5 text-sage-600" />
                <span>Projects</span>
              </h4>
              <button
                type="button"
                onClick={addProjectRow}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-sage-50 text-sage-800 border border-sage-200 hover:bg-sage-100"
              >
                <Plus className="w-3 h-3" />
                <span>Add Project</span>
              </button>
            </div>

            <div className="space-y-3">
              {projects.map((proj, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-sand-50/70 border border-border-subtle space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[11px] text-charcoal-600">
                      Project #{idx + 1}
                    </span>
                    {projects.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeProjectRow(idx)}
                        className="text-clay-600 hover:text-clay-800 inline-flex items-center gap-1 text-[11px] font-semibold"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove</span>
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      placeholder="Project Title"
                      value={proj.title}
                      onChange={(e) => updateProject(idx, 'title', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-border-subtle bg-white text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Tech Stack (e.g. React, Node.js, Tailwind)"
                      value={proj.techStack}
                      onChange={(e) => updateProject(idx, 'techStack', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-border-subtle bg-white text-xs"
                    />
                  </div>

                  <textarea
                    rows={2}
                    placeholder="Key highlights / what you built (one point per line)..."
                    value={proj.description}
                    onChange={(e) => updateProject(idx, 'description', e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg border border-border-subtle bg-white text-xs resize-none"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Internships / Experience (Optional) */}
          <div className="bg-white p-4 rounded-xl border border-border-subtle shadow-subtle space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-border-subtle">
              <h4 className="font-bold uppercase tracking-wider text-charcoal flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-sage-600" />
                <span>Internships / Experience (Optional)</span>
              </h4>
              <button
                type="button"
                onClick={addInternshipRow}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-sand-100 text-charcoal-700 border border-border-subtle hover:bg-sand-200"
              >
                <Plus className="w-3 h-3" />
                <span>Add Internship</span>
              </button>
            </div>

            {internships.length === 0 ? (
              <p className="text-[11px] text-charcoal-400 italic">
                No internships added yet. Click &ldquo;Add Internship&rdquo; if you have prior experience.
              </p>
            ) : (
              <div className="space-y-3">
                {internships.map((intern, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-sand-50/70 border border-border-subtle space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-[11px] text-charcoal-600">
                        Experience #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeInternshipRow(idx)}
                        className="text-clay-600 hover:text-clay-800 inline-flex items-center gap-1 text-[11px] font-semibold"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      <input
                        type="text"
                        placeholder="Role (e.g. Web Intern)"
                        value={intern.role}
                        onChange={(e) => updateInternship(idx, 'role', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border border-border-subtle bg-white text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Company Name"
                        value={intern.company}
                        onChange={(e) => updateInternship(idx, 'company', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border border-border-subtle bg-white text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Duration (e.g. Jun – Aug 2025)"
                        value={intern.duration}
                        onChange={(e) => updateInternship(idx, 'duration', e.target.value)}
                        className="w-full px-3 py-1.5 rounded-lg border border-border-subtle bg-white text-xs"
                      />
                    </div>

                    <textarea
                      rows={2}
                      placeholder="Responsibilities and achievements..."
                      value={intern.description}
                      onChange={(e) => updateInternship(idx, 'description', e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg border border-border-subtle bg-white text-xs resize-none"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Certifications & Achievements */}
          <div className="bg-white p-4 rounded-xl border border-border-subtle shadow-subtle space-y-2">
            <h4 className="font-bold uppercase tracking-wider text-charcoal flex items-center gap-1.5 pb-1.5 border-b border-border-subtle">
              <Award className="w-3.5 h-3.5 text-sage-600" />
              <span>Certifications & Achievements (Optional)</span>
            </h4>
            <textarea
              rows={2}
              value={certifications}
              onChange={(e) => setCertifications(e.target.value)}
              placeholder="Enter certifications or awards (one per line)..."
              className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white text-xs resize-none"
            />
          </div>
        </form>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-sand-100 border-t border-border-subtle flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-charcoal-700 bg-white hover:bg-sand-200 border border-border-subtle"
          >
            Cancel
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={(e) => handleSave(e, true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-sage-800 bg-sage-50 hover:bg-sage-100 border border-sage-300 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Save & Download PDF</span>
            </button>

            <button
              type="submit"
              form="create-resume-form"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-sage-600 hover:bg-sage-700 shadow-subtle transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save to Resume Vault</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
