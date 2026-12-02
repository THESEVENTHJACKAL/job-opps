import type { JobMatchInput, ProfileMatchInput } from "@/lib/domains/matching/types";
import type { ApplicationStatus } from "@/lib/domains/applications/status";

export interface MockJob extends JobMatchInput {
  id: string;
  organization: string;
  verified: boolean;
  employmentType: string;
  employmentTypeLabel: string;
  locationLabel: string;
  postedAt: string;
  closingAt: string;
  applicantCount: number;
}

export const mockJobs: MockJob[] = [
  {
    id: "job-frontend",
    title: "Senior Frontend Engineer",
    organization: "Northline Systems",
    verified: true,
    locationLabel: "Lagos · Hybrid",
    location: "Lagos",
    workArrangement: "HYBRID",
    employmentType: "FULL_TIME",
    employmentTypeLabel: "Full-time",
    requiredSkills: ["React", "TypeScript", "Next.js"],
    preferredSkills: ["Tailwind CSS", "Accessibility"],
    minYearsExperience: 5,
    roles: ["Frontend Engineer", "Software Engineer"],
    salaryMin: 1_000_000_000,
    salaryMax: 1_600_000_000,
    currency: "NGN",
    postedAt: "2026-11-24T09:00:00Z",
    closingAt: "2026-12-24T23:59:00Z",
    applicantCount: 18,
  },
  {
    id: "job-designer",
    title: "Product Designer",
    organization: "Studio Meridian",
    verified: false,
    locationLabel: "Abuja · Hybrid",
    location: "Abuja",
    workArrangement: "HYBRID",
    employmentType: "FULL_TIME",
    employmentTypeLabel: "Full-time",
    requiredSkills: ["Figma", "Design Systems"],
    preferredSkills: ["User Research", "Prototyping"],
    minYearsExperience: 3,
    roles: ["Product Designer", "UX Designer"],
    salaryMin: 700_000_000,
    salaryMax: 1_100_000_000,
    currency: "NGN",
    postedAt: "2026-11-27T09:00:00Z",
    closingAt: "2026-12-20T23:59:00Z",
    applicantCount: 9,
  },
  {
    id: "job-data",
    title: "Data Analyst",
    organization: "Insight Works",
    verified: true,
    locationLabel: "Remote · Nigeria",
    location: "Remote",
    workArrangement: "REMOTE",
    employmentType: "CONTRACT",
    employmentTypeLabel: "Contract",
    requiredSkills: ["SQL", "Excel", "Power BI"],
    preferredSkills: ["Python", "Statistics"],
    minYearsExperience: 2,
    roles: ["Data Analyst", "Business Analyst"],
    salaryMin: 600_000_000,
    salaryMax: 900_000_000,
    currency: "NGN",
    postedAt: "2026-11-29T09:00:00Z",
    closingAt: "2026-12-15T23:59:00Z",
    applicantCount: 24,
  },
  {
    id: "job-hr",
    title: "HR Assistant",
    organization: "Delta Partners",
    verified: false,
    locationLabel: "Port Harcourt · On-site",
    location: "Port Harcourt",
    workArrangement: "ON_SITE",
    employmentType: "FULL_TIME",
    employmentTypeLabel: "Full-time",
    requiredSkills: ["Recruiting", "Employee Relations"],
    preferredSkills: ["HRIS"],
    minYearsExperience: 1,
    roles: ["HR Assistant", "Recruiter"],
    salaryMin: 300_000_000,
    salaryMax: 480_000_000,
    currency: "NGN",
    postedAt: "2026-11-30T09:00:00Z",
    closingAt: "2026-12-30T23:59:00Z",
    applicantCount: 6,
  },
];

export const seekerProfileMock: ProfileMatchInput & {
  name: string;
  headline: string;
  completeness: number;
} = {
  name: "Ada Okafor",
  headline: "Frontend Engineer · Lagos, Nigeria",
  completeness: 78,
  skills: [
    { name: "React", years: 6 },
    { name: "TypeScript", years: 5 },
    { name: "Next.js", years: 4 },
    { name: "SQL", years: 2 },
    { name: "Figma", years: 1 },
  ],
  desiredRoles: ["Frontend Engineer", "Software Engineer", "Product Engineer"],
  location: "Lagos",
  workArrangements: ["REMOTE", "HYBRID"],
  salaryMin: 900_000_000,
  salaryMax: 1_500_000_000,
  openToRelocation: true,
};

export interface MockApplicant {
  id: string;
  name: string;
  role: string;
  status: ApplicationStatus;
  appliedAt: string;
  score: number;
}

export const applicantsMock: MockApplicant[] = [
  { id: "app-1", name: "Ada Okafor", role: "Senior Frontend Engineer", status: "UNDER_REVIEW", appliedAt: "2026-11-30T10:12:00Z", score: 92 },
  { id: "app-2", name: "Tunde Adeyemi", role: "Senior Frontend Engineer", status: "SHORTLISTED", appliedAt: "2026-11-29T14:40:00Z", score: 88 },
  { id: "app-3", name: "Ngozi Eze", role: "Product Designer", status: "INTERVIEW", appliedAt: "2026-11-28T08:05:00Z", score: 84 },
  { id: "app-4", name: "Musa Bello", role: "Data Analyst", status: "SUBMITTED", appliedAt: "2026-12-01T07:30:00Z", score: 76 },
];

export const verificationQueueMock = [
  { id: "ver-1", organization: "Studio Meridian", submittedAt: "2026-11-30T12:00:00Z", evidenceCount: 2 },
  { id: "ver-2", organization: "Delta Partners", submittedAt: "2026-11-29T09:30:00Z", evidenceCount: 1 },
];

export const reportsMock = [
  { id: "rep-1", target: "Job listing · Quick Cash Agent", reason: "Suspected scam", receivedAt: "2026-12-01T08:15:00Z" },
  { id: "rep-2", target: "User · recruiter-774", reason: "Abusive message", receivedAt: "2026-11-30T16:45:00Z" },
];
