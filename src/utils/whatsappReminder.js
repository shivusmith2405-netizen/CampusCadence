/**
 * Automated WhatsApp Deadline Reminder Engine for RRCE Placement Portal
 * Triggers 2 days before a drive's registration deadline for eligible students
 * who have not yet applied or opted out.
 */

export function parseLocalDate(dateStr) {
  if (!dateStr) return null;
  const trimmed = String(dateStr).trim();
  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (isoMatch) {
    return new Date(Number(isoMatch[1]), Number(isoMatch[2]) - 1, Number(isoMatch[3]));
  }
  const parsed = new Date(trimmed);
  if (isNaN(parsed.getTime())) return null;
  return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
}

export function getDriveDeadlineStatus(deadlineStr) {
  const deadlineDate = parseLocalDate(deadlineStr);
  if (!deadlineDate) {
    return {
      valid: false,
      daysLeft: null,
      triggerDateStr: '',
      isTriggerWindow: false,
      isExpired: false
    };
  }

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const msPerDay = 1000 * 60 * 60 * 24;
  const daysLeft = Math.round((deadlineDate.getTime() - today.getTime()) / msPerDay);

  const triggerDate = new Date(deadlineDate);
  triggerDate.setDate(triggerDate.getDate() - 2);

  const triggerDateStr = triggerDate.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });

  return {
    valid: true,
    daysLeft,
    triggerDateStr,
    isTriggerWindow: daysLeft >= 0 && daysLeft <= 2,
    isExpired: daysLeft < 0
  };
}

export function formatWhatsAppPhone(rawPhone) {
  if (!rawPhone) return '';
  const digits = String(rawPhone).replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 10) return `91${digits}`;
  if (digits.startsWith('0') && digits.length === 11) return `91${digits.slice(1)}`;
  return digits;
}

export function buildReminderMessage(student, drive, daysLeft) {
  const name = student?.name?.trim() || student?.studentName?.trim() || 'Student';
  const usn = student?.usn || '';
  const company = drive?.companyName || 'Company Drive';
  const role = drive?.role || 'Role';
  const pkg = drive?.package ? ` (${drive.package})` : '';
  const deadlineLabel =
    daysLeft === 0
      ? 'today'
      : daysLeft === 1
        ? 'tomorrow'
        : `in ${daysLeft} days (${drive?.deadline || ''})`;

  return `Hello ${name}${usn ? ` (${usn})` : ''}, reminder from RRCE Placement Cell: You are eligible for ${company} - ${role}${pkg}. Registration closes ${deadlineLabel}. Please Apply or submit Opt-Out in the RRCE Placement Portal before the deadline.`;
}

export function buildWhatsAppWebUrl(student, drive, daysLeft) {
  const phone = formatWhatsAppPhone(student?.phone);
  if (!phone) return null;
  const text = buildReminderMessage(student, drive, daysLeft ?? 2);
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export async function dispatchWhatsAppViaWebhook(webhookUrl, authToken, payload) {
  if (!webhookUrl) {
    return { ok: false, error: 'No WhatsApp webhook URL configured.' };
  }

  try {
    const headers = { 'Content-Type': 'application/json' };
    if (authToken) {
      headers['Authorization'] = `Bearer ${authToken}`;
    }

    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      return { ok: false, error: errText || `HTTP ${res.status}` };
    }

    return { ok: true };
  } catch (err) {
    return { ok: false, error: err?.message || 'Network request failed' };
  }
}
