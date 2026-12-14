import React, { useState } from 'react';
import { X, UploadCloud, FileText, Plus, Trash2, CheckCircle2 } from 'lucide-react';

export default function UploadResumeModal({ isOpen, onClose, onAddResume }) {
  const [fileName, setFileName] = useState('');
  const [fileSizeStr, setFileSizeStr] = useState('');
  const [fileDataUrl, setFileDataUrl] = useState('');
  const [rawFile, setRawFile] = useState(null);
  const [category, setCategory] = useState('Full-Stack & Web Engineering');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState([]);
  const [summary, setSummary] = useState('');
  const [setAsDefault, setSetAsDefault] = useState(false);

  if (!isOpen) return null;

  const resetForm = () => {
    setFileName('');
    setFileSizeStr('');
    setFileDataUrl('');
    setRawFile(null);
    setCategory('Full-Stack & Web Engineering');
    setTagInput('');
    setTags([]);
    setSummary('');
    setSetAsDefault(false);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setRawFile(file);
      setFileName(file.name);
      const sizeKb = Math.round(file.size / 1024);
      setFileSizeStr(sizeKb > 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`);
      if (file.size <= 1.5 * 1024 * 1024) {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') {
            setFileDataUrl(reader.result);
          }
        };
        reader.readAsDataURL(file);
      } else {
        setFileDataUrl('');
      }
    }
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!fileName.trim()) return;

    const finalName = fileName.trim().endsWith('.pdf') 
      ? fileName.trim() 
      : `${fileName.trim()}.pdf`;

    const newResume = {
      id: `res-${Date.now()}`,
      name: finalName,
      category: category,
      size: fileSizeStr || `${Math.floor(Math.random() * 80 + 150)} KB`,
      lastUpdated: 'Just now',
      isDefault: setAsDefault,
      tags: tags.length > 0 ? tags : ['General', 'Technical'],
      downloads: 0,
      fileType: 'application/pdf',
      source: 'uploaded',
      rawFile: rawFile || undefined,
      fileDataUrl: fileDataUrl || undefined,
      summary: summary.trim() || `Candidate resume tailored for ${category} roles.`
    };

    onAddResume(newResume);
    resetForm();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-charcoal-900/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200">
      <div 
        className="bg-surface w-full max-w-lg rounded-2xl shadow-modal border border-border-subtle overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-sand-100/70 border-b border-border-subtle flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sage-50 border border-sage-200 text-sage-700 flex items-center justify-center">
              <UploadCloud className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-charcoal">Upload Resume Version</h3>
              <p className="text-[11px] text-charcoal-500">Store and index a new version in your Vault</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg text-charcoal-400 hover:text-charcoal hover:bg-sand-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          
          {/* File Upload Drop Area */}
          <label 
            htmlFor="resume-file-input"
            className="border-2 border-dashed border-border-strong rounded-xl p-6 text-center hover:bg-sand-50 transition-colors bg-sand-100/30 cursor-pointer block"
          >
            <UploadCloud className="w-8 h-8 text-sage-600 mx-auto mb-2" />
            <p className="font-semibold text-charcoal">
              {fileName ? fileName : 'Click to browse & select your PDF resume'}
            </p>
            <p className="text-[11px] text-charcoal-500 mt-1">
              {fileSizeStr ? `File Size: ${fileSizeStr}` : 'PDF format up to 5MB (ATS-Compliant format)'}
            </p>
            <input 
              id="resume-file-input"
              type="file" 
              accept=".pdf" 
              onChange={handleFileChange} 
              className="hidden" 
            />
          </label>

          <div>
            <label className="block font-semibold text-charcoal mb-1">File Name</label>
            <input
              type="text"
              required
              placeholder="e.g. SRE_DevOps_Resume.pdf"
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-500 text-charcoal text-xs"
            />
          </div>

          <div>
            <label className="block font-semibold text-charcoal mb-1">Role Focus / Track</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-500 text-charcoal text-xs"
            >
              <option value="Full-Stack & Web Engineering">Full-Stack & Web Engineering</option>
              <option value="AI / ML & Data Science">AI / ML & Data Science</option>
              <option value="Systems & Core Software">Systems & Core Software</option>
              <option value="DevOps, SRE & Cloud">DevOps, SRE & Cloud</option>
              <option value="Mobile Application Development">Mobile Application Development</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-charcoal mb-1">Target Skill Tags</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Add a tag (e.g. Kubernetes, Golang)"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                className="flex-1 px-3 py-1.5 rounded-xl border border-border-subtle bg-sand-50 text-xs"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-3 py-1.5 rounded-xl bg-sand-200 hover:bg-sand-300 font-semibold text-charcoal text-xs"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sage-50 text-sage-800 border border-sage-200 text-[11px]"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="hover:text-clay-600"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-semibold text-charcoal mb-1">Summary / Focus Notes</label>
            <textarea
              rows={2}
              placeholder="Highlight special coursework or targeted job profiles..."
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sage-500 text-charcoal text-xs resize-none"
            />
          </div>

          <div className="pt-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={setAsDefault}
                onChange={(e) => setSetAsDefault(e.target.checked)}
                className="rounded text-sage-600 focus:ring-sage-500 w-4 h-4 border-border-strong"
              />
              <span className="text-charcoal-700 font-medium">Set as primary default resume for upcoming drives</span>
            </label>
          </div>

          <div className="pt-3 border-t border-border-subtle flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-charcoal-700 bg-sand-100 hover:bg-sand-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-sage-600 hover:bg-sage-700 transition-colors shadow-subtle"
            >
              Save to Vault
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
