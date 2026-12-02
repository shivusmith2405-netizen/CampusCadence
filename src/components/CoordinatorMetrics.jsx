import React from 'react';
import { 
  Users, 
  Building2, 
  FileCheck2, 
  TrendingUp 
} from 'lucide-react';

export default function CoordinatorMetrics({ 
  totalStudents = 0, 
  activeDrivesCount = 0, 
  totalApplicationsCount = 0, 
  placementRate = 0,
  placedCount = 0,
  avgPackage = 'N/A',
  highestPackage = 'N/A'
}) {
  const metrics = [
    {
      id: 'students',
      label: 'Registered Students',
      value: totalStudents.toLocaleString(),
      subtext: totalStudents > 0 ? `${totalStudents} student profiles in database` : 'No student profiles yet',
      icon: Users,
      badge: 'Student Registry'
    },
    {
      id: 'drives',
      label: 'Active Recruitment Drives',
      value: activeDrivesCount,
      subtext: activeDrivesCount > 0 ? `${activeDrivesCount} drive(s) published` : 'No drives posted yet',
      icon: Building2,
      badge: 'Campus Drives'
    },
    {
      id: 'applications',
      label: 'Drive Submissions Registered',
      value: totalApplicationsCount.toLocaleString(),
      subtext: totalApplicationsCount > 0 ? `${totalApplicationsCount} candidate applications` : 'Awaiting student applications',
      icon: FileCheck2,
      badge: 'Applications'
    },
    {
      id: 'rate',
      label: 'Placement Percentage',
      value: `${placementRate}%`,
      subtext: placedCount > 0 ? `${placedCount} candidate(s) selected` : 'Drive assessments in progress',
      icon: TrendingUp,
      badge: 'Outcomes'
    }
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {metrics.map((m) => {
        const IconComponent = m.icon;
        return (
          <div
            key={m.id}
            className="bg-surface rounded-2xl border border-border-subtle p-5 shadow-subtle hover:border-charcoal-300 transition-all duration-150"
          >
            {/* Top Row: Icon & Badge */}
            <div className="flex items-center justify-between mb-3">
              <div className="w-10 h-10 rounded-xl bg-sand-100 border border-border-subtle text-charcoal-700 flex items-center justify-center">
                <IconComponent className="w-5 h-5" />
              </div>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-sand-100 text-charcoal-700 border border-border-subtle">
                {m.badge}
              </span>
            </div>

            {/* Value & Label */}
            <div className="space-y-0.5">
              <div className="text-2xl sm:text-3xl font-extrabold text-charcoal tracking-tight">
                {m.value}
              </div>
              <div className="text-xs font-semibold text-charcoal-600">
                {m.label}
              </div>
            </div>

            {/* Subtext */}
            <div className="mt-3 pt-2.5 border-t border-border-subtle flex items-center justify-between text-[11px] text-charcoal-500">
              <span>{m.subtext}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
