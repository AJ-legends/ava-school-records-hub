import { useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useNavigate, useSearch } from "@tanstack/react-router";
import {
  Activity,
  Archive,
  ArrowDownUp,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpenCheck,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  ClipboardList,
  CloudOff,
  Download,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  Filter,
  FolderOpen,
  GraduationCap,
  Heart,
  Info,
  LayoutDashboard,
  LockKeyhole,
  MapPin,
  MoreHorizontal,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserRound,
  UsersRound,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  EXIT_TYPES,
  getEligibilityReasons,
  isTestimonialEligible,
  matchesGlobalSearch,
  nextManualId,
  normalizePhoneNumber,
  titleCaseName,
  type ExitType,
  type StudentRecord,
} from "@/lib/ava-records";

const SAMPLE_STUDENTS: StudentRecord[] = [
  {
    id: "2025-18", surname: "Adebayo", firstName: "Tola", otherNames: "Mariam", dateOfBirth: "2015-03-18", gender: "Female",
    guardian: "Bola Adebayo", phone1: "08035550101", phone2: null, address: "GRA, Ikeja", admissionYear: 2025,
    previousSchool: "Little Oaks Nursery", previousClass: "Nursery 2", exit: null, createdAt: "2025-09-10",
  },
  {
    id: "2025-17", surname: "Okafor", firstName: "Chidi", otherNames: null, dateOfBirth: "2014-11-06", gender: "Male",
    guardian: "Nneka Okafor", phone1: "08062240755", phone2: "07013388291", address: "Allen Avenue, Ikeja", admissionYear: 2025,
    previousSchool: "Sunrise Academy", previousClass: "Primary 4", exit: null, createdAt: "2025-09-08",
  },
  {
    id: "2024-31", surname: "Ojo", firstName: "Fiyin", otherNames: "Oluwaseun", dateOfBirth: "2013-07-24", gender: "Female",
    guardian: "Tunde Ojo", phone1: "08099881234", phone2: null, address: "Ogba, Lagos", admissionYear: 2024,
    previousSchool: "Royal Steps School", previousClass: "Primary 5", exit: null, createdAt: "2024-09-04",
  },
  {
    id: "2024-30", surname: "Bello", firstName: "Musa", otherNames: null, dateOfBirth: "2012-02-13", gender: "Male",
    guardian: "Amina Bello", phone1: "08144520119", phone2: null, address: null, admissionYear: 2024,
    previousSchool: "Community Primary School", previousClass: "Primary 6", exit: { type: "Graduated", date: "2026-07-17", entranceNumber: "AVA/26/044", entranceScore: null, notes: null }, createdAt: "2024-09-02",
  },
  {
    id: "2023-22", surname: "Williams", firstName: "Zara", otherNames: "Grace", dateOfBirth: "2011-06-02", gender: "Female",
    guardian: "Mark Williams", phone1: "08024571288", phone2: null, address: "Maryland, Lagos", admissionYear: 2023,
    previousSchool: "AVA School", previousClass: "Primary 6", exit: { type: "Graduated", date: "2026-07-18", entranceNumber: null, entranceScore: 0, notes: "Completed final year." }, createdAt: "2023-09-06",
  },
  {
    id: "2023-21", surname: "Ibrahim", firstName: "Sadiq", otherNames: null, dateOfBirth: "2012-12-29", gender: "Male",
    guardian: "Fatima Ibrahim", phone1: "07062177512", phone2: null, address: "Ikeja, Lagos", admissionYear: 2023,
    previousSchool: "New Dawn Primary", previousClass: "Primary 4", exit: { type: "Transferred", date: "2025-10-10", entranceNumber: null, entranceScore: null, notes: "Family moved." }, createdAt: "2023-09-01",
  },
  {
    id: "2022-7", surname: "Daniels", firstName: "Amara", otherNames: null, dateOfBirth: "2010-10-14", gender: "Female",
    guardian: "Grace Daniels", phone1: "08033020021", phone2: null, address: null, admissionYear: 2022,
    previousSchool: "Greenfield School", previousClass: "Primary 5", exit: { type: "Graduated", date: "2025-07-18", entranceNumber: "AVA/25/019", entranceScore: null, notes: null }, createdAt: "2022-09-09",
  },
  {
    id: "2021-14", surname: "Adeyemi", firstName: "Dara", otherNames: null, dateOfBirth: "2010-01-21", gender: "Female",
    guardian: "Kemi Adeyemi", phone1: "08104102338", phone2: null, address: "Ikeja, Lagos", admissionYear: 2021,
    previousSchool: "AVA School", previousClass: "Primary 6", exit: { type: "Graduated", date: "2024-07-19", entranceNumber: "AVA/24/031", entranceScore: 75.5, notes: null }, createdAt: "2021-09-08",
  },
  {
    id: "2020-9", surname: "Nwosu", firstName: "Chika", otherNames: null, dateOfBirth: null, gender: "Female",
    guardian: "Peter Nwosu", phone1: null, phone2: null, address: null, admissionYear: 2020,
    previousSchool: "N/A", previousClass: null, exit: { type: "Withdrawn", date: "2022-03-14", entranceNumber: null, entranceScore: null, notes: null }, createdAt: "2020-09-12",
  },
];

type View = "dashboard" | "records" | "admissions" | "exits" | "testimonials" | "imports" | "backups" | "settings";
type Draft = {
  surname: string;
  firstName: string;
  otherNames: string;
  dateOfBirth: string;
  gender: "Male" | "Female" | "Other" | "";
  guardian: string;
  phone1: string;
  phone2: string;
  address: string;
  admissionYear: string;
  previousSchool: string;
  previousClass: string;
};
type ExitDraft = { type: ExitType; date: string; entranceNumber: string; entranceScore: string; notes: string };

const EMPTY_DRAFT: Draft = {
  surname: "", firstName: "", otherNames: "", dateOfBirth: "", gender: "", guardian: "", phone1: "", phone2: "",
  address: "", admissionYear: String(new Date().getFullYear()), previousSchool: "", previousClass: "",
};

const NAV_ITEMS: { view: View; label: string; icon: typeof LayoutDashboard }[] = [
  { view: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { view: "records", label: "Records directory", icon: UsersRound },
  { view: "admissions", label: "Admissions", icon: Plus },
  { view: "exits", label: "Exit records", icon: ArrowRight },
  { view: "testimonials", label: "Testimonials", icon: FileCheck2 },
];
const TOOL_ITEMS: { view: View; label: string; icon: typeof LayoutDashboard }[] = [
  { view: "imports", label: "Import records", icon: FileSpreadsheet },
  { view: "backups", label: "Backups & restore", icon: Archive },
  { view: "settings", label: "School settings", icon: Settings2 },
];
const PAGE_TITLES: Record<View, { title: string; description: string; eyebrow: string }> = {
  dashboard: { title: "Good morning, Records Officer", description: "A clear view of AVA School’s student records and what needs attention.", eyebrow: "Your school, at a glance" },
  records: { title: "Records directory", description: "Find, review, and update a student’s school record.", eyebrow: "Student records" },
  admissions: { title: "Admissions", description: "The latest students added to the school register.", eyebrow: "Student records" },
  exits: { title: "Exit records", description: "A student’s next step is part of their story. Keep it on record.", eyebrow: "Student journey" },
  testimonials: { title: "Testimonials", description: "Review graduate eligibility and previously issued copies.", eyebrow: "Graduate records" },
  imports: { title: "Bring your records together", description: "Review a workbook before any student record is changed.", eyebrow: "Bulk import" },
  backups: { title: "Your records, kept safe", description: "Understand where school records live and how backup workflows are intended to work.", eyebrow: "Data protection" },
  settings: { title: "School settings", description: "The details that will appear on school documents and in backups.", eyebrow: "Workspace setup" },
};

function displayDate(value: string | null): string {
  if (!value) return "N/A";
  const parsed = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return "N/A";
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(parsed);
}

function fullName(student: StudentRecord): string {
  return [student.firstName, student.otherNames, student.surname].filter(Boolean).join(" ");
}

function initials(student: StudentRecord): string {
  return `${student.firstName.slice(0, 1)}${student.surname.slice(0, 1)}`.toLocaleUpperCase();
}

function currentStatus(student: StudentRecord): string {
  return student.exit?.type ?? "Active";
}

function StatusBadge({ student }: { student: StudentRecord }) {
  const status = currentStatus(student);
  const safeType = status.toLocaleLowerCase().replace(/\s+/g, "-");
  return <span className={`status-pill status-${safeType}`}><span aria-hidden="true">{status === "Active" ? "●" : "○"}</span>{status}</span>;
}

function EligibilityBadge({ student }: { student: StudentRecord }) {
  const eligible = isTestimonialEligible(student);
  return <span className={`eligibility-pill ${eligible ? "eligibility-yes" : "eligibility-no"}`}>
    {eligible ? <CheckCircle2 size={12} /> : <CircleAlert size={12} />}{eligible ? "Eligible" : "Not eligible"}
  </span>;
}

function StudentCell({ student, onOpen }: { student: StudentRecord; onOpen: (student: StudentRecord) => void }) {
  return <div className="student-cell">
    <span className="student-avatar" aria-hidden="true">{initials(student)}</span>
    <span className="min-w-0">
      <button className="student-name-button" onClick={() => onOpen(student)}>{fullName(student)}</button>
      <span className="student-subline">{student.gender ?? "Gender N/A"}</span>
    </span>
  </div>;
}

function NavButton({
  view,
  label,
  icon: Icon,
  active,
  onClick,
}: {
  view: View;
  label: string;
  icon: typeof LayoutDashboard;
  active: boolean;
  onClick: (view: View) => void;
}) {
  return <button className="nav-item" aria-current={active ? "page" : undefined} aria-label={label} title={label} onClick={() => onClick(view)}>
    <Icon size={17} strokeWidth={1.8} /><span className="nav-item-label">{label}</span>
  </button>;
}

function PageHeading({
  page,
  actions,
}: {
  page: { title: string; description: string; eyebrow: string };
  actions?: ReactNode;
}) {
  return <div className="page-heading-row">
    <div><div className="eyebrow">{page.eyebrow}</div><h1 className="page-title">{page.title}</h1><p className="page-description">{page.description}</p></div>
    {actions ? <div className="heading-actions">{actions}</div> : null}
  </div>;
}

function PanelHeading({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return <div className="panel-header"><div><h2 className="panel-title">{title}</h2>{subtitle ? <p className="panel-subtitle">{subtitle}</p> : null}</div>{action}</div>;
}

function RecordTable({
  students,
  onOpen,
  showEligibility = false,
  compact = false,
}: {
  students: StudentRecord[];
  onOpen: (student: StudentRecord) => void;
  showEligibility?: boolean;
  compact?: boolean;
}) {
  if (!students.length) return <div className="empty-state">
    <span className="empty-state-icon"><UsersRound size={19} /></span>
    <h3 className="empty-state-title">No records to show</h3>
    <p className="empty-state-copy">Try changing your search or add a new student record to get started.</p>
  </div>;

  return <div className="table-wrap"><table className="records-table">
    <thead><tr>
      <th>Student</th><th>AD_ID</th><th>Admission year</th><th>Exit status</th>{showEligibility ? <th>Testimonial</th> : null}
      {compact ? null : <th>Parent / guardian</th>}<th aria-label="Actions"></th>
    </tr></thead>
    <tbody>{students.map((student) => <tr key={student.id}>
      <td><StudentCell student={student} onOpen={onOpen} /></td>
      <td><span className="id-code">{student.id}</span></td>
      <td>{student.admissionYear ?? "N/A"}</td>
      <td><StatusBadge student={student} /></td>
      {showEligibility ? <td><EligibilityBadge student={student} /></td> : null}
      {compact ? null : <td className={student.guardian ? "" : "muted-cell"}>{student.guardian ?? "N/A"}</td>}
      <td><button className="mini-icon-button" aria-label={`Open ${fullName(student)} record`} onClick={() => onOpen(student)}><ArrowUpRight size={14} /></button></td>
    </tr>)}</tbody>
  </table></div>;
}

function StatCard({ label, value, note, icon: Icon }: { label: string; value: string; note: string; icon: typeof UsersRound }) {
  return <div className="stat-card"><div className="stat-top"><span className="stat-label">{label}</span><span className="stat-icon"><Icon size={15} /></span></div><div className="stat-value">{value}</div><div className="stat-footnote">{note}</div></div>;
}

function NotConnectedButton({ children, className }: { children: ReactNode; className?: string }) {
  return <Button className={className} variant="outline" onClick={() => toast.info("This preview does not save files or changes yet.", { description: "Connect the local records and file tools to use this action." })}>{children}</Button>;
}

export function RecordsApp() {
  const search = useSearch({ from: "/" });
  const navigate = useNavigate({ from: "/" });
  const view = (search.view && Object.hasOwn(PAGE_TITLES, search.view) ? search.view : "dashboard") as View;
  const q = search.q ?? "";
  const [students, setStudents] = useState<StudentRecord[]>(SAMPLE_STUDENTS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [exitStudentId, setExitStudentId] = useState<string | null>(null);
  const [admissionOpen, setAdmissionOpen] = useState(false);
  const [editingAdmissionId, setEditingAdmissionId] = useState<string | null>(null);
  const [legacy, setLegacy] = useState(false);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [duplicateConfirmed, setDuplicateConfirmed] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [exitDraft, setExitDraft] = useState<ExitDraft>({ type: "Graduated", date: "", entranceNumber: "", entranceScore: "", notes: "" });
  const [filtersOpen, setFiltersOpen] = useState(false);
  const filterValues = {
    gender: search.gender ?? "all",
    yearFrom: search.yearFrom ?? "",
    yearTo: search.yearTo ?? "",
    exitType: search.exitType ?? "all",
    eligibility: search.eligibility ?? "all",
    entrance: search.entrance ?? "all",
  };
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [settings, setSettings] = useState({ schoolName: "AVA School", address: "18 Olowu Street, Ikeja, Lagos", motto: "Learning with purpose", signatory: "Mrs. Adaeze Okoro", title: "Head of School", backupFolder: "D:\\AVA Records\\Backups", retention: "30" });
  const importRef = useRef<HTMLInputElement>(null);

  const selectedStudent = students.find((student) => student.id === selectedId) ?? null;
  const graduates = students.filter((student) => student.exit?.type === "Graduated");
  const eligible = graduates.filter(isTestimonialEligible);
  const activeCount = students.filter((student) => student.exit == null).length;
  const filteredStudents = useMemo(() => {
    let rows = students.filter((student) => matchesGlobalSearch(student, q));
    if (search.filter === "active") rows = rows.filter((student) => !student.exit);
    if (search.filter === "graduates") rows = rows.filter((student) => student.exit?.type === "Graduated");
    if (search.filter === "eligible") rows = rows.filter(isTestimonialEligible);
    if (filterValues.gender !== "all") rows = rows.filter((student) => filterValues.gender === "missing" ? student.gender == null : student.gender?.toLocaleLowerCase() === filterValues.gender);
    if (filterValues.yearFrom) rows = rows.filter((student) => student.admissionYear != null && student.admissionYear >= Number(filterValues.yearFrom));
    if (filterValues.yearTo) rows = rows.filter((student) => student.admissionYear != null && student.admissionYear <= Number(filterValues.yearTo));
    if (filterValues.exitType !== "all") rows = rows.filter((student) => (student.exit?.type ?? "none").toLocaleLowerCase() === filterValues.exitType);
    if (filterValues.eligibility === "eligible") rows = rows.filter(isTestimonialEligible);
    if (filterValues.eligibility === "not-eligible") rows = rows.filter((student) => !isTestimonialEligible(student));
    if (filterValues.entrance === "present") rows = rows.filter((student) => Boolean(student.exit?.entranceNumber || student.exit?.entranceScore != null));
    if (filterValues.entrance === "missing") rows = rows.filter((student) => !student.exit?.entranceNumber && student.exit?.entranceScore == null);
    const sort = search.sort ?? "newest";
    rows = [...rows].sort((a, b) => sort === "name" ? fullName(a).localeCompare(fullName(b)) : sort === "year" ? (b.admissionYear ?? 0) - (a.admissionYear ?? 0) : b.createdAt.localeCompare(a.createdAt));
    return rows;
  }, [students, q, search.filter, search.sort, filterValues.gender, filterValues.yearFrom, filterValues.yearTo, filterValues.exitType, filterValues.eligibility, filterValues.entrance]);

  const pageSize = [25, 50, 100].includes(search.pageSize ?? 25) ? search.pageSize ?? 25 : 25;
  const page = Math.max(1, search.page ?? 1);
  const pageCount = Math.max(1, Math.ceil(filteredStudents.length / pageSize));
  const visibleStudents = filteredStudents.slice((page - 1) * pageSize, page * pageSize);

  function setView(nextView: View) {
    void navigate({ to: "/", search: (prev) => ({ ...prev, view: nextView, page: undefined }) });
  }

  function setSearchQuery(value: string) {
    void navigate({ to: "/", replace: true, search: (prev) => ({ ...prev, q: value || undefined, page: undefined }) });
  }

  function updateSearch(next: Partial<typeof search>) {
    void navigate({ to: "/", search: (prev) => ({ ...prev, ...next }) });
  }

  function setFilterValues(value: typeof filterValues) {
    void navigate({
      to: "/",
      search: (prev) => ({
        ...prev,
        gender: value.gender === "all" ? undefined : value.gender,
        yearFrom: value.yearFrom || undefined,
        yearTo: value.yearTo || undefined,
        exitType: value.exitType === "all" ? undefined : value.exitType,
        eligibility: value.eligibility === "all" ? undefined : value.eligibility,
        entrance: value.entrance === "all" ? undefined : value.entrance,
        page: 1,
      }),
    });
  }

  function openAdmission(student?: StudentRecord) {
    setEditingAdmissionId(student?.id ?? null);
    setLegacy(student ? student.admissionYear == null : false);
    setDraft(student ? {
      surname: student.surname, firstName: student.firstName, otherNames: student.otherNames ?? "", dateOfBirth: student.dateOfBirth ?? "",
      gender: student.gender ?? "", guardian: student.guardian ?? "", phone1: student.phone1 ?? "", phone2: student.phone2 ?? "",
      address: student.address ?? "", admissionYear: student.admissionYear == null ? "" : String(student.admissionYear),
      previousSchool: student.previousSchool ?? "", previousClass: student.previousClass ?? "",
    } : EMPTY_DRAFT);
    setFormErrors([]);
    setDuplicateConfirmed(false);
    setAdmissionOpen(true);
  }

  function saveAdmission(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors: string[] = [];
    const year = draft.admissionYear.trim() ? Number(draft.admissionYear) : null;
    const thisYear = new Date().getFullYear();
    if (!draft.surname.trim()) errors.push("Surname is required.");
    if (!draft.firstName.trim()) errors.push("First name is required.");
    if (!legacy && (year == null || !Number.isInteger(year) || year < 1900 || year > thisYear)) errors.push(`Enter an admission year between 1900 and ${thisYear}.`);
    if (legacy && year != null && (!Number.isInteger(year) || year < 1900 || year > thisYear)) errors.push(`If entered, the admission year must be between 1900 and ${thisYear}.`);
    if (draft.dateOfBirth && draft.dateOfBirth > new Date().toISOString().slice(0, 10)) errors.push("Date of birth cannot be in the future.");
    const phone1 = normalizePhoneNumber(draft.phone1);
    const phone2 = normalizePhoneNumber(draft.phone2);
    if (phone1.error) errors.push(`Parent / guardian phone 1: ${phone1.error}`);
    if (phone2.error) errors.push(`Parent / guardian phone 2: ${phone2.error}`);
    if (errors.length) { setFormErrors(errors); return; }

    const normalizedSurname = titleCaseName(draft.surname);
    const normalizedFirst = titleCaseName(draft.firstName);
    const possibleDuplicate = students.find((student) => student.id !== editingAdmissionId &&
      student.surname.toLocaleLowerCase() === normalizedSurname.toLocaleLowerCase() &&
      student.firstName.toLocaleLowerCase() === normalizedFirst.toLocaleLowerCase() &&
      Boolean(draft.dateOfBirth) && student.dateOfBirth === draft.dateOfBirth);
    if (possibleDuplicate && !duplicateConfirmed) {
      setFormErrors([`A similar record already exists (${possibleDuplicate.id}). Review it before continuing.`]);
      setDuplicateConfirmed(true);
      return;
    }

    const existing = students.find((student) => student.id === editingAdmissionId);
    const id = existing?.id ?? nextManualId(students, legacy ? null : year, legacy);
    const updated: StudentRecord = {
      id,
      surname: normalizedSurname,
      firstName: normalizedFirst,
      otherNames: draft.otherNames.trim() ? titleCaseName(draft.otherNames) : null,
      dateOfBirth: draft.dateOfBirth || null,
      gender: draft.gender || null,
      guardian: draft.guardian.trim() ? titleCaseName(draft.guardian) : null,
      phone1: phone1.value,
      phone2: phone2.value,
      address: draft.address.trim() || null,
      admissionYear: legacy ? (year ?? null) : year,
      previousSchool: draft.previousSchool.trim() || null,
      previousClass: draft.previousClass.trim() || null,
      exit: existing?.exit ?? null,
      createdAt: existing?.createdAt ?? new Date().toISOString().slice(0, 10),
    };
    setStudents((current) => existing ? current.map((student) => student.id === existing.id ? updated : student) : [updated, ...current]);
    setAdmissionOpen(false);
    setSelectedId(null);
    setFormErrors([]);
    toast.success(existing ? "Admission updated in this preview" : `Student added to this preview · ${id}`, { description: "This sample record only lasts until the preview is refreshed." });
  }

  function openExit(student: StudentRecord) {
    setExitStudentId(student.id);
    setSelectedId(null);
    setExitDraft({
      type: student.exit?.type ?? "Graduated", date: student.exit?.date ?? "", entranceNumber: student.exit?.entranceNumber ?? "",
      entranceScore: student.exit?.entranceScore == null ? "" : String(student.exit.entranceScore), notes: student.exit?.notes ?? "",
    });
    setExitOpen(true);
  }

  function saveExit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const student = students.find((item) => item.id === exitStudentId);
    if (!student) return;
    const score = exitDraft.entranceScore.trim() ? Number(exitDraft.entranceScore) : null;
    if (exitDraft.type === "Graduated" && !exitDraft.date) { toast.error("Add an exit date for a graduated student."); return; }
    if (exitDraft.date && student.admissionYear != null && Number(exitDraft.date.slice(0, 4)) < student.admissionYear) { toast.error("Exit date cannot be earlier than the admission year."); return; }
    if (score != null && (!Number.isFinite(score) || score < 0)) { toast.error("Enter a score of zero or greater."); return; }
    const exit = { type: exitDraft.type, date: exitDraft.date || null, entranceNumber: exitDraft.entranceNumber.trim() || null, entranceScore: score, notes: exitDraft.notes.trim() || null };
    setStudents((current) => current.map((item) => item.id === student.id ? { ...item, exit } : item));
    setExitOpen(false);
    setExitStudentId(null);
    toast.success("Exit record updated in this preview", { description: "No permanent school record was changed." });
  }

  function tryGenerateTestimonial(student: StudentRecord) {
    const reasons = getEligibilityReasons(student);
    if (reasons.length) {
      toast.error("This student is not eligible yet.", { description: reasons.join(" · ") });
      return;
    }
    toast.info("PDF generation is not connected yet.", { description: "No copy was created or logged; previous copies remain unchanged." });
  }

  const setDraftField = (field: keyof Draft, value: string) => setDraft((current) => ({ ...current, [field]: value }));

  return <div className="app-shell">
    <aside className="sidebar" aria-label="Main navigation">
      <div className="brand-lockup"><span className="brand-icon"><GraduationCap size={23} strokeWidth={1.8} /></span><span className="brand-copy"><span className="brand-name">AVA Records</span><span className="brand-caption">SCHOOL RECORDS OFFICE</span></span></div>
      <div className="nav-section-label">Workspace</div>
      <nav className="sidebar-nav" aria-label="Workspace">
        {NAV_ITEMS.map((item) => <NavButton key={item.view} {...item} active={view === item.view} onClick={setView} />)}
      </nav>
      <div className="nav-divider" />
      <div className="nav-section-label">Tools &amp; settings</div>
      <nav className="sidebar-nav" aria-label="Tools and settings">
        {TOOL_ITEMS.map((item) => <NavButton key={item.view} {...item} active={view === item.view} onClick={setView} />)}
      </nav>
      <div className="sidebar-spacer" />
      <div className="sidebar-workspace"><div className="workspace-title"><span className="workspace-dot" />Local workspace</div><div className="workspace-copy">Sample preview only. Live records will stay on this computer.</div></div>
      <div className="sidebar-footer"><span className="officer-avatar">RO</span><span className="officer-copy"><span className="officer-name">Records Officer</span><span className="officer-role">AVA School · Local user</span></span></div>
    </aside>

    <div className="main-panel">
      <header className="topbar">
        <div className="topbar-left"><span className="breadcrumb-label">AVA School</span><span className="breadcrumb-separator">/</span><span className="breadcrumb-current">{view === "dashboard" ? "Overview" : PAGE_TITLES[view].title}</span></div>
        <div className="topbar-tools">
          <label className="global-search"><span className="sr-only">Search all student records</span><Search className="global-search-icon" size={15} /><Input value={q} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search student records…" aria-label="Search all student records" /></label>
          <span className="preview-indicator"><CloudOff size={13} />Preview</span>
          <button className="mini-icon-button" aria-label="Open school settings" title="School settings" onClick={() => setView("settings")}><Settings2 size={16} /></button>
        </div>
      </header>

      <main className="page-container">
        <div className="preview-banner" role="note"><Info size={15} /><span><strong>Interactive preview with example records.</strong> Changes are temporary; records, Excel files, backups, and PDF copies are not connected in this preview.</span></div>

        {view === "dashboard" ? <Dashboard students={students} activeCount={activeCount} eligible={eligible.length} graduates={graduates.length} onOpen={setSelectedIdFromStudent(setSelectedId)} onView={setView} onNew={() => openAdmission()} /> : null}
        {view === "records" ? <RecordsPage
          students={visibleStudents} filteredCount={filteredStudents.length} page={page} pageCount={pageCount} pageSize={pageSize} query={q}
          filter={search.filter ?? "all"} sort={search.sort ?? "newest"} filtersOpen={filtersOpen} setFiltersOpen={setFiltersOpen}
          filterValues={filterValues} setFilterValues={setFilterValues} onSearch={setSearchQuery} onOpen={setSelectedIdFromStudent(setSelectedId)} onPage={(next) => updateSearch({ page: next })}
          onPageSize={(size) => updateSearch({ pageSize: size, page: 1 })} onFilter={(filter) => updateSearch({ filter: filter === "all" ? undefined : filter, page: 1 })}
          onSort={(sort) => updateSearch({ sort, page: 1 })} onNew={() => openAdmission()}
        /> : null}
        {view === "admissions" ? <AdmissionsPage students={students} onOpen={setSelectedIdFromStudent(setSelectedId)} onNew={() => openAdmission()} /> : null}
        {view === "exits" ? <ExitsPage students={students} onOpen={setSelectedIdFromStudent(setSelectedId)} onEdit={openExit} /> : null}
        {view === "testimonials" ? <TestimonialsPage graduates={graduates} eligible={eligible} onOpen={setSelectedIdFromStudent(setSelectedId)} onGenerate={tryGenerateTestimonial} /> : null}
        {view === "imports" ? <ImportsPage file={uploadedFile} onFile={(file) => setUploadedFile(file)} inputRef={importRef} /> : null}
        {view === "backups" ? <BackupsPage /> : null}
        {view === "settings" ? <SettingsPage settings={settings} setSettings={setSettings} /> : null}
        <footer className="mt-8 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-[10px] text-muted-foreground"><span>AVA Records <span aria-hidden="true">·</span> Designed for the school records office</span><span className="inline-flex items-center gap-1.5"><LockKeyhole size={11} /> Your records belong to your school</span></footer>
      </main>
    </div>

    <AdmissionDialog open={admissionOpen} onOpenChange={setAdmissionOpen} draft={draft} setDraftField={setDraftField} legacy={legacy} setLegacy={setLegacy} errors={formErrors} onSubmit={saveAdmission} editing={Boolean(editingAdmissionId)} onCancel={() => setAdmissionOpen(false)} />
    <StudentDialog student={selectedStudent} onOpenChange={(open) => { if (!open) setSelectedId(null); }} onEdit={(student) => { setSelectedId(null); openAdmission(student); }} onExit={openExit} onGenerate={tryGenerateTestimonial} />
    <ExitDialog open={exitOpen} onOpenChange={(open) => { setExitOpen(open); if (!open) setExitStudentId(null); }} student={students.find((student) => student.id === exitStudentId) ?? null} draft={exitDraft} setDraft={setExitDraft} onSubmit={saveExit} />
  </div>;
}

function setSelectedIdFromStudent(setSelectedId: (id: string | null) => void) {
  return (student: StudentRecord) => setSelectedId(student.id);
}

function Dashboard({
  students, activeCount, eligible, graduates, onOpen, onView, onNew,
}: {
  students: StudentRecord[]; activeCount: number; eligible: number; graduates: number;
  onOpen: (student: StudentRecord) => void; onView: (view: View) => void; onNew: () => void;
}) {
  const recent = [...students].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  const latestIssuances = [
    { student: students.find((item) => item.id === "2022-7"), copy: "Original · Copy 1", date: "17 Jul 2025" },
    { student: students.find((item) => item.id === "2021-14"), copy: "Reprint · Copy 2", date: "19 Jul 2024" },
  ].filter((item) => item.student);
  return <>
    <PageHeading page={PAGE_TITLES.dashboard} actions={<><Button variant="outline" className="button-soft" onClick={() => onView("imports")}><FileSpreadsheet size={15} />Import workbook</Button><Button className="button-main" onClick={onNew}><Plus size={16} />New admission</Button></>} />
    <section className="stat-grid" aria-label="School record totals">
      <StatCard label="Total admissions" value={String(students.length)} note="Across all recorded years" icon={UsersRound} />
      <StatCard label="Active students" value={String(activeCount)} note="Currently enrolled" icon={Activity} />
      <StatCard label="Graduates" value={String(graduates)} note="With a graduated exit record" icon={GraduationCap} />
      <StatCard label="Testimonial eligible" value={String(eligible)} note="Ready for a testimonial" icon={FileCheck2} />
    </section>
    <section className="overview-grid">
      <div className="stack-gap">
        <section className="panel">
          <PanelHeading title="Recent admissions" subtitle="The latest additions to your student register" action={<button className="panel-action" onClick={() => onView("admissions")}>View admissions <ArrowRight size={13} /></button>} />
          <RecordTable students={recent} onOpen={onOpen} compact />
          <div className="results-toolbar"><span>Showing <strong>{recent.length}</strong> of <strong>{students.length}</strong> example records</span><button className="panel-action" onClick={() => onView("records")}>Open directory <ArrowUpRight size={12} /></button></div>
        </section>
        <section className="panel">
          <PanelHeading title="Recent testimonial copies" subtitle="Previously issued in the sample records" action={<button className="panel-action" onClick={() => onView("testimonials")}>All testimonials <ArrowRight size={13} /></button>} />
          {latestIssuances.length ? <div className="issue-list">{latestIssuances.map((issuance) => issuance.student ? <div className="issue-row" key={issuance.student.id}>
            <div className="issue-student"><span className="student-avatar">{initials(issuance.student)}</span><span className="min-w-0"><button className="student-name-button" onClick={() => onOpen(issuance.student!)}>{fullName(issuance.student)}</button><span className="student-subline">{issuance.student.id}</span></span></div>
            <span className="copy-chip">{issuance.copy}</span><span className="issue-date">{issuance.date}</span>
          </div> : null)}</div> : <div className="empty-state"><span className="empty-state-icon"><FileText size={18} /></span><h3 className="empty-state-title">No testimonial copies yet</h3><p className="empty-state-copy">Once a graduate qualifies, their issued copies will appear here.</p><Button variant="outline" size="sm" onClick={() => onView("testimonials")}>Review graduates</Button></div>}
          <div className="info-callout mx-4 mb-4"><Info size={14} /><span>These sample links are illustrative. This preview does not contain real PDF files or an issuance log.</span></div>
        </section>
      </div>
      <div className="stack-gap">
        <section className="panel eligibility-card">
          <div className="eligibility-heading"><div><div className="eyebrow">Graduates</div><h2 className="panel-title mt-2">Testimonial readiness</h2></div><span className="stat-icon"><Sparkles size={16} /></span></div>
          <div className="eligibility-number">{eligible}<span className="ml-1 text-[17px] text-muted-foreground">/ {graduates}</span></div>
          <div className="eligibility-label">eligible graduates in the sample records</div>
          <div className="progress-track"><div className="progress-fill" style={{ width: `${graduates ? Math.min((eligible / graduates) * 100, 100) : 0}%` }} /></div>
          <div className="eligibility-breakdown"><div className="breakdown-row"><span className="breakdown-label"><span className="breakdown-dot" />Ready for a testimonial</span><span className="breakdown-value">{eligible}</span></div><div className="breakdown-row"><span className="breakdown-label"><span className="breakdown-dot breakdown-dot-warning" />Needs a record detail</span><span className="breakdown-value">{Math.max(graduates - eligible, 0)}</span></div></div>
        </section>
        <section className="panel"><PanelHeading title="Quick actions" subtitle="Common records-office tasks" />
          <div className="quick-actions">
            <button className="quick-action" onClick={onNew}><span className="quick-action-icon"><Plus size={15} /></span><span className="quick-action-copy"><span className="quick-action-title">Add an admission</span><span className="quick-action-note">Create a student record</span></span><ChevronRight size={14} /></button>
            <button className="quick-action" onClick={() => onView("records")}><span className="quick-action-icon"><Search size={15} /></span><span className="quick-action-copy"><span className="quick-action-title">Find a student</span><span className="quick-action-note">Search the records directory</span></span><ChevronRight size={14} /></button>
            <button className="quick-action" onClick={() => onView("imports")}><span className="quick-action-icon"><FileSpreadsheet size={15} /></span><span className="quick-action-copy"><span className="quick-action-title">Import a workbook</span><span className="quick-action-note">Review rows before import</span></span><ChevronRight size={14} /></button>
            <button className="quick-action" onClick={() => onView("backups")}><span className="quick-action-icon"><Archive size={15} /></span><span className="quick-action-copy"><span className="quick-action-title">Plan a backup</span><span className="quick-action-note">See your backup locations</span></span><ChevronRight size={14} /></button>
          </div>
        </section>
        <div className="info-callout"><ShieldCheck size={15} /><span>Live school records are intended to remain on this computer. Backups can be kept on a separate drive or synced folder.</span></div>
      </div>
    </section>
  </>;
}

function RecordsPage({
  students, filteredCount, page, pageCount, pageSize, query, filter, sort, filtersOpen, setFiltersOpen, filterValues, setFilterValues, onSearch,
  onOpen, onPage, onPageSize, onFilter, onSort, onNew,
}: {
  students: StudentRecord[]; filteredCount: number; page: number; pageCount: number; pageSize: number; query: string; filter: string; sort: string;
  filtersOpen: boolean; setFiltersOpen: (open: boolean) => void;
  filterValues: { gender: string; yearFrom: string; yearTo: string; exitType: string; eligibility: string; entrance: string };
  setFilterValues: (value: { gender: string; yearFrom: string; yearTo: string; exitType: string; eligibility: string; entrance: string }) => void;
  onSearch: (query: string) => void;
  onOpen: (student: StudentRecord) => void; onPage: (page: number) => void; onPageSize: (size: number) => void;
  onFilter: (filter: string) => void; onSort: (sort: string) => void; onNew: () => void;
}) {
  const chips = [
    filter !== "all" ? { label: filter === "active" ? "Active students" : filter === "graduates" ? "Graduates" : "Testimonial eligible", clear: () => onFilter("all") } : null,
    filterValues.gender !== "all" ? { label: `Gender: ${filterValues.gender}`, clear: () => setFilterValues({ ...filterValues, gender: "all" }) } : null,
    filterValues.yearFrom || filterValues.yearTo ? { label: `Admission year: ${filterValues.yearFrom || "any"}–${filterValues.yearTo || "any"}`, clear: () => setFilterValues({ ...filterValues, yearFrom: "", yearTo: "" }) } : null,
    filterValues.exitType !== "all" ? { label: `Exit: ${filterValues.exitType}`, clear: () => setFilterValues({ ...filterValues, exitType: "all" }) } : null,
    filterValues.eligibility !== "all" ? { label: `Testimonial: ${filterValues.eligibility}`, clear: () => setFilterValues({ ...filterValues, eligibility: "all" }) } : null,
    filterValues.entrance !== "all" ? { label: `Entrance detail: ${filterValues.entrance}`, clear: () => setFilterValues({ ...filterValues, entrance: "all" }) } : null,
    query ? { label: `Search: ${query}`, clear: () => onSearch("") } : null,
  ].filter((item): item is { label: string; clear: () => void } => item != null);
  return <>
    <PageHeading page={PAGE_TITLES.records} actions={<><Button variant="outline" className="button-soft" onClick={() => toast.info("Filtered Excel export is not connected.", { description: "No file was created or downloaded." })}><Download size={15} />Export results</Button><Button className="button-main" onClick={onNew}><Plus size={16} />New admission</Button></>} />
    <div className="directory-toolbar"><div className="filter-tabs" role="group" aria-label="Quick record filters">
      {[{ value: "all", label: "All students" }, { value: "active", label: "Active" }, { value: "graduates", label: "Graduates" }, { value: "eligible", label: "Testimonial eligible" }].map((item) => <button key={item.value} className="filter-tab" aria-pressed={filter === item.value} onClick={() => onFilter(item.value)}>{item.label}</button>)}
    </div><span className="preview-indicator"><UsersRound size={12} />{filteredCount} results</span></div>
    <div className="directory-search-row"><label className="directory-search"><span className="sr-only">Search across student details</span><Search size={15} /><Input value={query} onChange={(event) => onSearch(event.target.value)} placeholder="Search name, AD_ID, guardian, phone, school…" aria-label="Search across student details" /></label>
      <Button variant="outline" className="button-soft" aria-expanded={filtersOpen} onClick={() => setFiltersOpen(!filtersOpen)}><SlidersHorizontal size={14} />Filters{chips.length ? <Badge variant="secondary" className="ml-0.5 h-5 min-w-5 justify-center rounded-full px-1 text-[9px]">{chips.length}</Badge> : null}</Button>
      <Select value={sort} onValueChange={onSort}><SelectTrigger aria-label="Sort student records" className="w-[145px] bg-card text-[10px]"><ArrowDownUp size={13} /><SelectValue /></SelectTrigger><SelectContent><SelectItem value="newest">Recently added</SelectItem><SelectItem value="name">Student name</SelectItem><SelectItem value="year">Admission year</SelectItem></SelectContent></Select>
    </div>
    {filtersOpen ? <section className="advanced-filters" aria-label="Advanced student filters"><div className="advanced-grid">
      <FilterField label="Gender"><Select value={filterValues.gender} onValueChange={(gender) => setFilterValues({ ...filterValues, gender })}><SelectTrigger aria-label="Filter by gender" className="select-trigger"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Any gender</SelectItem><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem><SelectItem value="missing">Missing</SelectItem></SelectContent></Select></FilterField>
      <FilterField label="Exit type"><Select value={filterValues.exitType} onValueChange={(exitType) => setFilterValues({ ...filterValues, exitType })}><SelectTrigger aria-label="Filter by exit type" className="select-trigger"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Any status</SelectItem><SelectItem value="none">No exit record</SelectItem>{EXIT_TYPES.map((type) => <SelectItem key={type} value={type.toLocaleLowerCase()}>{type}</SelectItem>)}</SelectContent></Select></FilterField>
      <FilterField label="Testimonial eligibility"><Select value={filterValues.eligibility} onValueChange={(eligibility) => setFilterValues({ ...filterValues, eligibility })}><SelectTrigger aria-label="Filter by testimonial eligibility" className="select-trigger"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Any eligibility</SelectItem><SelectItem value="eligible">Eligible</SelectItem><SelectItem value="not-eligible">Not eligible</SelectItem></SelectContent></Select></FilterField>
      <FilterField label="Entrance detail"><Select value={filterValues.entrance} onValueChange={(entrance) => setFilterValues({ ...filterValues, entrance })}><SelectTrigger aria-label="Filter by common entrance" className="select-trigger"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Any</SelectItem><SelectItem value="present">Present</SelectItem><SelectItem value="missing">Missing</SelectItem></SelectContent></Select></FilterField>
      <FilterField label="Admission year from"><Input type="number" min="1900" value={filterValues.yearFrom} onChange={(event) => setFilterValues({ ...filterValues, yearFrom: event.target.value })} placeholder="e.g. 2022" /></FilterField>
      <FilterField label="Admission year to"><Input type="number" min="1900" value={filterValues.yearTo} onChange={(event) => setFilterValues({ ...filterValues, yearTo: event.target.value })} placeholder="e.g. 2026" /></FilterField>
    </div><div className="advanced-actions"><Button variant="ghost" size="sm" onClick={() => setFilterValues({ gender: "all", yearFrom: "", yearTo: "", exitType: "all", eligibility: "all", entrance: "all" })}>Clear filters</Button><Button size="sm" onClick={() => setFiltersOpen(false)}><Check size={13} />Done</Button></div></section> : null}
    {chips.length ? <div className="active-filter-row" aria-label="Active filters">{chips.map((chip) => <span className="active-filter-chip" key={chip.label}>{chip.label}<button className="inline-grid place-items-center" aria-label={`Remove ${chip.label} filter`} onClick={chip.clear}><X size={11} /></button></span>)}<button className="panel-action ml-1" onClick={() => { onFilter("all"); setFilterValues({ gender: "all", yearFrom: "", yearTo: "", exitType: "all", eligibility: "all", entrance: "all" }); }}>Clear all</button></div> : null}
    <section className="panel"><div className="results-toolbar"><span className="results-count">Showing <strong>{students.length ? (page - 1) * pageSize + 1 : 0}–{Math.min(page * pageSize, filteredCount)}</strong> of <strong>{filteredCount}</strong> students</span><span className="results-tools">Rows per page <Select value={String(pageSize)} onValueChange={(value) => onPageSize(Number(value))}><SelectTrigger aria-label="Rows per page"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="25">25</SelectItem><SelectItem value="50">50</SelectItem><SelectItem value="100">100</SelectItem></SelectContent></Select></span></div>
      {filteredCount === 0 && !query && !chips.length ? <div className="empty-state"><span className="empty-state-icon"><UsersRound size={18} /></span><h3 className="empty-state-title">No student records yet</h3><p className="empty-state-copy">Add the first student admission to begin your school register.</p><Button onClick={onNew}><Plus size={14} />Add an admission</Button></div> : filteredCount === 0 ? <div className="empty-state"><span className="empty-state-icon"><Search size={18} /></span><h3 className="empty-state-title">No matching records</h3><p className="empty-state-copy">Try a shorter search or clear one of the active filters.</p><Button variant="outline" onClick={() => { onFilter("all"); setFilterValues({ gender: "all", yearFrom: "", yearTo: "", exitType: "all", eligibility: "all", entrance: "all" }); }}>Clear filters</Button></div> : <RecordTable students={students} onOpen={onOpen} showEligibility />}
      <div className="table-footer"><span>Page {page} of {pageCount}</span><div className="pagination-actions"><button className="mini-icon-button" aria-label="Previous page" disabled={page <= 1} onClick={() => onPage(Math.max(page - 1, 1))}><ChevronLeft size={15} /></button><span className="px-2">{page} / {pageCount}</span><button className="mini-icon-button" aria-label="Next page" disabled={page >= pageCount} onClick={() => onPage(Math.min(page + 1, pageCount))}><ChevronRight size={15} /></button></div></div>
    </section>
  </>;
}

function FilterField({ label, children }: { label: string; children: ReactNode }) {
  return <div className="filter-field"><label>{label}</label>{children}</div>;
}

function AdmissionsPage({ students, onOpen, onNew }: { students: StudentRecord[]; onOpen: (student: StudentRecord) => void; onNew: () => void }) {
  const rows = [...students].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return <><PageHeading page={PAGE_TITLES.admissions} actions={<Button className="button-main" onClick={onNew}><Plus size={16} />New admission</Button>} />
    <div className="info-callout mb-4"><Info size={14} /><span>Newest sample admissions appear first. Create a record here or open one to review the admission details.</span></div>
    <section className="panel"><PanelHeading title="Admission register" subtitle={`${rows.length} sample student records`} /><RecordTable students={rows} onOpen={onOpen} /><div className="results-toolbar"><span>Records stay available when an exit is recorded.</span><button className="panel-action" onClick={onNew}>Add another student <Plus size={12} /></button></div></section>
  </>;
}

function ExitsPage({ students, onOpen, onEdit }: { students: StudentRecord[]; onOpen: (student: StudentRecord) => void; onEdit: (student: StudentRecord) => void }) {
  const exited = students.filter((student) => student.exit).sort((a, b) => (b.exit?.date ?? "").localeCompare(a.exit?.date ?? ""));
  return <><PageHeading page={PAGE_TITLES.exits} />
    <div className="info-callout mb-4"><Info size={14} /><span>Graduated, transferred, withdrawn, and other exits remain attached to the student record. An exit never deletes an admission.</span></div>
    <section className="panel"><PanelHeading title="Recorded exits" subtitle={`${exited.length} sample exit records`} />{exited.length ? <div className="table-wrap"><table className="records-table"><thead><tr><th>Student</th><th>AD_ID</th><th>Exit type</th><th>Date of exit</th><th>Entrance number</th><th>Score</th><th></th></tr></thead><tbody>{exited.map((student) => <tr key={student.id}><td><StudentCell student={student} onOpen={onOpen} /></td><td><span className="id-code">{student.id}</span></td><td><StatusBadge student={student} /></td><td>{displayDate(student.exit?.date ?? null)}</td><td className={student.exit?.entranceNumber ? "" : "muted-cell"}>{student.exit?.entranceNumber ?? "N/A"}</td><td className={student.exit?.entranceScore != null ? "" : "muted-cell"}>{student.exit?.entranceScore ?? "N/A"}</td><td><button className="mini-icon-button" aria-label={`Edit ${fullName(student)} exit`} onClick={() => onEdit(student)}><MoreHorizontal size={15} /></button></td></tr>)}</tbody></table></div> : <div className="empty-state"><span className="empty-state-icon"><ArrowRight size={18} /></span><h3 className="empty-state-title">No exits recorded</h3><p className="empty-state-copy">Student exits will appear here after you add an exit record.</p></div>}</section>
  </>;
}

function TestimonialsPage({ graduates, eligible, onOpen, onGenerate }: { graduates: StudentRecord[]; eligible: StudentRecord[]; onOpen: (student: StudentRecord) => void; onGenerate: (student: StudentRecord) => void }) {
  return <><PageHeading page={PAGE_TITLES.testimonials} actions={<NotConnectedButton><Download size={14} />Export issuance log</NotConnectedButton>} />
    <div className="feature-grid"><div className="feature-card"><span className="feature-icon"><GraduationCap size={17} /></span><p className="feature-title">{graduates.length} graduates</p><p className="feature-copy">Students with an exit marked Graduated.</p><span className="feature-foot"><CheckCircle2 size={12} />Graduation status is recorded</span></div><div className="feature-card"><span className="feature-icon"><Sparkles size={17} /></span><p className="feature-title">{eligible.length} ready to issue</p><p className="feature-copy">Graduation, exit date, and an entrance number or score are all present.</p><span className="feature-foot"><ShieldCheck size={12} />Eligibility based on the stated rule</span></div><div className="feature-card"><span className="feature-icon"><FileText size={17} /></span><p className="feature-title">2 sample copies</p><p className="feature-copy">Prior issuance examples shown on the dashboard for the demonstration only.</p><span className="feature-foot"><Info size={12} />No real PDFs are included</span></div></div>
    <div className="info-callout mb-4"><Info size={14} /><span>A graduate is eligible only with an exit date and a common entrance number or score. A score of zero counts as present; phone 2 is never printed.</span></div>
    <section className="panel"><PanelHeading title="Graduation eligibility" subtitle="Review missing requirements before preparing a copy" />{graduates.length ? <div className="table-wrap"><table className="records-table"><thead><tr><th>Student</th><th>AD_ID</th><th>Exit date</th><th>Entrance detail</th><th>Eligibility</th><th></th></tr></thead><tbody>{graduates.map((student) => { const reasons = getEligibilityReasons(student); return <tr key={student.id}><td><StudentCell student={student} onOpen={onOpen} /></td><td><span className="id-code">{student.id}</span></td><td>{displayDate(student.exit?.date ?? null)}</td><td className={student.exit?.entranceNumber || student.exit?.entranceScore != null ? "" : "muted-cell"}>{student.exit?.entranceNumber ?? (student.exit?.entranceScore != null ? `Score ${student.exit.entranceScore}` : "N/A")}</td><td><span title={reasons.join("; ")}><EligibilityBadge student={student} /></span></td><td>{isTestimonialEligible(student) ? <Button size="sm" onClick={() => onGenerate(student)}>Prepare copy</Button> : <button className="panel-action" onClick={() => onOpen(student)}>Review details <ArrowUpRight size={12} /></button>}</td></tr>; })}</tbody></table></div> : <div className="empty-state"><span className="empty-state-icon"><GraduationCap size={18} /></span><h3 className="empty-state-title">No graduates to review</h3><p className="empty-state-copy">Graduated exits will appear here. Transfers and withdrawals do not qualify.</p></div>}</section>
  </>;
}

function ImportsPage({ file, onFile, inputRef }: { file: File | null; onFile: (file: File | null) => void; inputRef: React.RefObject<HTMLInputElement | null> }) {
  const handleFile = (selected: File | undefined) => {
    if (!selected) return;
    if (!selected.name.toLocaleLowerCase().endsWith(".xlsx")) { toast.error("Choose an .xlsx workbook."); return; }
    if (selected.size > 10 * 1024 * 1024) { toast.error("This workbook is over 10 MB.", { description: "Choose a smaller .xlsx file to continue." }); return; }
    onFile(selected);
    toast.info("Workbook selected for the preview.", { description: "This frontend does not read or validate the workbook contents." });
  };
  return <><PageHeading page={PAGE_TITLES.imports} actions={<NotConnectedButton><Download size={14} />Download workbook template</NotConnectedButton>} />
    <div className="settings-grid"><div className="stack-gap"><section className="panel"><PanelHeading title="Choose a student workbook" subtitle="Supported file: .xlsx · Maximum size: 10 MB" /><div className="px-5 pb-5"><input className="hidden-input" type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ref={inputRef} onChange={(event) => handleFile(event.target.files?.[0])} /><div className="import-dropzone"><span className="dropzone-icon"><FileSpreadsheet size={20} /></span><h2 className="dropzone-title">Start with an Excel workbook</h2><p className="dropzone-copy">Your original records stay unchanged while an import is reviewed. This preview checks the file name and size only.</p><Button onClick={() => inputRef.current?.click()}><FolderOpen size={14} />Choose workbook</Button><span className="mt-3 text-[9px] text-muted-foreground">Excel workbook · .xlsx · up to 10 MB</span></div>{file ? <div className="upload-summary"><FileSpreadsheet size={15} /><span className="upload-name">{file.name}</span><span>{(file.size / 1024).toFixed(0)} KB</span><button className="mini-icon-button" aria-label="Remove selected workbook" onClick={() => onFile(null)}><X size={13} /></button></div> : null}</div></section>
      <section className="panel"><PanelHeading title="Before anything is imported" subtitle="A safe review gives you a chance to catch mistakes" /><div className="steps-list"><Step number="1" title="Check the workbook" copy="Required headers include ID, Surname, First Name, and Year of Admission. Extra columns are ignored." /><Step number="2" title="Preview every proposed change" copy="Review matching student IDs, duplicate rows, conflicts, warnings, and errors before confirming." /><Step number="3" title="Back up first, then confirm" copy="The real import must create a successful backup and apply accepted changes together." /></div></section></div>
      <div className="stack-gap"><section className="panel"><PanelHeading title="Workbook essentials" /><div className="px-5 pb-5"><div className="info-callout"><Info size={14} /><span>Use one flat <strong>Students</strong> sheet. Header matching is case- and space-insensitive; documented aliases are supported.</span></div><div className="mt-4 rounded-xl border border-border bg-muted p-3"><div className="mb-2 flex items-center gap-2 text-[10px] font-bold"><FileSpreadsheet size={14} className="text-primary" />Required columns</div><div className="flex flex-wrap gap-1.5">{["ID", "Surname", "First Name", "Year of Admission"].map((header) => <span key={header} className="rounded-md border border-border bg-card px-2 py-1 text-[9px] text-muted-foreground">{header}</span>)}</div></div></div></section><div className="info-callout"><ShieldCheck size={14} /><span>The live records database is not changed during preview. A successful pre-import backup is required before a real commit.</span></div></div></div>
    <section className="panel mt-4"><PanelHeading title="Reconciliation preview" subtitle="Rows are not parsed in this frontend-only sample." />{file ? <div className="empty-state"><span className="empty-state-icon"><ClipboardList size={18} /></span><h3 className="empty-state-title">Ready for a real preview</h3><p className="empty-state-copy">“{file.name}” is selected, but no workbook rows have been read or validated.</p><Button variant="outline" onClick={() => toast.info("Workbook parsing and reconciliation are not connected.", { description: "No records were read, changed, or imported." })}><SlidersHorizontal size={14} />Review import</Button></div> : <div className="empty-state"><span className="empty-state-icon"><ClipboardList size={18} /></span><h3 className="empty-state-title">No workbook selected</h3><p className="empty-state-copy">Choose a workbook to begin. It will need a real validation and reconciliation service before it can be imported.</p></div>}</section>
  </>;
}

function Step({ number, title, copy }: { number: string; title: string; copy: string }) {
  return <div className="step-row"><span className="step-number">{number}</span><span><span className="step-title">{title}</span><span className="step-copy">{copy}</span></span></div>;
}

function BackupsPage() {
  return <><PageHeading page={PAGE_TITLES.backups} actions={<NotConnectedButton><Archive size={14} />Create backup</NotConnectedButton>} />
    <div className="feature-grid"><div className="feature-card"><span className="feature-icon"><HardDriveIcon /></span><p className="feature-title">Live records</p><p className="feature-copy">The SQLite database and working data belong outside a synced OneDrive folder.</p><span className="feature-foot"><MapPin size={12} />Path shown when local storage is connected</span></div><div className="feature-card"><span className="feature-icon"><Archive size={17} /></span><p className="feature-title">Backup copies</p><p className="feature-copy">Choose a separate drive or a synced folder such as OneDrive for backup archives.</p><span className="feature-foot"><ShieldCheck size={12} />Backups should be verified before restore</span></div><div className="feature-card"><span className="feature-icon"><CalendarDays size={17} /></span><p className="feature-title">Retention</p><p className="feature-copy">Keep from 1 to 365 archives, based on the school’s backup policy.</p><span className="feature-foot"><Info size={12} />No scheduled backup is active in preview</span></div></div>
    <div className="settings-grid"><section className="panel"><PanelHeading title="Storage locations" subtitle="No computer folders are connected to this preview" /><div className="px-5 pb-4"><div className="path-row"><span className="path-label"><FolderOpen size={15} /><span><span className="path-title">Live database &amp; working data</span><span className="path-copy">Keep outside OneDrive and other sync folders</span></span></span><span className="path-value">Not connected</span></div><div className="path-row"><span className="path-label"><Archive size={15} /><span><span className="path-title">Backup folder</span><span className="path-copy">A backup can be stored on another drive or synced folder</span></span></span><span className="path-value">Not connected</span></div><div className="path-row"><span className="path-label"><FileText size={15} /><span><span className="path-title">Automatic backup schedule</span><span className="path-copy">Daily startup, before import, and before migration</span></span></span><span className="path-value">Not active</span></div></div></section>
      <section className="data-rule-card"><h3>Restore safely</h3><ul className="rule-list"><li><CheckCircle2 size={14} />Restore only a valid AVA backup with its manifest and checksums.</li><li><CheckCircle2 size={14} />Keep a <code>pre_restore</code> copy of the current data.</li><li><CheckCircle2 size={14} />Stop the local app before restoring an archive.</li><li><CircleAlert size={14} className="text-warning" />A restore cannot be performed from this preview.</li></ul></section></div>
    <div className="info-callout mt-4"><Info size={14} /><span>This screen explains the intended local backup workflow only. It has not created, listed, restored, or verified any files.</span></div>
  </>;
}

function HardDriveIcon() { return <BriefcaseBusiness size={17} />; }

function SettingsPage({ settings, setSettings }: { settings: { schoolName: string; address: string; motto: string; signatory: string; title: string; backupFolder: string; retention: string }; setSettings: (settings: { schoolName: string; address: string; motto: string; signatory: string; title: string; backupFolder: string; retention: string }) => void }) {
  const update = (key: keyof typeof settings, value: string) => setSettings({ ...settings, [key]: value });
  return <><PageHeading page={PAGE_TITLES.settings} actions={<Button variant="outline" className="button-soft" onClick={() => toast.info("Settings are preview-only.", { description: "No settings were written to disk." })}><Check size={14} />Save settings</Button>} />
    <div className="settings-grid"><section className="panel"><PanelHeading title="School details" subtitle="Used on school records and testimonial documents" /><div className="settings-card-content"><div className="settings-fields"><FormField id="schoolName" label="School name"><Input id="schoolName" value={settings.schoolName} onChange={(event) => update("schoolName", event.target.value)} /></FormField><FormField id="schoolAddress" label="School address"><Input id="schoolAddress" value={settings.address} onChange={(event) => update("address", event.target.value)} /></FormField><FormField id="schoolMotto" label="School motto"><Input id="schoolMotto" value={settings.motto} onChange={(event) => update("motto", event.target.value)} /></FormField><FormField id="schoolSignatory" label="Signatory name"><Input id="schoolSignatory" value={settings.signatory} onChange={(event) => update("signatory", event.target.value)} /></FormField><FormField id="schoolSignatoryTitle" label="Signatory title"><Input id="schoolSignatoryTitle" value={settings.title} onChange={(event) => update("title", event.target.value)} /></FormField><FormField id="schoolLogo" label="School logo file"><div className="flex gap-2"><Input id="schoolLogo" readOnly value="No logo selected" /><NotConnectedButton className="shrink-0">Choose file</NotConnectedButton></div></FormField></div><div className="settings-footer"><Button onClick={() => toast.info("Settings are preview-only.", { description: "No settings were written to disk." })}>Save school details</Button></div></div></section>
      <div className="stack-gap"><section className="panel"><PanelHeading title="Backup preferences" subtitle="Live records and backup copies have different locations" /><div className="settings-card-content"><FormField id="backupFolder" label="Backup destination"><Input id="backupFolder" value={settings.backupFolder} onChange={(event) => update("backupFolder", event.target.value)} /><span className="field-hint">Example only; this preview cannot check local folders.</span></FormField><FormField id="retention" label="Archives to keep"><Input id="retention" type="number" min="1" max="365" value={settings.retention} onChange={(event) => update("retention", event.target.value)} /></FormField><div className="info-callout"><ShieldCheck size={14} /><span>Keep live data outside OneDrive. Backups can use OneDrive or an external drive.</span></div></div></section>
        <section className="data-rule-card"><h3>Testimonial template</h3><ul className="rule-list"><li><CheckCircle2 size={14} />School details above will be used in a real issued copy.</li><li><CheckCircle2 size={14} />Missing student details are displayed as N/A.</li><li><CheckCircle2 size={14} />Parent phone 2 is never printed.</li><li><Info size={14} />Current template version: <strong>v1-draft</strong>.</li></ul></section></div></div>
    <div className="info-callout mt-4"><Info size={14} /><span>Settings shown here are for illustration. They are not saved and will reset when this preview refreshes.</span></div>
  </>;
}

function FormField({ id, label, children, required, hint, error }: { id: string; label: string; children: ReactNode; required?: boolean; hint?: string; error?: string }) {
  return <div className="form-field"><label htmlFor={id}>{label}{required ? <span className="required-mark"> *</span> : <span className="ml-1 font-normal text-muted-foreground">Optional</span>}</label>{children}{hint ? <span className="field-hint">{hint}</span> : null}{error ? <span className="field-error">{error}</span> : null}</div>;
}

function AdmissionDialog({
  open, onOpenChange, draft, setDraftField, legacy, setLegacy, errors, onSubmit, editing, onCancel,
}: {
  open: boolean; onOpenChange: (open: boolean) => void; draft: Draft; setDraftField: (field: keyof Draft, value: string) => void;
  legacy: boolean; setLegacy: (legacy: boolean) => void; errors: string[]; onSubmit: (event: FormEvent<HTMLFormElement>) => void; editing: boolean; onCancel: () => void;
}) {
  const thisYear = new Date().getFullYear();
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="dialog-wide"><DialogHeader><DialogTitle className="dialog-title">{editing ? "Edit admission details" : "Add a student admission"}</DialogTitle><DialogDescription className="dialog-description">{editing ? "Update the student’s admission information. Their AD_ID stays unchanged." : "Start a student record. Required details are marked with an asterisk."}</DialogDescription></DialogHeader>
    <form className="dialog-form" onSubmit={onSubmit} noValidate>
      {errors.length ? <div className="form-error-summary" role="alert"><strong>Please review these details:</strong><ul className="mt-1 list-disc pl-4">{errors.map((error) => <li key={error}>{error}</li>)}</ul>{errors.some((error) => error.includes("similar record")) ? <div className="duplicate-warning mt-2">If you have checked that this is a different student, save again to confirm the possible match.</div> : null}</div> : null}
      <div className="form-section-title"><UserRound size={14} />Student information</div>
      <div className="form-grid"><FormField id="admissionSurname" label="Surname" required><Input id="admissionSurname" value={draft.surname} onChange={(event) => setDraftField("surname", event.target.value)} autoComplete="family-name" /></FormField><FormField id="admissionFirstName" label="First name" required><Input id="admissionFirstName" value={draft.firstName} onChange={(event) => setDraftField("firstName", event.target.value)} autoComplete="given-name" /></FormField><FormField id="admissionOtherNames" label="Other names"><Input id="admissionOtherNames" value={draft.otherNames} onChange={(event) => setDraftField("otherNames", event.target.value)} /></FormField><FormField id="admissionDob" label="Date of birth"><Input id="admissionDob" type="date" max={new Date().toISOString().slice(0, 10)} value={draft.dateOfBirth} onChange={(event) => setDraftField("dateOfBirth", event.target.value)} /></FormField></div>
      <div className="form-field"><label>Gender <span className="ml-1 font-normal text-muted-foreground">Optional</span></label><div className="choice-row" role="group" aria-label="Gender">{["Male", "Female", "Other"].map((gender) => <button key={gender} type="button" className="choice-button" aria-pressed={draft.gender === gender} onClick={() => setDraftField("gender", draft.gender === gender ? "" : gender)}>{gender}</button>)}</div></div>
      <div className="form-section-title"><CalendarDays size={14} />Admission details</div>
      <div className="form-grid"><FormField id="admissionYear" label="Year of admission" required={!legacy} hint="Enter a year from 1900 to the current year."><Input id="admissionYear" inputMode="numeric" placeholder={legacy ? "Leave blank if unknown" : String(thisYear)} value={draft.admissionYear} onChange={(event) => setDraftField("admissionYear", event.target.value)} /></FormField><FormField id="previousSchool" label="Previous school"><Input id="previousSchool" value={draft.previousSchool} onChange={(event) => setDraftField("previousSchool", event.target.value)} /></FormField><FormField id="previousClass" label="Class at previous school"><Input id="previousClass" value={draft.previousClass} onChange={(event) => setDraftField("previousClass", event.target.value)} /></FormField></div>
      {!editing ? <label className="legacy-check"><input type="checkbox" checked={legacy} onChange={(event) => { setLegacy(event.target.checked); if (event.target.checked) setDraftField("admissionYear", ""); else if (!draft.admissionYear) setDraftField("admissionYear", String(thisYear)); }} /><span><strong>Historical / legacy record</strong><br />For records with no usable admission year. The record will receive a LEGACY ID.</span></label> : null}
      <div className="form-section-title"><Heart size={14} />Parent / guardian</div>
      <div className="form-grid"><FormField id="guardianName" label="Parent / guardian name"><Input id="guardianName" value={draft.guardian} onChange={(event) => setDraftField("guardian", event.target.value)} /></FormField><FormField id="guardianPhone1" label="Phone 1" hint="11 digits beginning with 0; +234 is also accepted."><Input id="guardianPhone1" type="tel" value={draft.phone1} onChange={(event) => setDraftField("phone1", event.target.value)} /></FormField><FormField id="guardianPhone2" label="Phone 2"><Input id="guardianPhone2" type="tel" value={draft.phone2} onChange={(event) => setDraftField("phone2", event.target.value)} /><span className="phone-two-warning"><Info size={11} />Never appears on testimonials.</span></FormField><FormField id="studentAddress" label="Home address"><Textarea id="studentAddress" rows={2} value={draft.address} onChange={(event) => setDraftField("address", event.target.value)} /></FormField></div>
      <DialogFooter className="dialog-actions"><span className="text-[9px] text-muted-foreground">Changes in this preview are temporary.</span><span className="dialog-actions-right"><Button type="button" variant="outline" onClick={onCancel}>Cancel</Button><Button type="submit"><Check size={14} />{editing ? "Save changes" : "Add student"}</Button></span></DialogFooter>
    </form>
  </DialogContent></Dialog>;
}

function StudentDialog({
  student, onOpenChange, onEdit, onExit, onGenerate,
}: {
  student: StudentRecord | null; onOpenChange: (open: boolean) => void; onEdit: (student: StudentRecord) => void; onExit: (student: StudentRecord) => void; onGenerate: (student: StudentRecord) => void;
}) {
  const open = student != null;
  const reasons = student ? getEligibilityReasons(student) : [];
  const info: [string, string | number | null][] = student ? [
    ["Date of birth", displayDate(student.dateOfBirth)], ["Gender", student.gender], ["Parent / guardian", student.guardian],
    ["Phone 1", student.phone1], ["Phone 2", student.phone2], ["Admission year", student.admissionYear],
    ["Previous school", student.previousSchool], ["Previous class", student.previousClass], ["Home address", student.address],
  ] : [];
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="dialog-medium"><DialogHeader><DialogTitle className="sr-only">Student record details</DialogTitle><DialogDescription className="sr-only">Admission, family, exit, and testimonial eligibility details for the selected student.</DialogDescription></DialogHeader>{student ? <div className="grid gap-4">
    <div className="detail-hero"><span className="detail-avatar">{initials(student)}</span><div className="min-w-0 flex-1"><h2 className="detail-name">{fullName(student)}</h2><div className="detail-id">AD_ID · {student.id}</div></div><StatusBadge student={student} /></div>
    <div className="detail-grid">{info.map(([label, value]) => <div className="detail-value-card" key={label}><div className="detail-label">{label}</div><div className={`detail-value ${value == null || value === "" ? "text-muted-foreground" : ""}`}>{value ?? "N/A"}</div></div>)}</div>
    <section className="detail-section"><div className="detail-section-heading"><span>Exit record</span><button className="panel-action" onClick={() => onExit(student)}>{student.exit ? "Edit exit" : "Add exit"}<ArrowUpRight size={12} /></button></div>{student.exit ? <div className="detail-exit"><div className="flex flex-wrap items-center justify-between gap-2"><StatusBadge student={student} /><span className="text-[10px] text-muted-foreground">{displayDate(student.exit.date)}</span></div><div className="mt-3 grid grid-cols-2 gap-3 text-[10px]"><span className="text-muted-foreground">Common entrance no.<strong className="ml-1 text-foreground">{student.exit.entranceNumber ?? "N/A"}</strong></span><span className="text-muted-foreground">Score<strong className="ml-1 text-foreground">{student.exit.entranceScore ?? "N/A"}</strong></span></div>{student.exit.notes ? <p className="mb-0 mt-2 text-[10px] text-muted-foreground">{student.exit.notes}</p> : null}</div> : <div className="info-callout"><Info size={13} /><span>No exit record yet. Transfers and withdrawals are recorded without changing the admission.</span></div>}</section>
    <section className="detail-section"><div className="detail-section-heading"><span>Testimonial eligibility</span><EligibilityBadge student={student} /></div><div className={`eligibility-note ${reasons.length === 0 ? "is-eligible" : ""}`}>{reasons.length ? <CircleAlert size={14} /> : <CheckCircle2 size={14} />}<span>{reasons.length ? <>Not eligible yet: {reasons.join("; ")}.</> : <>This graduate meets the eligibility rule. A real PDF still needs the connected local document service.</>}</span></div></section>
    <DialogFooter className="dialog-actions"><span className="text-[9px] text-muted-foreground">Created {displayDate(student.createdAt)}</span><span className="dialog-actions-right"><Button variant="outline" size="sm" onClick={() => onGenerate(student)} disabled={!isTestimonialEligible(student)}><FileText size={13} />Prepare testimonial</Button><Button variant="outline" size="sm" onClick={() => onEdit(student)}><Settings2 size={13} />Edit admission</Button></span></DialogFooter>
  </div> : null}</DialogContent></Dialog>;
}

function ExitDialog({ open, onOpenChange, student, draft, setDraft, onSubmit }: {
  open: boolean; onOpenChange: (open: boolean) => void; student: StudentRecord | null; draft: ExitDraft; setDraft: (draft: ExitDraft) => void; onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="dialog-medium"><DialogHeader><DialogTitle className="dialog-title">{student?.exit ? "Edit exit record" : "Record a student exit"}</DialogTitle><DialogDescription className="dialog-description">{student ? `For ${fullName(student)} · ${student.id}. An exit never deletes the student record.` : "Record the student’s next step."}</DialogDescription></DialogHeader><form className="dialog-form" onSubmit={onSubmit}>
    <div className="form-field"><label>Exit type <span className="required-mark">*</span></label><div className="exit-type-grid" role="group" aria-label="Exit type">{EXIT_TYPES.map((type) => <button type="button" key={type} className="choice-button" aria-pressed={draft.type === type} onClick={() => setDraft({ ...draft, type })}>{type}</button>)}</div></div>
    <div className="form-grid"><FormField id="exitDate" label="Date of exit" required={draft.type === "Graduated"}><Input id="exitDate" type="date" value={draft.date} onChange={(event) => setDraft({ ...draft, date: event.target.value })} /></FormField><FormField id="entranceNumber" label="Common entrance number"><Input id="entranceNumber" value={draft.entranceNumber} onChange={(event) => setDraft({ ...draft, entranceNumber: event.target.value })} /></FormField><FormField id="entranceScore" label="Common entrance score"><Input id="entranceScore" type="number" min="0" step="any" value={draft.entranceScore} onChange={(event) => setDraft({ ...draft, entranceScore: event.target.value })} /></FormField><FormField id="exitNotes" label="Notes"><Textarea id="exitNotes" rows={2} value={draft.notes} onChange={(event) => setDraft({ ...draft, notes: event.target.value })} /></FormField></div>
    <div className="info-callout"><Info size={13} /><span>Only a graduated student with an exit date and an entrance number or score can receive a testimonial.</span></div>
    <DialogFooter className="dialog-actions"><span className="text-[9px] text-muted-foreground">Sample preview only.</span><span className="dialog-actions-right"><Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button><Button type="submit"><Check size={14} />Save exit</Button></span></DialogFooter>
  </form></DialogContent></Dialog>;
}

export const __recordsAppHelpersForTests = { displayDate, fullName, currentStatus };