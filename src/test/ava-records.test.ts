import { describe, expect, it } from "vitest";

import {
  getEligibilityReasons,
  isTestimonialEligible,
  matchesGlobalSearch,
  normalizePhoneNumber,
  type StudentRecord,
} from "@/lib/ava-records";

const student: StudentRecord = {
  id: "2022-7",
  surname: "Adebayo",
  firstName: "Tola",
  otherNames: null,
  dateOfBirth: "2013-04-15",
  gender: "Female",
  guardian: "Bola Adebayo",
  phone1: "0803-555-0101",
  phone2: null,
  address: null,
  admissionYear: 2022,
  previousSchool: "Bright Future School",
  previousClass: "Primary 3",
  exit: {
    type: "Graduated",
    date: "2025-07-18",
    entranceNumber: null,
    entranceScore: 0,
    notes: null,
  },
  createdAt: "2022-09-01",
};

describe("AVA Records business rules", () => {
  it("allows a graduated student with an exit date and a score of zero", () => {
    expect(isTestimonialEligible(student)).toBe(true);
    expect(getEligibilityReasons(student)).toEqual([]);
  });

  it("explains why a non-graduate cannot receive a testimonial", () => {
    const transferred = { ...student, exit: { ...student.exit!, type: "Transferred" as const } };
    expect(isTestimonialEligible(transferred)).toBe(false);
    expect(getEligibilityReasons(transferred)).toContain("Exit type must be Graduated");
  });

  it("normalizes punctuation and the +234 prefix to an 11-digit local number", () => {
    expect(normalizePhoneNumber("+234 803-555-0101")).toEqual({ value: "08035550101", error: null });
  });

  it("finds records by a phone number even when punctuation differs", () => {
    expect(matchesGlobalSearch(student, "0803 555 0101")).toBe(true);
  });
});