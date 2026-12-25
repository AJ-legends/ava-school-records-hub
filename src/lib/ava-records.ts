export const EXIT_TYPES = ["Graduated", "Transferred", "Withdrawn", "Other"] as const;

export type ExitType = (typeof EXIT_TYPES)[number];

export type StudentExit = {
  type: ExitType;
  date: string | null;
  entranceNumber: string | null;
  entranceScore: number | null;
  notes: string | null;
};

export type StudentRecord = {
  id: string;
  surname: string;
  firstName: string;
  otherNames: string | null;
  dateOfBirth: string | null;
  gender: "Male" | "Female" | "Other" | null;
  guardian: string | null;
  phone1: string | null;
  phone2: string | null;
  address: string | null;
  admissionYear: number | null;
  previousSchool: string | null;
  previousClass: string | null;
  exit: StudentExit | null;
  createdAt: string;
};

export function getEligibilityReasons(student: StudentRecord): string[] {
  const reasons: string[] = [];
  if (student.exit?.type !== "Graduated") reasons.push("Exit type must be Graduated");
  if (!student.exit?.date) reasons.push("Exit date is missing");
  if (!student.exit?.entranceNumber?.trim() && student.exit?.entranceScore == null) {
    reasons.push("Common entrance number or score is missing");
  }
  return reasons;
}

export function isTestimonialEligible(student: StudentRecord): boolean {
  return getEligibilityReasons(student).length === 0;
}

export function normalizePhoneNumber(raw: string): { value: string | null; error: string | null } {
  const trimmed = raw.trim();
  if (!trimmed) return { value: null, error: null };

  const digits = trimmed.replace(/\D/g, "");
  const normalized = trimmed.startsWith("+234") ? `0${digits.slice(3)}` : digits;

  if (!/^0\d{10}$/.test(normalized)) {
    return { value: null, error: "Enter 11 digits starting with 0, or use +234 followed by 10 digits." };
  }

  return { value: normalized, error: null };
}

export function nextManualId(
  records: StudentRecord[],
  admissionYear: number | null,
  legacy: boolean,
): string {
  const prefix = legacy ? "LEGACY" : String(admissionYear ?? new Date().getFullYear());
  let max = 0;

  for (const record of records) {
    const match = record.id.match(new RegExp(`^${prefix}-(\\d+)$`));
    const suffix = match?.[1];
    if (suffix) max = Math.max(max, Number(suffix));
  }

  return `${prefix}-${max + 1}`;
}

export function matchesGlobalSearch(student: StudentRecord, query: string): boolean {
  const needle = query.trim().toLocaleLowerCase();
  if (!needle) return true;

  const textFields = [
    student.id,
    student.surname,
    student.firstName,
    student.otherNames,
    student.guardian,
    student.previousSchool,
    student.exit?.entranceNumber,
  ];
  if (textFields.some((value) => value?.toLocaleLowerCase().includes(needle))) return true;

  const phoneNeedle = needle.replace(/\D/g, "");
  if (!phoneNeedle) return false;
  return [student.phone1, student.phone2].some((phone) =>
    phone?.replace(/\D/g, "").includes(phoneNeedle),
  );
}

export function titleCaseName(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase()
    .replace(/(^|[\s'-])([a-z])/g, (_match, separator: string, letter: string) =>
      `${separator}${letter.toLocaleUpperCase()}`,
    );
}