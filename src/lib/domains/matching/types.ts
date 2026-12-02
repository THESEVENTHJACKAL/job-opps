export type MatchDimension =
  | "requiredSkills"
  | "relevantExperience"
  | "roleAlignment"
  | "location"
  | "preferredSkills"
  | "salary";

export interface JobMatchInput {
  id?: string;
  title: string;
  requiredSkills: string[];
  preferredSkills: string[];
  minYearsExperience: number;
  roles: string[];
  location: string;
  workArrangement: "ON_SITE" | "HYBRID" | "REMOTE" | string;
  salaryMin?: number;
  salaryMax?: number;
  currency?: string;
}

export interface ProfileMatchInput {
  skills: Array<{ name: string; years?: number }>;
  desiredRoles: string[];
  location: string;
  workArrangements: string[];
  salaryMin?: number;
  salaryMax?: number;
  currency?: string;
  openToRelocation?: boolean;
}

export interface MatchConfig {
  version: string;
  weights: Record<MatchDimension, number>;
  thresholds: { strong: number; good: number; partial: number };
}

export interface DimensionScore {
  dimension: MatchDimension;
  label: string;
  weight: number;
  raw: number;
  available: boolean;
  contribution: number;
  detail: string;
}

export interface MatchExplanation {
  summary: string;
  matched: string[];
  partial: string[];
  missing: string[];
  constraints: string[];
  dataCompleteness: number;
  disclaimer: string;
}

export type MatchBand = "STRONG" | "GOOD" | "PARTIAL" | "WEAK";

export interface MatchResult {
  jobId?: string;
  score: number;
  band: MatchBand;
  dimensions: DimensionScore[];
  explanation: MatchExplanation;
  configVersion: string;
}
