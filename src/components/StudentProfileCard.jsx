import React from 'react';

export default function StudentProfileCard({
  student,
  onOpenProfileModal
}) {
  const displayName = student?.name?.trim() || '';
  const initials = displayName
    ? displayName.split(' ').filter(Boolean).map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'ST';

  return (
    <section
      aria-label="Student profile"
      className="rounded-md overflow-hidden bg-gradient-to-r from-plum-deep via-plum-royal to-mauve text-light-inverse-on-surface shadow-card"
    >
      {/* 7-Stop Sunset Spectrum Bar */}
      <div className="grid grid-cols-7 h-1.5" aria-hidden="true">
        <div className="bg-plum-deep" />
        <div className="bg-plum-royal" />
        <div className="bg-mauve" />
        <div className="bg-dusty-rose" />
        <div className="bg-rosewood" />
        <div className="bg-blush-clay" />
        <div className="bg-peach-glow" />
      </div>

      <div className="px-gutter-lg py-gutter-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg">
          <div
            onClick={onOpenProfileModal}
            className="flex items-center gap-gutter-md cursor-pointer group"
            title="Click to view or update your student profile"
          >
            <div className="w-12 h-12 rounded-full bg-peach-glow text-plum-deep flex items-center justify-center shrink-0 font-headline text-headline-md shadow-subtle transition-transform group-hover:scale-105">
              {initials}
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <div className="flex flex-wrap items-center gap-gutter-sm">
                <h1 className="font-headline text-headline-lg text-light-inverse-on-surface">
                  {displayName || 'Student Profile'}
                </h1>
                <span className="font-mono text-mono-md text-light-inverse-primary tabular-nums">
                  {student?.usn || 'USN'}
                </span>
              </div>

              <p className="font-body text-body-md text-light-inverse-on-surface/90">
                B.E. {student?.branchFullName || student?.branch || 'Engineering'} ({student?.branch || 'RRCE'}) • {student?.semester || '7th Semester'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
