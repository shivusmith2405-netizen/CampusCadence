import React, { useMemo, useState } from 'react';
import {
  Search,
  Users,
  FileSpreadsheet,
  RefreshCw,
  Filter,
  RotateCcw,
  Eye,
  X,
  User,
  GraduationCap,
  CreditCard,
  Phone,
  Mail,
  Calendar,
  Plane,
  CheckCircle2,
  AlertCircle,
  Download
} from 'lucide-react';

/**
 * Computes profile completion percentage matching StudentProfileModal weights.
 */
function computeProfileCompletion(student) {
  const checklist = [
    { filled: Boolean(student?.name?.trim()), weight: 12 },
    { filled: Boolean(student?.usn?.trim()), weight: 12 },
    { filled: Boolean(student?.dob?.trim()), weight: 10 },
    { filled: Boolean(student?.phone?.trim()), weight: 10 },
    {
      filled: Boolean(
        student?.cgpa !== '' &&
          student?.cgpa !== undefined &&
          student?.cgpa !== null &&
          !isNaN(Number(student?.cgpa))
      ),
      weight: 14
    },
    {
      filled: Boolean(student?.tenthPercentage && !isNaN(Number(student?.tenthPercentage))),
      weight: 14
    },
    {
      filled: Boolean(student?.twelfthPercentage && !isNaN(Number(student?.twelfthPercentage))),
      weight: 14
    },
    { filled: Boolean(student?.aadharNumber?.trim()), weight: 10 },
    { filled: Boolean(student?.passportNumber?.trim()), weight: 4 }
  ];

  const total = checklist.reduce((sum, item) => (item.filled ? sum + item.weight : sum), 0);
  return Math.min(100, Math.round(total));
}

function escapeCsvCell(value) {
  const str = value === null || value === undefined ? '' : String(value);
  return `"${str.replace(/"/g, '""')}"`;
}

const EXPORT_FIELD_DEFINITIONS = [
  { key: 'usn', label: 'USN (University Seat No)', defaultChecked: true, getValue: (s) => s.usn || '' },
  { key: 'name', label: 'Full Student Name', defaultChecked: true, getValue: (s) => s.name || 'Not Entered' },
  { key: 'branch', label: 'Branch', defaultChecked: true, getValue: (s) => s.branch || '' },
  { key: 'branchFullName', label: 'Department Name', defaultChecked: false, getValue: (s) => s.branchFullName || '' },
  { key: 'semester', label: 'Semester', defaultChecked: false, getValue: (s) => s.semester || '' },
  { key: 'gender', label: 'Gender', defaultChecked: false, getValue: (s) => s.gender || '' },
  { key: 'dob', label: 'Date of Birth (DOB)', defaultChecked: true, getValue: (s) => s.dob || '' },
  { key: 'email', label: 'College Email', defaultChecked: true, getValue: (s) => s.email || '' },
  { key: 'phone', label: 'Phone Number', defaultChecked: true, getValue: (s) => s.phone || '' },
  { key: 'cgpa', label: 'B.E. CGPA', defaultChecked: true, getValue: (s) => (s.cgpa !== '' && s.cgpa !== undefined ? s.cgpa : '') },
  { key: 'tenthPercentage', label: '10th Percentage (%)', defaultChecked: true, getValue: (s) => s.tenthPercentage || '' },
  { key: 'twelfthPercentage', label: '12th Percentage (%)', defaultChecked: true, getValue: (s) => s.twelfthPercentage || '' },
  { key: 'activeBacklogs', label: 'Active Backlogs', defaultChecked: true, getValue: (s) => s.activeBacklogs ?? 0 },
  { key: 'aadharNumber', label: 'Aadhar Number', defaultChecked: true, getValue: (s) => s.aadharNumber || '' },
  { key: 'passportNumber', label: 'Passport Number', defaultChecked: false, getValue: (s) => s.passportNumber || 'N/A' },
  { key: 'appliedCount', label: 'Drives Applied', defaultChecked: false, getValue: (s) => s.appliedCount ?? 0 },
  { key: 'shortlistedCount', label: 'Shortlisted / Selected', defaultChecked: false, getValue: (s) => s.shortlistedCount ?? 0 },
  { key: 'completionPct', label: 'Profile Completion (%)', defaultChecked: false, getValue: (s) => `${s.completionPct}%` }
];

export default function AllStudentsDirectory({
  students = [],
  applications = [],
  onNotify,
  onRefreshFromCloud,
  isSyncing = false
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [branchFilter, setBranchFilter] = useState('ALL');
  const [semesterFilter, setSemesterFilter] = useState('ALL');
  const [cgpaPreset, setCgpaPreset] = useState('0');
  const [customMinCgpa, setCustomMinCgpa] = useState('');
  const [minTenthFilter, setMinTenthFilter] = useState(0);
  const [minTwelfthFilter, setMinTwelfthFilter] = useState(0);
  const [backlogFilter, setBacklogFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [selectedExportKeys, setSelectedExportKeys] = useState(() =>
    EXPORT_FIELD_DEFINITIONS.filter((f) => f.defaultChecked).map((f) => f.key)
  );

  const minCgpaFilter =
    cgpaPreset === 'CUSTOM' ? Math.max(0, parseFloat(customMinCgpa) || 0) : Number(cgpaPreset);

  // Enrich student records with application counts and completion score
  const enrichedStudents = useMemo(() => {
    return students
      .filter((s) => s && s.usn)
      .map((s) => {
        const studentApps = applications.filter(
          (a) =>
            (a.usn && a.usn.toUpperCase() === s.usn.toUpperCase()) ||
            (s.id && a.studentId === s.id)
        );
        const appliedApps = studentApps.filter((a) => a.type === 'applied');
        const optedOutApps = studentApps.filter((a) => a.type === 'opt_out');
        const shortlistedApps = appliedApps.filter(
          (a) =>
            a.status &&
            (a.status.toLowerCase().includes('shortlisted') ||
              a.status.toLowerCase().includes('selected') ||
              a.status.toLowerCase().includes('placed'))
        );

        return {
          ...s,
          completionPct: computeProfileCompletion(s),
          appliedCount: appliedApps.length,
          optOutCount: optedOutApps.length,
          shortlistedCount: shortlistedApps.length,
          studentApplications: studentApps
        };
      })
      .sort((a, b) => (a.usn || '').localeCompare(b.usn || ''));
  }, [students, applications]);

  // Collect available branches cleanly
  const branchOptions = useMemo(() => {
    const defaults = ['CSE', 'ISE', 'ECE', 'AI&DS', 'EEE', 'Civil'];
    const dynamicBranches = enrichedStudents.map((s) => s.branch).filter(Boolean);
    return Array.from(new Set([...defaults, ...dynamicBranches]));
  }, [enrichedStudents]);

  const semesterOptions = useMemo(() => {
    const defaults = [
      '1st Semester',
      '2nd Semester',
      '3rd Semester',
      '4th Semester',
      '5th Semester',
      '6th Semester',
      '7th Semester',
      '8th Semester'
    ];
    const dynamicSems = enrichedStudents.map((s) => s.semester).filter(Boolean);
    return Array.from(new Set([...defaults, ...dynamicSems]));
  }, [enrichedStudents]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    branchFilter !== 'ALL' ||
    semesterFilter !== 'ALL' ||
    cgpaPreset !== '0' ||
    minTenthFilter > 0 ||
    minTwelfthFilter > 0 ||
    backlogFilter !== 'ALL' ||
    statusFilter !== 'ALL';

  const resetFilters = () => {
    setSearchQuery('');
    setBranchFilter('ALL');
    setSemesterFilter('ALL');
    setCgpaPreset('0');
    setCustomMinCgpa('');
    setMinTenthFilter(0);
    setMinTwelfthFilter(0);
    setBacklogFilter('ALL');
    setStatusFilter('ALL');
  };

  // Filtered students list
  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return enrichedStudents.filter((s) => {
      if (q) {
        const searchable = [
          s.name,
          s.usn,
          s.email,
          s.phone,
          s.branch,
          s.aadharNumber,
          s.passportNumber
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();

        if (!searchable.includes(q)) return false;
      }

      if (branchFilter !== 'ALL' && s.branch !== branchFilter) return false;
      if (semesterFilter !== 'ALL' && (s.semester || '') !== semesterFilter) return false;

      const cgpaVal = s.cgpa !== '' && s.cgpa !== undefined ? Number(s.cgpa) : null;
      if (minCgpaFilter > 0 && (cgpaVal === null || isNaN(cgpaVal) || cgpaVal < minCgpaFilter)) {
        return false;
      }

      const tenthVal = s.tenthPercentage ? Number(s.tenthPercentage) : null;
      if (minTenthFilter > 0 && (tenthVal === null || isNaN(tenthVal) || tenthVal < minTenthFilter)) {
        return false;
      }

      const twelfthVal = s.twelfthPercentage ? Number(s.twelfthPercentage) : null;
      if (
        minTwelfthFilter > 0 &&
        (twelfthVal === null || isNaN(twelfthVal) || twelfthVal < minTwelfthFilter)
      ) {
        return false;
      }

      const backlogs = Number(s.activeBacklogs ?? 0);
      if (backlogFilter === 'ZERO' && backlogs !== 0) return false;
      if (backlogFilter === 'HAS_BACKLOGS' && backlogs <= 0) return false;

      if (statusFilter === 'COMPLETE' && s.completionPct < 96) return false;
      if (statusFilter === 'INCOMPLETE' && s.completionPct >= 96) return false;
      if (statusFilter === 'PASSPORT' && !s.passportNumber?.trim()) return false;
      if (statusFilter === 'APPLIED' && s.appliedCount === 0) return false;
      if (statusFilter === 'SHORTLISTED' && s.shortlistedCount === 0) return false;

      return true;
    });
  }, [
    enrichedStudents,
    searchQuery,
    branchFilter,
    semesterFilter,
    minCgpaFilter,
    minTenthFilter,
    minTwelfthFilter,
    backlogFilter,
    statusFilter
  ]);

  const toggleExportField = (key) => {
    setSelectedExportKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const selectAllExportFields = (checked) => {
    setSelectedExportKeys(checked ? EXPORT_FIELD_DEFINITIONS.map((f) => f.key) : []);
  };

  // Excel Export for currently filtered students & selected fields
  const handleExcelExport = () => {
    const activeFields = EXPORT_FIELD_DEFINITIONS.filter((f) =>
      selectedExportKeys.includes(f.key)
    );
    if (filteredStudents.length === 0 || activeFields.length === 0) return;

    const headers = activeFields.map((f) => escapeCsvCell(f.label));
    const rows = filteredStudents.map((student) =>
      activeFields.map((f) => escapeCsvCell(f.getValue(student)))
    );

    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);

    const dateStamp = new Date().toISOString().slice(0, 10);
    const branchSuffix = branchFilter !== 'ALL' ? `_${branchFilter.replace(/[^a-zA-Z0-9]/g, '')}` : '';
    const link = document.createElement('a');
    link.href = url;
    link.download = `RRCE_Students_Directory${branchSuffix}_${dateStamp}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportModalOpen(false);
    if (onNotify) {
      onNotify(
        'Excel Export Complete',
        `Downloaded ${filteredStudents.length} student record(s) with ${activeFields.length} selected field(s).`
      );
    }
  };

  return (
    <div className="space-y-4">
      {/* Directory Container */}
      <div className="bg-surface rounded-2xl border border-border-subtle shadow-subtle overflow-hidden">
        {/* Control Bar: Header + Export + Filters */}
        <div className="p-4 sm:p-5 border-b border-border-subtle bg-sand-50/60 space-y-3.5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm sm:text-base font-bold text-charcoal flex items-center gap-2">
                <Users className="w-4 h-4 text-sage-600" />
                <span>All Registered Students Directory</span>
              </h3>
              <p className="text-xs text-charcoal-500 mt-0.5">
                Filter candidates by branch, CGPA, 10th/12th %, backlogs & documents, and choose fields to export to Excel
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onRefreshFromCloud && (
                <button
                  type="button"
                  onClick={onRefreshFromCloud}
                  disabled={isSyncing}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-charcoal-700 bg-white hover:bg-sand-100 border border-border-subtle transition-colors shadow-subtle disabled:opacity-60"
                  title="Refresh latest student profiles from local storage"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-sage-600 ${isSyncing ? 'animate-spin' : ''}`} />
                  <span>{isSyncing ? 'Refreshing...' : 'Refresh Records'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setExportModalOpen(true)}
                disabled={filteredStudents.length === 0}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-sage-600 hover:bg-sage-700 transition-colors shadow-subtle disabled:opacity-50 disabled:cursor-not-allowed"
                title="Select fields and export filtered students to Excel"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Export to Excel ({filteredStudents.length})</span>
                <Download className="w-3.5 h-3.5 opacity-80" />
              </button>
            </div>
          </div>

          {/* Search & Multi-Criteria Filters */}
          <div className="space-y-2.5 pt-1">
            <div className="flex flex-col lg:flex-row lg:items-center gap-2.5">
              {/* Search Box */}
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-3.5 h-3.5 text-charcoal-400 absolute left-3 top-2.5 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Search name, USN (1RR...), email, phone, Aadhar..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-border-subtle bg-white text-xs text-charcoal focus:outline-none focus:ring-2 focus:ring-sage-500 placeholder-charcoal-400"
                />
              </div>

              {/* Quick Filter Dropdowns */}
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <div className="flex items-center gap-1 bg-white px-2.5 py-1.5 rounded-xl border border-border-subtle">
                  <Filter className="w-3 h-3 text-charcoal-400" />
                  <span className="text-[11px] text-charcoal-500 font-medium">Branch:</span>
                  <select
                    value={branchFilter}
                    onChange={(e) => setBranchFilter(e.target.value)}
                    className="bg-transparent font-semibold text-charcoal focus:outline-none cursor-pointer"
                  >
                    <option value="ALL">All</option>
                    {branchOptions.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1 bg-white px-2.5 py-1.5 rounded-xl border border-border-subtle">
                  <span className="text-[11px] text-charcoal-500 font-medium">Sem:</span>
                  <select
                    value={semesterFilter}
                    onChange={(e) => setSemesterFilter(e.target.value)}
                    className="bg-transparent font-semibold text-charcoal focus:outline-none cursor-pointer"
                  >
                    <option value="ALL">All</option>
                    {semesterOptions.map((sem) => (
                      <option key={sem} value={sem}>
                        {sem.replace(' Semester', ' Sem')}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5 bg-white px-2.5 py-1.5 rounded-xl border border-border-subtle">
                  <span className="text-[11px] text-charcoal-500 font-medium">CGPA:</span>
                  <select
                    value={cgpaPreset}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCgpaPreset(val);
                      if (val !== 'CUSTOM') setCustomMinCgpa('');
                    }}
                    className="bg-transparent font-semibold text-charcoal focus:outline-none cursor-pointer"
                  >
                    <option value="0">Any</option>
                    <option value="6.0">&ge; 6.0</option>
                    <option value="6.5">&ge; 6.5</option>
                    <option value="7.0">&ge; 7.0</option>
                    <option value="7.5">&ge; 7.5</option>
                    <option value="8.0">&ge; 8.0</option>
                    <option value="8.5">&ge; 8.5</option>
                    <option value="9.0">&ge; 9.0</option>
                    <option value="CUSTOM">Custom...</option>
                  </select>
                  {cgpaPreset === 'CUSTOM' && (
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="10"
                      placeholder="e.g. 7.25"
                      value={customMinCgpa}
                      onChange={(e) => setCustomMinCgpa(e.target.value)}
                      className="w-20 pl-2 pr-1 py-0.5 rounded-lg border border-sage-300 bg-sand-50 focus:bg-white text-xs font-semibold text-charcoal focus:outline-none focus:ring-1 focus:ring-sage-500"
                      autoFocus
                    />
                  )}
                </div>

                <div className="flex items-center gap-1 bg-white px-2.5 py-1.5 rounded-xl border border-border-subtle">
                  <span className="text-[11px] text-charcoal-500 font-medium">10th:</span>
                  <select
                    value={minTenthFilter}
                    onChange={(e) => setMinTenthFilter(Number(e.target.value))}
                    className="bg-transparent font-semibold text-charcoal focus:outline-none cursor-pointer"
                  >
                    <option value={0}>Any</option>
                    <option value={60}>&ge; 60%</option>
                    <option value={70}>&ge; 70%</option>
                    <option value={80}>&ge; 80%</option>
                    <option value={90}>&ge; 90%</option>
                  </select>
                </div>

                <div className="flex items-center gap-1 bg-white px-2.5 py-1.5 rounded-xl border border-border-subtle">
                  <span className="text-[11px] text-charcoal-500 font-medium">12th:</span>
                  <select
                    value={minTwelfthFilter}
                    onChange={(e) => setMinTwelfthFilter(Number(e.target.value))}
                    className="bg-transparent font-semibold text-charcoal focus:outline-none cursor-pointer"
                  >
                    <option value={0}>Any</option>
                    <option value={60}>&ge; 60%</option>
                    <option value={70}>&ge; 70%</option>
                    <option value={80}>&ge; 80%</option>
                    <option value={90}>&ge; 90%</option>
                  </select>
                </div>

                <div className="flex items-center gap-1 bg-white px-2.5 py-1.5 rounded-xl border border-border-subtle">
                  <span className="text-[11px] text-charcoal-500 font-medium">Backlogs:</span>
                  <select
                    value={backlogFilter}
                    onChange={(e) => setBacklogFilter(e.target.value)}
                    className="bg-transparent font-semibold text-charcoal focus:outline-none cursor-pointer"
                  >
                    <option value="ALL">All</option>
                    <option value="ZERO">0 Clear</option>
                    <option value="HAS_BACKLOGS">1+ Active</option>
                  </select>
                </div>

                <div className="flex items-center gap-1 bg-white px-2.5 py-1.5 rounded-xl border border-border-subtle">
                  <span className="text-[11px] text-charcoal-500 font-medium">Status:</span>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-transparent font-semibold text-charcoal focus:outline-none cursor-pointer"
                  >
                    <option value="ALL">All Students</option>
                    <option value="COMPLETE">Profile Complete</option>
                    <option value="INCOMPLETE">Profile Incomplete</option>
                    <option value="PASSPORT">Has Passport</option>
                    <option value="APPLIED">Applied to Drives</option>
                    <option value="SHORTLISTED">Shortlisted / Placed</option>
                  </select>
                </div>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold text-clay-700 bg-clay-50 hover:bg-clay-100 border border-clay-200 transition-colors"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Table Content */}
        {enrichedStudents.length === 0 ? (
          <div className="py-12 px-4 text-center text-charcoal-500 text-xs">
            <Users className="w-10 h-10 text-charcoal-300 mx-auto mb-2.5" />
            <p className="text-sm font-bold text-charcoal">No Student Records Found Yet</p>
            <p className="mt-1 max-w-md mx-auto">
              Once students sign in or register through the Student Portal and save their profiles, all their academic and personal records will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-border-subtle bg-sand-100/60 text-charcoal-500 uppercase tracking-wider font-semibold text-[11px]">
                  <th className="py-3 px-4">Student & Contact</th>
                  <th className="py-3 px-4">USN & Branch</th>
                  <th className="py-3 px-4">Academic Scores</th>
                  <th className="py-3 px-4">Backlogs</th>
                  <th className="py-3 px-4">DOB & IDs</th>
                  <th className="py-3 px-4">Placement & Profile</th>
                  <th className="py-3 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-subtle bg-white">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-charcoal-500">
                      <p className="font-semibold text-charcoal">No students match the selected filters.</p>
                      <button
                        type="button"
                        onClick={resetFilters}
                        className="mt-2 inline-flex items-center gap-1 text-sage-800 font-semibold hover:underline"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Clear all filters</span>
                      </button>
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((s) => {
                    const backlogs = Number(s.activeBacklogs ?? 0);
                    return (
                      <tr key={s.usn} className="hover:bg-sand-50/60 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-bold text-charcoal">
                            {s.name?.trim() || <span className="italic text-clay-600">Name Not Set</span>}
                          </div>
                          <div className="text-[11px] text-charcoal-500 font-mono">{s.email || '—'}</div>
                          {s.phone && (
                            <div className="text-[11px] text-charcoal-500">{s.phone}</div>
                          )}
                        </td>

                        <td className="py-3 px-4">
                          <div className="font-mono font-bold text-charcoal-800">{s.usn}</div>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-sand-100 text-charcoal-700 font-semibold border border-border-subtle">
                              {s.branch || 'N/A'}
                            </span>
                            {s.semester && (
                              <span className="text-[10px] text-charcoal-400">{s.semester}</span>
                            )}
                          </div>
                        </td>

                        <td className="py-3 px-4">
                          <div className="font-extrabold text-sage-800">
                            {s.cgpa !== '' && s.cgpa !== undefined ? `${s.cgpa} CGPA` : 'CGPA —'}
                          </div>
                          <div className="text-[11px] text-charcoal-500 mt-0.5">
                            10th: <strong className="text-charcoal">{s.tenthPercentage ? `${s.tenthPercentage}%` : '—'}</strong>
                            {' • '}
                            12th: <strong className="text-charcoal">{s.twelfthPercentage ? `${s.twelfthPercentage}%` : '—'}</strong>
                          </div>
                        </td>

                        <td className="py-3 px-4">
                          {backlogs === 0 ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded bg-sage-50 text-sage-800 border border-sage-200 font-semibold text-[11px]">
                              0 Clear
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded bg-clay-50 text-clay-700 border border-clay-200 font-bold text-[11px]">
                              {backlogs} Active
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-4 text-[11px] text-charcoal-600 space-y-0.5">
                          <div>
                            DOB: <span className="font-mono text-charcoal">{s.dob || '—'}</span>
                          </div>
                          <div>
                            Aadhar: <span className="font-mono text-charcoal">{s.aadharNumber || '—'}</span>
                          </div>
                          <div>
                            Passport:{' '}
                            <span className="font-mono text-charcoal">
                              {s.passportNumber || <span className="text-charcoal-400">N/A</span>}
                            </span>
                          </div>
                        </td>

                        <td className="py-3 px-4">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border ${
                                s.completionPct >= 96
                                  ? 'bg-sage-50 text-sage-800 border-sage-200'
                                  : 'bg-sand-100 text-charcoal-700 border-border-subtle'
                              }`}
                            >
                              {s.completionPct >= 96 ? (
                                <CheckCircle2 className="w-3 h-3 text-sage-600" />
                              ) : (
                                <AlertCircle className="w-3 h-3 text-clay-600" />
                              )}
                              {s.completionPct}%
                            </span>

                            <span className="text-[11px] text-charcoal-600 font-medium">
                              {s.appliedCount} Applied
                            </span>

                            {s.shortlistedCount > 0 && (
                              <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-sage-600 text-white">
                                {s.shortlistedCount} Shortlisted
                              </span>
                            )}
                          </div>
                        </td>

                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => setSelectedStudent(s)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-semibold text-charcoal-700 bg-sand-100 hover:bg-sand-200 border border-border-subtle transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5 text-sage-600" />
                            <span>View</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer */}
        <div className="px-5 py-3 border-t border-border-subtle bg-sand-50/50 flex flex-col sm:flex-row items-center justify-between text-[11px] text-charcoal-500 gap-2">
          <span>
            Showing <strong>{filteredStudents.length}</strong> of <strong>{enrichedStudents.length}</strong> registered students
          </span>
          <span>
            Click <strong>Export to Excel</strong> above to choose fields and download the filtered list
          </span>
        </div>
      </div>

      {/* Export Field Selection Modal */}
      {exportModalOpen && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-charcoal-900/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150"
          onClick={() => setExportModalOpen(false)}
        >
          <div
            className="bg-surface w-full max-w-lg rounded-2xl shadow-modal border border-border-subtle overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 py-4 bg-sand-100 border-b border-border-subtle flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-charcoal flex items-center gap-2">
                  <FileSpreadsheet className="w-4 h-4 text-sage-600" />
                  <span>Select Fields to Export to Excel</span>
                </h3>
                <p className="text-xs text-charcoal-500 mt-0.5">
                  Exporting <strong>{filteredStudents.length}</strong> filtered student(s) • Choose columns to extract
                </p>
              </div>
              <button
                type="button"
                onClick={() => setExportModalOpen(false)}
                className="p-1 rounded-lg text-charcoal-400 hover:text-charcoal hover:bg-sand-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Field Checkboxes */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-border-subtle">
                <span className="font-semibold text-charcoal">
                  Selected Fields ({selectedExportKeys.length} of {EXPORT_FIELD_DEFINITIONS.length})
                </span>
                <div className="flex items-center gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => selectAllExportFields(true)}
                    className="text-sage-800 font-semibold hover:underline"
                  >
                    Select All
                  </button>
                  <span className="text-charcoal-300">•</span>
                  <button
                    type="button"
                    onClick={() => selectAllExportFields(false)}
                    className="text-charcoal-500 hover:underline"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {EXPORT_FIELD_DEFINITIONS.map((field) => {
                  const isChecked = selectedExportKeys.includes(field.key);
                  return (
                    <label
                      key={field.key}
                      className={`p-2.5 rounded-xl border flex items-center gap-2.5 cursor-pointer transition-colors ${
                        isChecked
                          ? 'border-sage-300 bg-sage-50/50 text-charcoal font-medium'
                          : 'border-border-subtle bg-white text-charcoal-500 hover:bg-sand-50'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleExportField(field.key)}
                        className="rounded text-sage-600 focus:ring-sage-500 w-4 h-4"
                      />
                      <span className="text-xs leading-tight">{field.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-3.5 bg-sand-100 border-t border-border-subtle flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setExportModalOpen(false)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-charcoal-700 bg-white hover:bg-sand-200 border border-border-subtle"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={selectedExportKeys.length === 0 || filteredStudents.length === 0}
                onClick={handleExcelExport}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-sage-600 hover:bg-sage-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Excel File</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Student Record Detail Modal */}
      {selectedStudent && (
        <div
          className="fixed inset-0 z-50 overflow-y-auto bg-charcoal-900/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150"
          onClick={() => setSelectedStudent(null)}
        >
          <div
            className="bg-surface w-full max-w-2xl rounded-2xl shadow-modal border border-border-subtle overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="px-5 py-4 bg-sand-100 border-b border-border-subtle flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sage-600 text-white flex items-center justify-center font-bold text-sm shadow-subtle">
                  {selectedStudent.name
                    ? selectedStudent.name
                        .split(' ')
                        .filter(Boolean)
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()
                    : 'ST'}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-base text-charcoal">
                      {selectedStudent.name || 'Student Profile'}
                    </h3>
                    <span className="px-2 py-0.5 rounded text-[11px] font-mono font-semibold bg-sand-200 text-charcoal-800">
                      {selectedStudent.usn}
                    </span>
                  </div>
                  <p className="text-xs text-charcoal-500">
                    {selectedStudent.branchFullName || selectedStudent.branch} • {selectedStudent.semester || '7th Semester'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="p-1 rounded-lg text-charcoal-400 hover:text-charcoal hover:bg-sand-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-sand-50 border border-border-subtle space-y-2">
                  <h4 className="font-bold text-charcoal flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
                    <User className="w-3.5 h-3.5 text-sage-600" />
                    <span>Personal & Contact</span>
                  </h4>
                  <div className="space-y-1 text-charcoal-700">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-charcoal-400" />
                      <span>DOB: <strong>{selectedStudent.dob || 'Not Provided'}</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-charcoal-400" />
                      <span>Phone: <strong>{selectedStudent.phone || 'Not Provided'}</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-charcoal-400" />
                      <span className="truncate">Email: <strong>{selectedStudent.email || 'Not Provided'}</strong></span>
                    </div>
                    <div>
                      Gender: <strong>{selectedStudent.gender || 'Not Specified'}</strong>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-sand-50 border border-border-subtle space-y-2">
                  <h4 className="font-bold text-charcoal flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
                    <GraduationCap className="w-3.5 h-3.5 text-sage-600" />
                    <span>Academic Record</span>
                  </h4>
                  <div className="space-y-1 text-charcoal-700">
                    <div>
                      B.E. CGPA:{' '}
                      <strong className="text-sage-800">
                        {selectedStudent.cgpa !== '' && selectedStudent.cgpa !== undefined
                          ? `${selectedStudent.cgpa} / 10`
                          : 'Not Entered'}
                      </strong>
                    </div>
                    <div>
                      10th Percentage:{' '}
                      <strong>
                        {selectedStudent.tenthPercentage ? `${selectedStudent.tenthPercentage}%` : 'Not Entered'}
                      </strong>
                    </div>
                    <div>
                      12th Percentage:{' '}
                      <strong>
                        {selectedStudent.twelfthPercentage ? `${selectedStudent.twelfthPercentage}%` : 'Not Entered'}
                      </strong>
                    </div>
                    <div>
                      Active Backlogs:{' '}
                      <strong className={Number(selectedStudent.activeBacklogs ?? 0) > 0 ? 'text-clay-700' : 'text-sage-800'}>
                        {selectedStudent.activeBacklogs ?? 0}
                      </strong>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-sand-50 border border-border-subtle space-y-2">
                <h4 className="font-bold text-charcoal flex items-center gap-1.5 text-[11px] uppercase tracking-wider">
                  <CreditCard className="w-3.5 h-3.5 text-sage-600" />
                  <span>Government Verification Documents</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-charcoal-700">
                  <div>
                    Aadhar Number:{' '}
                    <span className="font-mono font-bold text-charcoal">
                      {selectedStudent.aadharNumber || 'Not Provided'}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Plane className="w-3.5 h-3.5 text-charcoal-400" />
                    <span>Passport Number:</span>
                    <span className="font-mono font-bold text-charcoal">
                      {selectedStudent.passportNumber || 'Not Available'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-white border border-border-subtle space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-charcoal text-[11px] uppercase tracking-wider">
                    Drive Applications ({selectedStudent.studentApplications?.length || 0})
                  </h4>
                  <span className="text-[11px] font-semibold text-sage-800">
                    Profile Completion: {selectedStudent.completionPct}%
                  </span>
                </div>

                {(!selectedStudent.studentApplications ||
                  selectedStudent.studentApplications.length === 0) ? (
                  <p className="text-charcoal-400 italic">No company drive submissions yet.</p>
                ) : (
                  <div className="space-y-1.5">
                    {selectedStudent.studentApplications.map((app) => (
                      <div
                        key={app.id}
                        className="px-3 py-2 rounded-lg bg-sand-50 border border-border-subtle flex items-center justify-between"
                      >
                        <div>
                          <span className="font-bold text-charcoal">{app.companyName}</span>
                          {app.attachedResumeName && (
                            <span className="text-charcoal-500 ml-2">({app.attachedResumeName})</span>
                          )}
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            app.type === 'opt_out'
                              ? 'bg-clay-100 text-clay-700'
                              : 'bg-sage-100 text-sage-800'
                          }`}
                        >
                          {app.type === 'opt_out' ? `Opted Out (${app.optOutReason})` : app.status || 'Applied'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="px-5 py-3 bg-sand-100 border-t border-border-subtle flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="px-4 py-1.5 rounded-xl text-xs font-semibold text-charcoal-700 bg-white hover:bg-sand-200 border border-border-subtle"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
