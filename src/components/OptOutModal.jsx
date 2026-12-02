import React, { useState } from 'react';
import { 
  X, 
  AlertTriangle, 
  ChevronDown 
} from 'lucide-react';
import { optOutReasonOptions } from '../data/mockData';

export default function OptOutModal({ 
  drive, 
  isOpen, 
  onClose, 
  onSubmitOptOut 
}) {
  const [reason, setReason] = useState('Higher Studies');
  const [remarks, setRemarks] = useState('');
  const [acknowledged, setAcknowledged] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState('');

  if (!isOpen || !drive) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reason) {
      setValidationError('Please select your reason for opting out.');
      return;
    }
    if (!acknowledged) {
      setValidationError('Please acknowledge the T&P placement policy checkbox.');
      return;
    }

    setSubmitting(true);
    setValidationError('');

    setTimeout(() => {
      onSubmitOptOut(drive.id, reason, remarks);
      setSubmitting(false);
      onClose();
    }, 350);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-charcoal-900/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
      <div 
        className="bg-surface w-full max-w-lg rounded-2xl shadow-modal border border-border-subtle overflow-hidden flex flex-col animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 bg-clay-50/70 border-b border-clay-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-base text-charcoal">Decline Drive / Opt-Out</h3>
            <p className="text-xs text-charcoal-600 mt-0.5">{drive.companyName} • {drive.role}</p>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg text-charcoal-400 hover:text-charcoal hover:bg-clay-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 text-xs">
          
          <p className="text-[11px] text-charcoal-600 leading-relaxed bg-sand-50 p-3 rounded-xl border border-border-subtle">
            Declining this drive logs your decision with the college placement office. You will not be scheduled for online tests or interviews with {drive.companyName}.
          </p>

          {/* Reason Dropdown */}
          <div>
            <label className="block font-bold text-charcoal mb-1">
              Select Primary Reason <span className="text-clay-600">*</span>
            </label>
            <div className="relative">
              <select
                value={reason}
                onChange={(e) => {
                  setReason(e.target.value);
                  setValidationError('');
                }}
                className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-clay-500 text-charcoal text-xs appearance-none pr-8 font-medium cursor-pointer"
              >
                {optOutReasonOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-charcoal-400 absolute right-3 top-2.5 pointer-events-none" />
            </div>
          </div>

          {/* Remarks */}
          <div>
            <label className="block font-bold text-charcoal mb-1">
              Brief Explanation <span className="text-charcoal-400 font-normal">(Optional)</span>
            </label>
            <textarea
              rows={2}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. Taking GRE in December, or already accepted offer from another firm..."
              className="w-full px-3 py-2 rounded-xl border border-border-subtle bg-sand-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-clay-500 text-charcoal text-xs resize-none"
            />
          </div>

          {/* Checkbox */}
          <div className="pt-1">
            <label className="flex items-start gap-2 cursor-pointer bg-clay-50/40 p-3 rounded-xl border border-clay-200">
              <input
                type="checkbox"
                checked={acknowledged}
                onChange={(e) => {
                  setAcknowledged(e.target.checked);
                  if (e.target.checked) setValidationError('');
                }}
                className="mt-0.5 rounded text-clay-600 focus:ring-clay-500 w-4 h-4 border-border-strong cursor-pointer"
              />
              <span className="text-[11px] text-charcoal-700 leading-relaxed">
                I understand this will withdraw my name from the {drive.companyName} applicant pool. I can revert this decision before the registration deadline ({drive.deadline}) if slots remain open.
              </span>
            </label>
          </div>

          {validationError && (
            <div className="text-clay-600 text-[11px] font-medium flex items-center gap-1.5 bg-clay-50 p-2.5 rounded-lg border border-clay-200">
              <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Actions */}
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
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-clay-600 hover:bg-clay-700 disabled:opacity-50"
            >
              {submitting ? 'Recording...' : 'Confirm Opt-Out'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
