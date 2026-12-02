import React, { useState } from 'react';
import { 
  X, 
  FileSpreadsheet, 
  Download 
} from 'lucide-react';

export default function HrExportModal({ 
  drive, 
  applications, 
  isOpen, 
  onClose, 
  onNotify 
}) {
  const [columns, setColumns] = useState({
    usn: { label: 'USN (University Seat No)', checked: true },
    name: { label: 'Candidate Full Name', checked: true },
    email: { label: 'College Email ID', checked: true },
    phone: { label: 'Contact Phone Number', checked: false },
    branch: { label: 'Engineering Branch', checked: true },
    cgpa: { label: 'Cumulative CGPA', checked: true },
    backlogs: { label: 'Active Arrears / Backlogs', checked: true },
    resume: { label: 'Submitted Resume File Name', checked: true },
    status: { label: 'Current Recruitment Status', checked: true },
    optOutReason: { label: 'Opt-Out Reason (if applicable)', checked: false },
    appliedDate: { label: 'Submission Timestamp', checked: true },
  });

  const [includeOptedOut, setIncludeOptedOut] = useState(false);
  const [exporting, setExporting] = useState(false);

  if (!isOpen || !drive) return null;

  const toggleColumn = (key) => {
    setColumns({
      ...columns,
      [key]: { ...columns[key], checked: !columns[key].checked }
    });
  };

  const selectAll = (status) => {
    const updated = {};
    Object.keys(columns).forEach(k => {
      updated[k] = { ...columns[k], checked: status };
    });
    setColumns(updated);
  };

  const handleDownload = () => {
    setExporting(true);

    setTimeout(() => {
      const targetApps = applications.filter(a => {
        if (a.driveId !== drive.id) return false;
        if (!includeOptedOut && a.type === 'opt_out') return false;
        return true;
      });

      const activeKeys = Object.keys(columns).filter(k => columns[k].checked);
      const headerRow = activeKeys.map(k => `"${columns[k].label}"`).join(',');

      const dataRows = targetApps.map(app => {
        const row = [];
        if (columns.usn.checked) row.push(`"${app.usn || ''}"`);
        if (columns.name.checked) row.push(`"${app.studentName || ''}"`);
        if (columns.email.checked) row.push(`"${app.email || ''}"`);
        if (columns.phone.checked) row.push(`"${app.phone || '+91 98450 00000'}"`);
        if (columns.branch.checked) row.push(`"${app.branch || ''}"`);
        if (columns.cgpa.checked) row.push(`"${app.cgpa || ''}"`);
        if (columns.backlogs.checked) row.push(`"${app.backlogs ?? 0}"`);
        if (columns.resume.checked) row.push(`"${app.attachedResumeName || 'N/A'}"`);
        if (columns.status.checked) row.push(`"${app.status || 'Applied'}"`);
        if (columns.optOutReason.checked) row.push(`"${app.optOutReason || 'N/A'}"`);
        if (columns.appliedDate.checked) row.push(`"${app.appliedDate || ''}"`);
        return row.join(',');
      });

      const csvContent = [headerRow, ...dataRows].join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const sanitizedCompany = drive.companyName.replace(/[^a-zA-Z0-9]/g, '_');
      link.download = `${sanitizedCompany}_Applicants_List.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setExporting(false);
      if (onNotify) {
        onNotify(`Exported ${targetApps.length} candidate rows for ${drive.companyName}`);
      }
      onClose();
    }, 350);
  };

  const selectedCount = Object.values(columns).filter(c => c.checked).length;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-charcoal-900/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div 
        className="bg-surface w-full max-w-lg rounded-2xl shadow-modal border border-border-subtle overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-sand-100 border-b border-border-subtle flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base text-charcoal">Export Applicants for HR</h3>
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
          
          <div className="flex items-center justify-between pb-2 border-b border-border-subtle">
            <span className="font-semibold text-charcoal">
              Select Columns ({selectedCount} of {Object.keys(columns).length})
            </span>
            <div className="flex items-center gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => selectAll(true)}
                className="text-sage-800 font-semibold hover:underline"
              >
                Select All
              </button>
              <span className="text-charcoal-300">•</span>
              <button
                type="button"
                onClick={() => selectAll(false)}
                className="text-charcoal-500 hover:underline"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {Object.entries(columns).map(([key, col]) => (
              <label
                key={key}
                className={`p-2.5 rounded-xl border flex items-center gap-2.5 cursor-pointer transition-colors ${
                  col.checked
                    ? 'border-sage-300 bg-sage-50/50 text-charcoal font-medium'
                    : 'border-border-subtle bg-white text-charcoal-500 hover:bg-sand-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={col.checked}
                  onChange={() => toggleColumn(key)}
                  className="rounded text-sage-600 focus:ring-sage-500 w-4 h-4"
                />
                <span className="text-xs leading-tight">{col.label}</span>
              </label>
            ))}
          </div>

          <div className="pt-1">
            <label className="flex items-center gap-2 cursor-pointer bg-sand-50 p-2.5 rounded-xl border border-border-subtle">
              <input
                type="checkbox"
                checked={includeOptedOut}
                onChange={(e) => setIncludeOptedOut(e.target.checked)}
                className="rounded text-sage-600 focus:ring-sage-500 w-4 h-4"
              />
              <span className="text-charcoal-700 text-[11px]">
                Include opted-out students (with stated reason)
              </span>
            </label>
          </div>

        </div>

        {/* Footer */}
        <div className="px-5 py-3.5 bg-sand-100 border-t border-border-subtle flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={exporting}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold text-charcoal-700 bg-white hover:bg-sand-200 border border-border-subtle"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={selectedCount === 0 || exporting}
            onClick={handleDownload}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-sage-600 hover:bg-sage-700 disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>{exporting ? 'Generating...' : 'Download Excel File'}</span>
          </button>
        </div>

      </div>
    </div>
  );
}
